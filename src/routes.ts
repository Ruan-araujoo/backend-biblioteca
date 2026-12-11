import { Router } from 'express';
import axios from 'axios';
import { prisma } from './prisma';

const routes = Router();

// REQUISITO 1: Buscar livro na Open Library API (ISBN ou Título)
routes.get('/livros/buscar-externo', async (req, res) => {
  try {
    const { busca } = req.query;

    if (!busca) {
      return res.status(400).json({ erro: 'Informe o parâmetro busca (ISBN ou título).' });
    }

    const base = 'https://openlibrary.org';
    const resposta = await axios.get(`${base}/search.json`, {
      params: {
        q: String(busca),
        limit: 5,
      },
    });

    const livros = (resposta.data.docs || []).map((item: any) => {
      const isbn = item.isbn ? item.isbn[0] : null;
      const capaBase = 'https://' + 'covers.openlibrary.org';

      return {
        isbn,
        titulo: item.title,
        autor: item.author_name ? item.author_name.join(', ') : 'Desconhecido',
        editora: item.publisher ? item.publisher[0] : null,
        ano: item.first_publish_year || null,
        descricao: item.first_sentence ? item.first_sentence[0] : null,
        capa_url: item.cover_i ? `${capaBase}/b/id/${item.cover_i}-L.jpg` : null,
      };
    });

    return res.json(livros);
  } catch (error: any) {
    console.error('Erro na busca externa:', error.message);
    return res.status(500).json({ erro: 'Erro ao consultar a API externa.' });
  }
});

// REQUISITO 2: Cadastrar Obra e gerar Exemplar com Etiqueta automática
routes.post('/livros', async (req, res) => {
  try {
    const {
      isbn,
      titulo,
      autor,
      editora,
      ano,
      descricao,
      capa_url,
      categoria_id,
      estante,
      prateleira,
    } = req.body;

    const livro = await prisma.livros.create({
      data: {
        isbn,
        titulo,
        autor,
        editora,
        ano,
        descricao,
        capa_url,
        categoria_id,
      },
    });

    const total = await prisma.exemplares.count();
    const codigoEtiqueta = `EX-${String(total + 1).padStart(4, '0')}`;

    const exemplar = await prisma.exemplares.create({
      data: {
        codigo: codigoEtiqueta,
        livro_id: livro.id,
        status: 'DISPONIVEL',
        etiqueta_dados: {
          estante: estante || 'A1',
          prateleira: prateleira || 1,
          formato: 'PDF_A6',
        },
      },
    });

    return res.status(201).json({ livro, exemplar });
  } catch (error) {
    return res.status(400).json({ erro: 'Erro ao cadastrar livro e gerar etiqueta.' });
  }
});

// REQUISITO 3A: Fazer Empréstimo
routes.post('/emprestimos', async (req, res) => {
  try {
    const { aluno_id, turma_snapshot, exemplar_id, data_prevista } = req.body;

    const exemplar = await prisma.exemplares.findUnique({
      where: { id: Number(exemplar_id) },
    });

    if (!exemplar || exemplar.status !== 'DISPONIVEL') {
      return res.status(400).json({ erro: 'Exemplar indisponível para empréstimo.' });
    }

    const emprestimo = await prisma.$transaction([
      prisma.emprestimos.create({
        data: {
          aluno_id: Number(aluno_id),
          turma_snapshot,
          exemplar_id: Number(exemplar_id),
          data_prevista: new Date(data_prevista),
        },
      }),
      prisma.exemplares.update({
        where: { id: Number(exemplar_id) },
        data: { status: 'EMPRESTADO' },
      }),
    ]);

    return res.status(201).json(emprestimo[0]);
  } catch (error) {
    return res.status(400).json({ erro: 'Erro ao registrar empréstimo.' });
  }
});

// REQUISITO 3B: Devolver Livro
routes.patch('/emprestimos/:id/devolver', async (req, res) => {
  try {
    const id = Number(req.params.id);

    const emprestimo = await prisma.emprestimos.findUnique({ where: { id } });
    if (!emprestimo) {
      return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
    }

    await prisma.$transaction([
      prisma.emprestimos.update({
        where: { id },
        data: { status: 'DEVOLVIDO', data_devolucao: new Date() },
      }),
      prisma.exemplares.update({
        where: { id: emprestimo.exemplar_id },
        data: { status: 'DISPONIVEL' },
      }),
    ]);

    return res.json({ mensagem: 'Livro devolvido com sucesso!' });
  } catch (error) {
    return res.status(400).json({ erro: 'Erro ao registrar devolução.' });
  }
});

// REQUISITO 3C: Relatório de Empréstimos
routes.get('/relatorios/emprestimos', async (req, res) => {
  try {
    const { status } = req.query;

    const relatorio = await prisma.emprestimos.findMany({
      where: status ? { status: String(status) } : undefined,
      include: {
        exemplares: {
          include: { livros: true },
        },
      },
    });

    return res.json(relatorio);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao gerar relatório.' });
  }
});

export { routes };

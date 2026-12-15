import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed do banco de dados da Biblioteca...');

  // 1. Categorias
  const catLiteratura = await prisma.categoria.upsert({
    where: { nome: 'Literatura Brasileira' },
    update: {},
    create: { nome: 'Literatura Brasileira' },
  });

  const catTecnologia = await prisma.categoria.upsert({
    where: { nome: 'Tecnologia e Programação' },
    update: {},
    create: { nome: 'Tecnologia e Programação' },
  });

  const catParadidatico = await prisma.categoria.upsert({
    where: { nome: 'Paradidáticos' },
    update: {},
    create: { nome: 'Paradidáticos' },
  });

  // 2. Livros
  const livro1 = await prisma.livro.upsert({
    where: { id: 1 },
    update: {},
    create: {
      isbn: '9788535914849',
      titulo: 'Dom Casmurro',
      autor: 'Machado de Assis',
      editora: 'Companhia das Letras',
      ano: 1899,
      descricao: 'Clássico da literatura brasileira narrado por Bentinho.',
      capaUrl: 'https://covers.openlibrary.org/b/id/8231990-L.jpg',
      categoriaId: catLiteratura.id,
    },
  });

  const livro2 = await prisma.livro.upsert({
    where: { id: 2 },
    update: {},
    create: {
      isbn: '9788576082675',
      titulo: 'Código Limpo: Habilidades Práticas do Agile Software',
      autor: 'Robert C. Martin',
      editora: 'Alta Books',
      ano: 2009,
      descricao: 'Guia essencial sobre boas práticas, SOLID e arquitetura limpa.',
      capaUrl: 'https://covers.openlibrary.org/b/id/10523365-L.jpg',
      categoriaId: catTecnologia.id,
    },
  });

  // 3. Exemplares
  const ex1 = await prisma.exemplar.upsert({
    where: { codigo: 'EX-0001' },
    update: {},
    create: {
      codigo: 'EX-0001',
      codigoBarras: '7890001000019',
      livroId: livro1.id,
      status: 'DISPONIVEL',
      observacao: 'Exemplar em ótimo estado',
      etiquetaDados: { estante: 'A1', prateleira: 1, formato: 'PDF_A6' },
    },
  });

  const ex2 = await prisma.exemplar.upsert({
    where: { codigo: 'EX-0002' },
    update: {},
    create: {
      codigo: 'EX-0002',
      codigoBarras: '7890001000026',
      livroId: livro2.id,
      status: 'EMPRESTADO',
      observacao: 'Capa dura',
      etiquetaDados: { estante: 'B2', prateleira: 3, formato: 'PDF_A6' },
    },
  });

  // 4. Empréstimo ativo de exemplo
  const existente = await prisma.emprestimo.findFirst({ where: { exemplarId: ex2.id } });
  if (!existente) {
    const hoje = new Date();
    const prevista = new Date();
    prevista.setDate(hoje.getDate() + 7);

    await prisma.emprestimo.create({
      data: {
        alunoId: 101,
        turmaSnapshot: '3º Ano A - Técnico em Informática',
        exemplarId: ex2.id,
        dataRetirada: hoje,
        dataPrevista: prevista,
        lembreteAuto: true,
        status: 'ATIVO',
      },
    });
  }

  console.log('Seed concluído com sucesso!', {
    categorias: [catLiteratura.nome, catTecnologia.nome, catParadidatico.nome],
    exemplares: [ex1.codigo, ex2.codigo],
  });
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


import { ILivroRepository } from '../repositories/livro.repository';
import { IExemplarRepository } from '../repositories/exemplar.repository';
import { IEmprestimoRepository } from '../repositories/emprestimo.repository';
import { CadastrarObraAcervoDTO } from '../dtos/livro.dto';
import { CriarExemplarDTO, AtualizarExemplarDTO } from '../dtos/exemplar.dto';
import { Exemplar } from '../models/exemplar.model';
import { AppError } from '../utils/AppError';

export class AcervoService {
  constructor(
    private livroRepository: ILivroRepository,
    private exemplarRepository: IExemplarRepository,
    private emprestimoRepository: IEmprestimoRepository
  ) {}

  private async gerarProximoCodigo(): Promise<{ codigo: string; codigoBarras: string }> {
    let seq = (await this.exemplarRepository.contarTotal()) + 1;
    let codigo = `EX-${String(seq).padStart(4, "0")}`;

    while (await this.exemplarRepository.buscarPorCodigo(codigo)) {
      seq++;
      codigo = `EX-${String(seq).padStart(4, "0")}`;
    }

    const codigoBarras = `789${String(seq).padStart(10, "0")}`;
    return { codigo, codigoBarras };
  }

  async cadastrarObraEExemplar(dados: CadastrarObraAcervoDTO) {
    if (!dados.titulo?.trim() || !dados.autor?.trim()) {
      throw new AppError(
        'Título e autor são obrigatórios para cadastrar obra no acervo.',
        400
      );
    }

    const livro = await this.livroRepository.criar({
      isbn: dados.isbn?.trim(),
      titulo: dados.titulo.trim(),
      autor: dados.autor.trim(),
      editora: dados.editora?.trim(),
      ano: dados.ano ? Number(dados.ano) : undefined,
      descricao: dados.descricao?.trim(),
      capaUrl: dados.capaUrl?.trim(),
      categoriaId: dados.categoriaId
        ? Number(dados.categoriaId)
        : undefined,
    });

    const { codigo, codigoBarras } = await this.gerarProximoCodigo();

    const exemplar = await this.exemplarRepository.criar({
      codigo,
      codigoBarras,
      livroId: livro.id,
      status: 'DISPONIVEL',
      observacao: dados.observacao?.trim(),
      etiquetaDados: {
        estante: dados.estante || 'A1',
        prateleira: dados.prateleira || 1,
        formato: 'PDF_A6',
      },
    });

    return {
      id: exemplar.id,
      codigo: exemplar.codigo,
      livro,
      exemplar,
      mensagem: 'Obra e exemplar cadastrados com sucesso no acervo.',
    };
  }

  async criarExemplar(dados: CriarExemplarDTO): Promise<Exemplar> {
    if (!dados.livroId) {
      throw new AppError('O ID do livro (livroId) é obrigatório.', 400);
    }

    const livro = await this.livroRepository.buscarPorId(
      Number(dados.livroId)
    );

    if (!livro) {
      throw new AppError(
        'Livro não encontrado para vincular o exemplar.',
        404
      );
    }

    const gerado = await this.gerarProximoCodigo();
    const codigoFinal = dados.codigo?.trim() || gerado.codigo;

    const existente = await this.exemplarRepository.buscarPorCodigo(
      codigoFinal
    );

    if (existente) {
      throw new AppError(
        `Já existe um exemplar com o código ${codigoFinal}.`,
        409
      );
    }

    return this.exemplarRepository.criar({
      codigo: codigoFinal,
      codigoBarras: dados.codigoBarras?.trim() || gerado.codigoBarras,
      livroId: livro.id,
      status: 'DISPONIVEL',
      observacao: dados.observacao?.trim(),
      etiquetaDados: {
        estante: dados.estante || 'A1',
        prateleira: dados.prateleira || 1,
        formato: 'PDF_A6',
      },
    });
  }

  async listarDisponiveis(filtros?: {
    titulo?: string;
    autor?: string;
    codigo?: string;
  }) {
    const exemplares = await this.exemplarRepository.listar({
      status: 'DISPONIVEL',
      titulo: filtros?.titulo,
      autor: filtros?.autor,
      codigo: filtros?.codigo,
    });

    return {
      livros: exemplares,
      totalDisponiveis: exemplares.length,
    };
  }

  async listarEmprestados(filtros?: {
    aluno?: string;
    turma?: string;
  }) {
    const alunoId =
      filtros?.aluno && !Number.isNaN(Number(filtros.aluno))
        ? Number(filtros.aluno)
        : undefined;

    const emprestimos = await this.emprestimoRepository.listar({
      status: 'ATIVO',
      alunoId,
      turma: filtros?.turma,
    });

    return {
      livros: emprestimos
        .map((e) => e.exemplar?.livro)
        .filter(Boolean),
      emprestados: emprestimos,
      totalEmprestados: emprestimos.length,
    };
  }

  async listarAtrasados() {
    const atrasados = await this.emprestimoRepository.listarAtrasados(
      new Date()
    );

    return {
      livrosAtrasados: atrasados,
      totalAtrasados: atrasados.length,
    };
  }

  async gerarEtiqueta(exemplarId: number) {
    const exemplar = await this.exemplarRepository.buscarPorId(exemplarId);

    if (!exemplar) {
      throw new AppError(
        'Exemplar não encontrado para geração de etiqueta.',
        404
      );
    }

    return {
      id: exemplar.id,
      codigo: exemplar.codigo,
      codigoBarras: exemplar.codigoBarras || exemplar.codigo,
      titulo: exemplar.livro?.titulo,
      autor: exemplar.livro?.autor,
      etiquetaDados: exemplar.etiquetaDados || {
        estante: 'A1',
        prateleira: 1,
        formato: 'PDF_A6',
      },
      etiquetaPDF: `data:application/pdf;base64,ETIQUETA_${exemplar.codigo}`,
    };
  }

  async atualizarExemplar(
    id: number,
    dados: AtualizarExemplarDTO
  ): Promise<Exemplar> {
    const exemplar = await this.exemplarRepository.buscarPorId(id);

    if (!exemplar) {
      throw new AppError('Exemplar não encontrado.', 404);
    }

    const atualizado = await this.exemplarRepository.atualizar(id, dados);

    if (!atualizado) {
      throw new AppError('Erro ao atualizar exemplar.', 500);
    }

    return atualizado;
  }

  // Exclui um exemplar individual, preservando o histórico de empréstimos.
  async excluirExemplar(id: number): Promise<void> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('ID do exemplar inválido.', 400);
    }

    const exemplar = await this.exemplarRepository.buscarPorId(id);

    if (!exemplar) {
      throw new AppError('Exemplar não encontrado.', 404);
    }

    const emprestimoAtivo =
      await this.emprestimoRepository.buscarAtivoPorExemplarId(id);

    if (emprestimoAtivo) {
      throw new AppError(
        'Não é possível excluir um exemplar que possui empréstimo ativo.',
        409
      );
    }

    const sucesso = await this.exemplarRepository.excluir(id);

    if (!sucesso) {
      throw new AppError(
        'Não é possível excluir este exemplar porque existem empréstimos vinculados ao seu histórico.',
        409
      );
    }
  }
}

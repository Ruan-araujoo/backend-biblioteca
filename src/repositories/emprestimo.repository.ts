
import { prisma } from '../config/database';
import { Emprestimo } from '../models/emprestimo.model';
import {
  Emprestimo as EmprestimoPrisma,
  Exemplar as ExemplarPrisma,
  Livro as LivroPrisma,
} from '@prisma/client';

type EmprestimoComRelacoes = EmprestimoPrisma & {
  exemplares?: (ExemplarPrisma & {
    livros?: LivroPrisma | null;
  }) | null;
};

export interface CriarEmprestimoRepoInput {
  alunoId?: number | null;
  nomeAluno: string;
  turmaSnapshot: string;
  exemplarId: number;
  dataRetirada?: Date;
  dataPrevista: Date;
  lembreteAuto?: boolean;
}

export interface IEmprestimoRepository {
  criarComAtualizacaoExemplar(dados: CriarEmprestimoRepoInput): Promise<Emprestimo>;
  registrarDevolucao(
    emprestimoId: number,
    exemplarId: number,
    dataDevolucao: Date,
    observacaoDevolucao?: string
  ): Promise<Emprestimo>;
  listar(filtros?: { status?: string; alunoId?: number; turma?: string }): Promise<Emprestimo[]>;
  listarAtrasados(referencia?: Date): Promise<Emprestimo[]>;
  listarPrazoExpirando(dataLimite: Date, turma?: string): Promise<Emprestimo[]>;
  buscarPorId(id: number): Promise<Emprestimo | null>;
  buscarAtivoPorExemplarId(exemplarId: number): Promise<Emprestimo | null>;
}

export class EmprestimoRepository implements IEmprestimoRepository {
  private mapearParaDominio(item: EmprestimoComRelacoes): Emprestimo {
    const exemplar = item.exemplares;
    const livro = exemplar?.livros;

    return {
      id: item.id,
      alunoId: item.alunoId,
      nomeAluno: item.nomeAluno || undefined,
      turmaSnapshot: item.turmaSnapshot || undefined,
      exemplarId: item.exemplarId,
      dataRetirada: item.dataRetirada,
      dataPrevista: item.dataPrevista,
      dataDevolucao: item.dataDevolucao || undefined,
      lembreteAuto: item.lembreteAuto,
      observacaoDevolucao: item.observacaoDevolucao || undefined,
      status: item.status,
      exemplar: exemplar
        ? {
            id: exemplar.id,
            codigo: exemplar.codigo,
            codigoBarras: exemplar.codigoBarras || undefined,
            livroId: exemplar.livroId,
            status: exemplar.status,
            observacao: exemplar.observacao || undefined,
            etiquetaDados: (exemplar.etiquetaDados as Record<string, any>) || undefined,
            livro: livro
              ? {
                  id: livro.id,
                  isbn: livro.isbn || undefined,
                  titulo: livro.titulo,
                  autor: livro.autor,
                  editora: livro.editora || undefined,
                  ano: livro.ano || undefined,
                  descricao: livro.descricao || undefined,
                  capaUrl: livro.capaUrl || undefined,
                  categoriaId: livro.categoriaId || undefined,
                  criadoEm: livro.criadoEm,
                  atualizadoEm: livro.atualizadoEm,
                }
              : undefined,
            criadoEm: exemplar.criadoEm,
            atualizadoEm: exemplar.atualizadoEm,
          }
        : undefined,
      criadoEm: item.criadoEm,
      atualizadoEm: item.atualizadoEm,
    };
  }

  async criarComAtualizacaoExemplar(dados: CriarEmprestimoRepoInput): Promise<Emprestimo> {
    const [criado] = await prisma.$transaction([
      prisma.emprestimo.create({
        data: {
          alunoId: dados.alunoId ?? null,
          nomeAluno: dados.nomeAluno,
          turmaSnapshot: dados.turmaSnapshot,
          exemplarId: dados.exemplarId,
          dataRetirada: dados.dataRetirada || new Date(),
          dataPrevista: dados.dataPrevista,
          lembreteAuto: dados.lembreteAuto ?? true,
          status: 'ATIVO',
          atualizadoEm: new Date(),
        },
        include: { exemplares: { include: { livros: true } } },
      }),
      prisma.exemplar.update({
        where: { id: dados.exemplarId },
        data: { status: 'EMPRESTADO' },
      }),
    ]);

    return this.mapearParaDominio(criado);
  }

  async registrarDevolucao(
    emprestimoId: number,
    exemplarId: number,
    dataDevolucao: Date,
    observacaoDevolucao?: string
  ): Promise<Emprestimo> {
    const [atualizado] = await prisma.$transaction([
      prisma.emprestimo.update({
        where: { id: emprestimoId },
        data: {
          status: 'DEVOLVIDO',
          dataDevolucao,
          observacaoDevolucao,
          atualizadoEm: new Date(),
        },
        include: { exemplares: { include: { livros: true } } },
      }),
      prisma.exemplar.update({
        where: { id: exemplarId },
        data: { status: 'DISPONIVEL', atualizadoEm: new Date() },
      }),
    ]);

    return this.mapearParaDominio(atualizado);
  }

  async listar(filtros?: {
    status?: string;
    alunoId?: number;
    turma?: string;
  }): Promise<Emprestimo[]> {
    const lista = await prisma.emprestimo.findMany({
      where: {
        status: filtros?.status || undefined,
        alunoId: filtros?.alunoId ?? undefined,
        turmaSnapshot: filtros?.turma
          ? { contains: filtros.turma.trim(), mode: 'insensitive' }
          : undefined,
      },
      include: { exemplares: { include: { livros: true } } },
      orderBy: { dataRetirada: 'desc' },
    });

    return lista.map((e) => this.mapearParaDominio(e));
  }

  async listarAtrasados(referencia = new Date()): Promise<Emprestimo[]> {
    const lista = await prisma.emprestimo.findMany({
      where: {
        status: { in: ['ATIVO', 'ATRASADO'] },
        dataPrevista: { lt: referencia },
      },
      include: { exemplares: { include: { livros: true } } },
      orderBy: { dataPrevista: 'asc' },
    });

    return lista.map((e) => this.mapearParaDominio(e));
  }

  async listarPrazoExpirando(dataLimite: Date, turma?: string): Promise<Emprestimo[]> {
    const agora = new Date();
    const lista = await prisma.emprestimo.findMany({
      where: {
        status: 'ATIVO',
        dataPrevista: {
          gte: agora,
          lte: dataLimite,
        },
        turmaSnapshot: turma
          ? { contains: turma.trim(), mode: 'insensitive' }
          : undefined,
      },
      include: { exemplares: { include: { livros: true } } },
      orderBy: { dataPrevista: 'asc' },
    });

    return lista.map((e) => this.mapearParaDominio(e));
  }

  async buscarPorId(id: number): Promise<Emprestimo | null> {
    const emp = await prisma.emprestimo.findUnique({
      where: { id },
      include: { exemplares: { include: { livros: true } } },
    });

    return emp ? this.mapearParaDominio(emp) : null;
  }

  async buscarAtivoPorExemplarId(exemplarId: number): Promise<Emprestimo | null> {
    const emp = await prisma.emprestimo.findFirst({
      where: {
        exemplarId,
        status: { in: ['ATIVO', 'ATRASADO'] },
      },
      include: { exemplares: { include: { livros: true } } },
      orderBy: { id: 'desc' },
    });

    return emp ? this.mapearParaDominio(emp) : null;
  }
}

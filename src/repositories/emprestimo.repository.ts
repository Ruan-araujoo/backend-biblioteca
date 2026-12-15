import { prisma } from '../config/database';
import { Emprestimo } from '../models/emprestimo.model';
import {
  Emprestimo as EmprestimoPrisma,
  Exemplar as ExemplarPrisma,
  Livro as LivroPrisma,
} from '@prisma/client';

type EmprestimoComRelacoes = EmprestimoPrisma & {
  exemplar?: (ExemplarPrisma & { livro?: LivroPrisma | null }) | null;
};

export interface CriarEmprestimoRepoInput {
  alunoId: number;
  turmaSnapshot?: string;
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
    return {
      id: item.id,
      alunoId: item.alunoId,
      turmaSnapshot: item.turmaSnapshot || undefined,
      exemplarId: item.exemplarId,
      dataRetirada: item.dataRetirada,
      dataPrevista: item.dataPrevista,
      dataDevolucao: item.dataDevolucao || undefined,
      lembreteAuto: item.lembreteAuto,
      observacaoDevolucao: item.observacaoDevolucao || undefined,
      status: item.status,
      exemplar: item.exemplar
        ? {
            id: item.exemplar.id,
            codigo: item.exemplar.codigo,
            codigoBarras: item.exemplar.codigoBarras || undefined,
            livroId: item.exemplar.livroId,
            status: item.exemplar.status,
            observacao: item.exemplar.observacao || undefined,
            etiquetaDados: (item.exemplar.etiquetaDados as Record<string, any>) || undefined,
            livro: item.exemplar.livro
              ? {
                  id: item.exemplar.livro.id,
                  isbn: item.exemplar.livro.isbn || undefined,
                  titulo: item.exemplar.livro.titulo,
                  autor: item.exemplar.livro.autor,
                  editora: item.exemplar.livro.editora || undefined,
                  ano: item.exemplar.livro.ano || undefined,
                  descricao: item.exemplar.livro.descricao || undefined,
                  capaUrl: item.exemplar.livro.capaUrl || undefined,
                  categoriaId: item.exemplar.livro.categoriaId || undefined,
                  criadoEm: item.exemplar.livro.criadoEm,
                  atualizadoEm: item.exemplar.livro.atualizadoEm,
                }
              : undefined,
            criadoEm: item.exemplar.criadoEm,
            atualizadoEm: item.exemplar.atualizadoEm,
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
          alunoId: dados.alunoId,
          turmaSnapshot: dados.turmaSnapshot,
          exemplarId: dados.exemplarId,
          dataRetirada: dados.dataRetirada || new Date(),
          dataPrevista: dados.dataPrevista,
          lembreteAuto: dados.lembreteAuto ?? true,
          status: 'ATIVO',
        },
        include: { exemplar: { include: { livro: true } } },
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
        },
        include: { exemplar: { include: { livro: true } } },
      }),
      prisma.exemplar.update({
        where: { id: exemplarId },
        data: { status: 'DISPONIVEL' },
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
        status: filtros?.status ? filtros.status : undefined,
        alunoId: filtros?.alunoId ? filtros.alunoId : undefined,
        turmaSnapshot: filtros?.turma
          ? { contains: filtros.turma.trim(), mode: 'insensitive' }
          : undefined,
      },
      include: { exemplar: { include: { livro: true } } },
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
      include: { exemplar: { include: { livro: true } } },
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
        turmaSnapshot: turma ? { contains: turma.trim(), mode: 'insensitive' } : undefined,
      },
      include: { exemplar: { include: { livro: true } } },
      orderBy: { dataPrevista: 'asc' },
    });

    return lista.map((e) => this.mapearParaDominio(e));
  }

  async buscarPorId(id: number): Promise<Emprestimo | null> {
    const emp = await prisma.emprestimo.findUnique({
      where: { id },
      include: { exemplar: { include: { livro: true } } },
    });
    return emp ? this.mapearParaDominio(emp) : null;
  }

  async buscarAtivoPorExemplarId(exemplarId: number): Promise<Emprestimo | null> {
    const emp = await prisma.emprestimo.findFirst({
      where: {
        exemplarId,
        status: { in: ['ATIVO', 'ATRASADO'] },
      },
      include: { exemplar: { include: { livro: true } } },
      orderBy: { id: 'desc' },
    });
    return emp ? this.mapearParaDominio(emp) : null;
  }
}

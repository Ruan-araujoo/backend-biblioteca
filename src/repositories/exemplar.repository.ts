import { prisma } from '../config/database';
import { Exemplar } from '../models/exemplar.model';
import { AtualizarExemplarDTO } from '../dtos/exemplar.dto';
import {
  Exemplar as ExemplarPrisma,
  Livro as LivroPrisma,
  Categoria as CategoriaPrisma,
} from '@prisma/client';

type ExemplarComRelacoes = ExemplarPrisma & {
  livro?: (LivroPrisma & { categoria?: CategoriaPrisma | null }) | null;
};

export interface CriarExemplarRepoInput {
  codigo: string;
  codigoBarras?: string;
  livroId: number;
  status?: string;
  observacao?: string;
  etiquetaDados?: Record<string, any>;
}

export interface IExemplarRepository {
  criar(dados: CriarExemplarRepoInput): Promise<Exemplar>;
  contarTotal(): Promise<number>;
  listar(filtros?: { status?: string; titulo?: string; autor?: string; codigo?: string }): Promise<Exemplar[]>;
  buscarPorId(id: number): Promise<Exemplar | null>;
  buscarPorCodigo(codigo: string): Promise<Exemplar | null>;
  atualizar(id: number, dados: AtualizarExemplarDTO): Promise<Exemplar | null>;
  excluir(id: number): Promise<boolean>;
}

export class ExemplarRepository implements IExemplarRepository {
  private mapearParaDominio(item: ExemplarComRelacoes): Exemplar {
    return {
      id: item.id,
      codigo: item.codigo,
      codigoBarras: item.codigoBarras || undefined,
      livroId: item.livroId,
      status: item.status,
      observacao: item.observacao || undefined,
      etiquetaDados: (item.etiquetaDados as Record<string, any>) || undefined,
      livro: item.livro
        ? {
            id: item.livro.id,
            isbn: item.livro.isbn || undefined,
            titulo: item.livro.titulo,
            autor: item.livro.autor,
            editora: item.livro.editora || undefined,
            ano: item.livro.ano || undefined,
            descricao: item.livro.descricao || undefined,
            capaUrl: item.livro.capaUrl || undefined,
            categoriaId: item.livro.categoriaId || undefined,
            criadoEm: item.livro.criadoEm,
            atualizadoEm: item.livro.atualizadoEm,
          }
        : undefined,
      criadoEm: item.criadoEm,
      atualizadoEm: item.atualizadoEm,
    };
  }

  async criar(dados: CriarExemplarRepoInput): Promise<Exemplar> {
    const criado = await prisma.exemplar.create({
      data: {
        codigo: dados.codigo,
        codigoBarras: dados.codigoBarras,
        livroId: dados.livroId,
        status: dados.status || 'DISPONIVEL',
        observacao: dados.observacao,
        etiquetaDados: dados.etiquetaDados,
      },
      include: { livro: true },
    });
    return this.mapearParaDominio(criado);
  }

  async contarTotal(): Promise<number> {
    return prisma.exemplar.count();
  }

  async listar(filtros?: {
    status?: string;
    titulo?: string;
    autor?: string;
    codigo?: string;
  }): Promise<Exemplar[]> {
    const exemplares = await prisma.exemplar.findMany({
      where: {
        status: filtros?.status ? filtros.status : undefined,
        codigo: filtros?.codigo
          ? { contains: filtros.codigo.trim(), mode: 'insensitive' }
          : undefined,
        livro:
          filtros?.titulo || filtros?.autor
            ? {
                titulo: filtros?.titulo
                  ? { contains: filtros.titulo.trim(), mode: 'insensitive' }
                  : undefined,
                autor: filtros?.autor
                  ? { contains: filtros.autor.trim(), mode: 'insensitive' }
                  : undefined,
              }
            : undefined,
      },
      include: { livro: true },
      orderBy: { id: 'asc' },
    });

    return exemplares.map((e) => this.mapearParaDominio(e));
  }

  async buscarPorId(id: number): Promise<Exemplar | null> {
    const exemplar = await prisma.exemplar.findUnique({
      where: { id },
      include: { livro: true },
    });
    return exemplar ? this.mapearParaDominio(exemplar) : null;
  }

  async buscarPorCodigo(codigo: string): Promise<Exemplar | null> {
    const exemplar = await prisma.exemplar.findUnique({
      where: { codigo },
      include: { livro: true },
    });
    return exemplar ? this.mapearParaDominio(exemplar) : null;
  }

  async atualizar(id: number, dados: AtualizarExemplarDTO): Promise<Exemplar | null> {
    try {
      const atualizado = await prisma.exemplar.update({
        where: { id },
        data: dados,
        include: { livro: true },
      });
      return this.mapearParaDominio(atualizado);
    } catch {
      return null;
    }
  }

  async excluir(id: number): Promise<boolean> {
    try {
      await prisma.exemplar.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}

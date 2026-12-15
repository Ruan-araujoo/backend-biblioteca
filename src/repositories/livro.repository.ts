import { prisma } from '../config/database';
import { Livro } from '../models/livro.model';
import { CriarLivroDTO, AtualizarLivroDTO } from '../dtos/livro.dto';
import { Livro as LivroPrisma, Categoria as CategoriaPrisma } from '@prisma/client';

type LivroComRelacoes = LivroPrisma & { categoria?: CategoriaPrisma | null };

export interface ILivroRepository {
  criar(dados: CriarLivroDTO): Promise<Livro>;
  listar(busca?: string): Promise<Livro[]>;
  contarTotal(): Promise<number>;
  buscarPorId(id: number): Promise<Livro | null>;
  atualizar(id: number, dados: AtualizarLivroDTO): Promise<Livro | null>;
  excluir(id: number): Promise<boolean>;
}

export class LivroRepository implements ILivroRepository {
  private mapearParaDominio(item: LivroComRelacoes): Livro {
    return {
      id: item.id,
      isbn: item.isbn || undefined,
      titulo: item.titulo,
      autor: item.autor,
      editora: item.editora || undefined,
      ano: item.ano || undefined,
      descricao: item.descricao || undefined,
      capaUrl: item.capaUrl || undefined,
      categoriaId: item.categoriaId || undefined,
      categoria: item.categoria
        ? {
            id: item.categoria.id,
            nome: item.categoria.nome,
            criadoEm: item.categoria.criadoEm,
            atualizadoEm: item.categoria.atualizadoEm,
          }
        : undefined,
      criadoEm: item.criadoEm,
      atualizadoEm: item.atualizadoEm,
    };
  }

  async criar(dados: CriarLivroDTO): Promise<Livro> {
    const criado = await prisma.livro.create({
      data: {
        isbn: dados.isbn,
        titulo: dados.titulo,
        autor: dados.autor,
        editora: dados.editora,
        ano: dados.ano,
        descricao: dados.descricao,
        capaUrl: dados.capaUrl,
        categoriaId: dados.categoriaId,
      },
      include: { categoria: true },
    });
    return this.mapearParaDominio(criado);
  }

  async listar(busca?: string): Promise<Livro[]> {
    const termo = busca?.trim();
    const livros = await prisma.livro.findMany({
      where: termo
        ? {
            OR: [
              { titulo: { contains: termo, mode: 'insensitive' } },
              { autor: { contains: termo, mode: 'insensitive' } },
              { isbn: { contains: termo, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: { categoria: true },
      orderBy: { titulo: 'asc' },
    });
    return livros.map((l) => this.mapearParaDominio(l));
  }

  async contarTotal(): Promise<number> {
    return prisma.livro.count();
  }

  async buscarPorId(id: number): Promise<Livro | null> {
    const livro = await prisma.livro.findUnique({
      where: { id },
      include: { categoria: true },
    });
    return livro ? this.mapearParaDominio(livro) : null;
  }

  async atualizar(id: number, dados: AtualizarLivroDTO): Promise<Livro | null> {
    try {
      const atualizado = await prisma.livro.update({
        where: { id },
        data: dados,
        include: { categoria: true },
      });
      return this.mapearParaDominio(atualizado);
    } catch {
      return null;
    }
  }

  async excluir(id: number): Promise<boolean> {
    try {
      await prisma.livro.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}

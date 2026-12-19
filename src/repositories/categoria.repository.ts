import { prisma } from '../config/database';
import { Categoria } from '../models/categoria.model';
import { Categoria as CategoriaPrisma } from '@prisma/client';

export interface ICategoriaRepository {
  criar(nome: string): Promise<Categoria>;
  listar(): Promise<Categoria[]>;
  buscarPorId(id: number): Promise<Categoria | null>;
  buscarPorNome(nome: string): Promise<Categoria | null>;
  atualizar(id: number, nome: string): Promise<Categoria | null>;
  excluir(id: number): Promise<boolean>;
}

export class CategoriaRepository implements ICategoriaRepository {
  private mapearParaDominio(cat: CategoriaPrisma): Categoria {
    return {
      id: cat.id,
      nome: cat.nome,
      criadoEm: cat.criadoEm,
      atualizadoEm: cat.atualizadoEm,
    };
  }

  async criar(nome: string): Promise<Categoria> {
const cat = await prisma.categoria.create({
  data: {
    nome,
    atualizadoEm: new Date(),
  },
});    return this.mapearParaDominio(cat);
  }

  async listar(): Promise<Categoria[]> {
    const lista = await prisma.categoria.findMany({ orderBy: { nome: 'asc' } });
    return lista.map((c) => this.mapearParaDominio(c));
  }

  async buscarPorId(id: number): Promise<Categoria | null> {
    const cat = await prisma.categoria.findUnique({ where: { id } });
    return cat ? this.mapearParaDominio(cat) : null;
  }

  async buscarPorNome(nome: string): Promise<Categoria | null> {
    const cat = await prisma.categoria.findFirst({
      where: { nome: { equals: nome, mode: 'insensitive' } },
    });
    return cat ? this.mapearParaDominio(cat) : null;
  }

  async atualizar(id: number, nome: string): Promise<Categoria | null> {
    try {
      const cat = await prisma.categoria.update({ where: { id }, data: { nome } });
      return this.mapearParaDominio(cat);
    } catch {
      return null;
    }
  }

  async excluir(id: number): Promise<boolean> {
    try {
      await prisma.categoria.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}

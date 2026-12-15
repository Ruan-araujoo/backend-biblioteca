import { Categoria } from './categoria.model';

export interface Livro {
  id: number;
  isbn?: string;
  titulo: string;
  autor: string;
  editora?: string;
  ano?: number;
  descricao?: string;
  capaUrl?: string;
  categoriaId?: number;
  categoria?: Categoria;
  criadoEm: Date;
  atualizadoEm?: Date;
}

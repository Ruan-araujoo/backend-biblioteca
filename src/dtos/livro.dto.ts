export interface CriarLivroDTO {
  isbn?: string;
  titulo: string;
  autor: string;
  editora?: string;
  ano?: number;
  descricao?: string;
  capaUrl?: string;
  categoriaId?: number;
}

export interface AtualizarLivroDTO {
  isbn?: string;
  titulo?: string;
  autor?: string;
  editora?: string;
  ano?: number;
  descricao?: string;
  capaUrl?: string;
  categoriaId?: number;
}

export interface CadastrarObraAcervoDTO extends CriarLivroDTO {
  observacao?: string;
  estante?: string;
  prateleira?: number | string;
}

export interface LivroExternoDTO {
  isbn: string | null;
  titulo: string;
  autor: string;
  editora: string | null;
  ano: number | null;
  descricao: string | null;
  capaUrl: string | null;
}

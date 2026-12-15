import { Livro } from './livro.model';

export type StatusExemplar = 'DISPONIVEL' | 'EMPRESTADO' | 'MANUTENCAO';

export interface EtiquetaDados {
  estante: string;
  prateleira: number | string;
  formato: string;
}

export interface Exemplar {
  id: number;
  codigo: string;
  codigoBarras?: string;
  livroId: number;
  status: StatusExemplar | string;
  observacao?: string;
  etiquetaDados?: EtiquetaDados | Record<string, any>;
  livro?: Livro;
  criadoEm: Date;
  atualizadoEm?: Date;
}

export interface CriarExemplarDTO {
  livroId: number;
  codigo?: string;
  codigoBarras?: string;
  observacao?: string;
  estante?: string;
  prateleira?: number | string;
}

export interface AtualizarExemplarDTO {
  codigoBarras?: string;
  status?: 'DISPONIVEL' | 'EMPRESTADO' | 'MANUTENCAO' | string;
  observacao?: string;
  etiquetaDados?: Record<string, any>;
}

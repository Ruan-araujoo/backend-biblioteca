export interface CriarEmprestimoDTO {
  alunoId: number;
  turmaSnapshot?: string;
  exemplarId: number;
  dataRetirada?: string | Date;
  dataPrevista: string | Date;
  lembreteAuto?: boolean;
}

export interface DevolverEmprestimoDTO {
  dataDevolucao?: string | Date;
  observacaoDevolucao?: string;
}


import { Exemplar } from './exemplar.model';

export type StatusEmprestimo = 'ATIVO' | 'DEVOLVIDO' | 'ATRASADO';

export interface Emprestimo {
  id: number;
  alunoId: number | null;
  nomeAluno?: string;
  turmaSnapshot?: string;
  exemplarId: number;
  dataRetirada: Date;
  dataPrevista: Date;
  dataDevolucao?: Date;
  lembreteAuto: boolean;
  observacaoDevolucao?: string;
  status: StatusEmprestimo | string;
  exemplar?: Exemplar;
  criadoEm: Date;
  atualizadoEm?: Date;
}

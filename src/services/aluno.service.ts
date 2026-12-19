import { AlunoRepository } from '../repositories/aluno.repository';
import { Aluno } from '../models/aluno.model';

export class AlunoService {
  constructor(private alunoRepository: AlunoRepository) {}

  async listar(): Promise<Aluno[]> {
    return this.alunoRepository.listar();
  }
}

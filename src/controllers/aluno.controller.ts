import { Request, Response } from 'express';
import { AlunoService } from '../services/aluno.service';

export class AlunoController {
  constructor(private alunoService: AlunoService) {}

  listar = async (_req: Request, res: Response): Promise<void> => {
    const alunos = await this.alunoService.listar();
    res.status(200).json(alunos);
  };
}

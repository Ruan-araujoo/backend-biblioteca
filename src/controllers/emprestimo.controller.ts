import { Request, Response } from 'express';
import { EmprestimoService } from '../services/emprestimo.service';

export class EmprestimoController {
  constructor(private emprestimoService: EmprestimoService) {}

  criar = async (req: Request, res: Response): Promise<void> => {
    const resultado = await this.emprestimoService.registrarEmprestimo({
      ...req.body,
      alunoId: req.body.alunoId ?? req.body.aluno,
      exemplarId: req.body.exemplarId ?? req.body.livro,
    });
    res.status(201).json(resultado);
  };

  listar = async (req: Request, res: Response): Promise<void> => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const turma = typeof req.query.turma === 'string' ? req.query.turma : undefined;
    const alunoId =
      typeof req.query.alunoId === 'string' && !Number.isNaN(Number(req.query.alunoId))
        ? Number(req.query.alunoId)
        : undefined;

    const emprestimos = await this.emprestimoService.listar({ status, alunoId, turma });
    res.status(200).json(emprestimos);
  };

  buscarPorId = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const emprestimo = await this.emprestimoService.buscarPorId(id);
    res.status(200).json(emprestimo);
  };

  devolver = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const resultado = await this.emprestimoService.devolverPorEmprestimoId(id, req.body);
    res.status(200).json(resultado);
  };

  prazoExpirando = async (req: Request, res: Response): Promise<void> => {
    const dias =
      typeof req.query.dias === 'string' && !Number.isNaN(Number(req.query.dias))
        ? Number(req.query.dias)
        : 3;
    const turma = typeof req.query.turma === 'string' ? req.query.turma : undefined;

    const resultado = await this.emprestimoService.consultarPrazoExpirando(dias, turma);
    res.status(200).json(resultado);
  };
}

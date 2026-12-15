import { Request, Response } from 'express';
import { NotificacaoService } from '../services/notificacao.service';

export class NotificacaoController {
  constructor(private notificacaoService: NotificacaoService) {}

  previa = async (req: Request, res: Response): Promise<void> => {
    const idEmprestimo = Number(req.params.idEmprestimo);
    const previa = await this.notificacaoService.gerarPrevia(idEmprestimo);
    res.status(200).json(previa);
  };

  enviarEmail = async (req: Request, res: Response): Promise<void> => {
    const resultado = await this.notificacaoService.enviarEmail(req.body);
    res.status(201).json(resultado);
  };

  enviarWhatsapp = async (req: Request, res: Response): Promise<void> => {
    const resultado = await this.notificacaoService.enviarWhatsapp(req.body);
    res.status(201).json(resultado);
  };

  listar = async (req: Request, res: Response): Promise<void> => {
    const emprestimoId =
      typeof req.query.emprestimoId === 'string' && !Number.isNaN(Number(req.query.emprestimoId))
        ? Number(req.query.emprestimoId)
        : undefined;
    const lista = await this.notificacaoService.listar(emprestimoId);
    res.status(200).json(lista);
  };
}

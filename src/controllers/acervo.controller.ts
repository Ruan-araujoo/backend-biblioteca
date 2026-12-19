
import { Request, Response } from 'express';
import { AcervoService } from '../services/acervo.service';
import { EmprestimoService } from '../services/emprestimo.service';

export class AcervoController {
  constructor(
    private acervoService: AcervoService,
    private emprestimoService: EmprestimoService
  ) {}

  cadastrarObra = async (req: Request, res: Response): Promise<void> => {
    const resultado = await this.acervoService.cadastrarObraEExemplar(req.body);
    res.status(201).json(resultado);
  };

  criarExemplar = async (req: Request, res: Response): Promise<void> => {
    const exemplar = await this.acervoService.criarExemplar(req.body);
    res.status(201).json(exemplar);
  };

  listarDisponiveis = async (req: Request, res: Response): Promise<void> => {
    const titulo = typeof req.query.titulo === 'string' ? req.query.titulo : undefined;
    const autor = typeof req.query.autor === 'string' ? req.query.autor : undefined;
    const codigo = typeof req.query.codigo === 'string' ? req.query.codigo : undefined;

    const resultado = await this.acervoService.listarDisponiveis({
      titulo,
      autor,
      codigo,
    });

    res.status(200).json(resultado);
  };

  listarEmprestados = async (req: Request, res: Response): Promise<void> => {
    const aluno = typeof req.query.aluno === 'string' ? req.query.aluno : undefined;
    const turma = typeof req.query.turma === 'string' ? req.query.turma : undefined;

    const resultado = await this.acervoService.listarEmprestados({
      aluno,
      turma,
    });

    res.status(200).json(resultado);
  };

  listarAtrasados = async (_req: Request, res: Response): Promise<void> => {
    const resultado = await this.acervoService.listarAtrasados();
    res.status(200).json(resultado);
  };

  gerarEtiqueta = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const etiqueta = await this.acervoService.gerarEtiqueta(id);
    res.status(200).json(etiqueta);
  };

  emprestarExemplar = async (req: Request, res: Response): Promise<void> => {
    const exemplarId = Number(req.params.id);

    const resultado = await this.emprestimoService.registrarEmprestimo({
      ...req.body,
      alunoId: req.body.alunoId ?? req.body.aluno,
      exemplarId,
    });

    res.status(201).json(resultado);
  };

  devolverExemplar = async (req: Request, res: Response): Promise<void> => {
    const exemplarId = Number(req.params.id);
    const resultado = await this.emprestimoService.devolverPorExemplarId(
      exemplarId,
      req.body
    );

    res.status(200).json(resultado);
  };

  atualizarExemplar = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const exemplar = await this.acervoService.atualizarExemplar(id, req.body);
    res.status(200).json(exemplar);
  };

  // Exclui somente um exemplar, sem excluir a obra principal.
  excluirExemplar = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);

    await this.acervoService.excluirExemplar(id);

    res.status(204).send();
  };
}

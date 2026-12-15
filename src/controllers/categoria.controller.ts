import { Request, Response } from 'express';
import { CategoriaService } from '../services/categoria.service';

export class CategoriaController {
  constructor(private categoriaService: CategoriaService) {}

  criar = async (req: Request, res: Response): Promise<void> => {
    const categoria = await this.categoriaService.criar(req.body);
    res.status(201).json(categoria);
  };

  listar = async (_req: Request, res: Response): Promise<void> => {
    const categorias = await this.categoriaService.listar();
    res.status(200).json(categorias);
  };

  buscarPorId = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const categoria = await this.categoriaService.buscarPorId(id);
    res.status(200).json(categoria);
  };

  atualizar = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const categoria = await this.categoriaService.atualizar(id, req.body);
    res.status(200).json(categoria);
  };

  excluir = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    await this.categoriaService.excluir(id);
    res.status(204).send();
  };
}

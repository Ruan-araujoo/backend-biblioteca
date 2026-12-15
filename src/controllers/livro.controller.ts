import { Request, Response } from 'express';
import { LivroService } from '../services/livro.service';

export class LivroController {
  constructor(private livroService: LivroService) {}

  criar = async (req: Request, res: Response): Promise<void> => {
    const livro = await this.livroService.criar(req.body);
    res.status(201).json(livro);
  };

  listar = async (req: Request, res: Response): Promise<void> => {
    const busca = typeof req.query.busca === 'string' ? req.query.busca : undefined;
    const resultado = await this.livroService.listar(busca);
    res.status(200).json(resultado);
  };

  obterQuantidade = async (_req: Request, res: Response): Promise<void> => {
    const resultado = await this.livroService.obterQuantidade();
    res.status(200).json(resultado);
  };

  buscarPorId = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const livro = await this.livroService.buscarPorId(id);
    res.status(200).json(livro);
  };

  atualizar = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const livro = await this.livroService.atualizar(id, req.body);
    res.status(200).json(livro);
  };

  excluir = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    await this.livroService.excluir(id);
    res.status(204).send();
  };

  buscarExterno = async (req: Request, res: Response): Promise<void> => {
    const termo =
      (typeof req.query.busca === 'string' && req.query.busca) ||
      (typeof req.query.isbn === 'string' && req.query.isbn) ||
      (typeof req.query.titulo === 'string' && req.query.titulo) ||
      '';
    const livros = await this.livroService.buscarExterno(termo);
    res.status(200).json(livros);
  };
}

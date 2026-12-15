import { Router } from 'express';
import { livroController, acervoController } from '../repositories/container';

export const livroRoutes = Router();

livroRoutes.get('/quantidade', livroController.obterQuantidade);
livroRoutes.get('/buscar-externo', livroController.buscarExterno);
livroRoutes.get('/', livroController.listar);
livroRoutes.post('/', acervoController.cadastrarObra);
livroRoutes.post('/catalogo', livroController.criar);
livroRoutes.get('/:id', livroController.buscarPorId);
livroRoutes.put('/:id', livroController.atualizar);
livroRoutes.delete('/:id', livroController.excluir);

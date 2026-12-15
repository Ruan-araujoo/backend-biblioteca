import { Router } from 'express';
import { categoriaController } from '../repositories/container';

export const categoriaRoutes = Router();

categoriaRoutes.post('/', categoriaController.criar);
categoriaRoutes.get('/', categoriaController.listar);
categoriaRoutes.get('/:id', categoriaController.buscarPorId);
categoriaRoutes.put('/:id', categoriaController.atualizar);
categoriaRoutes.delete('/:id', categoriaController.excluir);

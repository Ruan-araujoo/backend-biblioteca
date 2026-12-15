import { Router } from 'express';
import { emprestimoController } from '../repositories/container';

export const emprestimoRoutes = Router();

emprestimoRoutes.post('/', emprestimoController.criar);
emprestimoRoutes.post('/cadastrar', emprestimoController.criar);
emprestimoRoutes.get('/', emprestimoController.listar);
emprestimoRoutes.get('/prazo-expirando', emprestimoController.prazoExpirando);
emprestimoRoutes.get('/:id', emprestimoController.buscarPorId);
emprestimoRoutes.patch('/:id/devolver', emprestimoController.devolver);
emprestimoRoutes.post('/:id/devolver', emprestimoController.devolver);

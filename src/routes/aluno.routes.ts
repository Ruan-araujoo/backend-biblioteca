import { Router } from 'express';
import { alunoController } from '../repositories/container';

export const alunoRoutes = Router();

alunoRoutes.get('/', alunoController.listar);

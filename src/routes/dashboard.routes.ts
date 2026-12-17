
import { Router } from 'express';
import { dashboardController } from '../repositories/container';

const dashboardRoutes = Router();

dashboardRoutes.get(
  '/resumo',
  dashboardController.obterResumo.bind(dashboardController)
);

export { dashboardRoutes };

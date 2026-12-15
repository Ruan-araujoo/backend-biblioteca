import { Router } from 'express';
import { notificacaoController } from '../repositories/container';

export const notificacaoRoutes = Router();

notificacaoRoutes.get('/', notificacaoController.listar);
notificacaoRoutes.get('/previa/:idEmprestimo', notificacaoController.previa);
notificacaoRoutes.post('/enviar-email', notificacaoController.enviarEmail);
notificacaoRoutes.post('/enviar-whatsapp', notificacaoController.enviarWhatsapp);

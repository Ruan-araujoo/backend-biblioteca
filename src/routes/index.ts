
import { Router } from 'express';
import { categoriaRoutes } from './categoria.routes';
import { livroRoutes } from './livro.routes';
import { acervoRoutes } from './acervo.routes';
import { emprestimoRoutes } from './emprestimo.routes';
import { notificacaoRoutes } from './notificacao.routes';
import { alunoRoutes } from './aluno.routes';
import { dashboardRoutes } from './dashboard.routes';

import {
  livroController,
  emprestimoController,
} from '../repositories/container';

export const routes = Router();

routes.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'online',
    aplicacao: 'Biblioteca Casa São Domingos Sávio • API REST',
    versao: '1.0.0',
    dataHora: new Date().toISOString(),
  });
});

// Busca externa
routes.get('/google-books/buscar', livroController.buscarExterno);

// Relatório de empréstimos
routes.get('/relatorios/emprestimos', emprestimoController.listar);

// Rotas principais
routes.use('/categorias', categoriaRoutes);
routes.use('/livros', livroRoutes);
routes.use('/acervo', acervoRoutes);
routes.use('/emprestimos', emprestimoRoutes);
routes.use('/emprestimo', emprestimoRoutes);
routes.use('/notificacoes', notificacaoRoutes);
routes.use('/alunos', alunoRoutes);
routes.use('/dashboard', dashboardRoutes);

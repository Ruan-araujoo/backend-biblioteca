
import { Router } from 'express';
import { acervoController } from '../repositories/container';

export const acervoRoutes = Router();

acervoRoutes.post('/cadastrar', acervoController.cadastrarObra);
acervoRoutes.post('/exemplares', acervoController.criarExemplar);

acervoRoutes.get('/disponiveis', acervoController.listarDisponiveis);
acervoRoutes.get('/emprestados', acervoController.listarEmprestados);
acervoRoutes.get('/total-atrasados', acervoController.listarAtrasados);

acervoRoutes.get('/etiqueta/:id', acervoController.gerarEtiqueta);

acervoRoutes.post('/:id/emprestar', acervoController.emprestarExemplar);
acervoRoutes.post('/:id/devolver', acervoController.devolverExemplar);
acervoRoutes.patch('/:id/devolver', acervoController.devolverExemplar);

acervoRoutes.put('/exemplares/:id', acervoController.atualizarExemplar);

acervoRoutes.delete('/exemplares/:id', acervoController.excluirExemplar);

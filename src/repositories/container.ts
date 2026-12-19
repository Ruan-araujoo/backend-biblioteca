
import { CategoriaRepository } from './categoria.repository';
import { LivroRepository } from './livro.repository';
import { ExemplarRepository } from './exemplar.repository';
import { EmprestimoRepository } from './emprestimo.repository';
import { NotificacaoRepository } from './notificacao.repository';
import { AlunoRepository } from './aluno.repository';

import { OpenLibraryBuscaProvider } from '../services/busca-livro-externo.service';
import { CategoriaService } from '../services/categoria.service';
import { LivroService } from '../services/livro.service';
import { AcervoService } from '../services/acervo.service';
import { EmprestimoService } from '../services/emprestimo.service';
import { NotificacaoService } from '../services/notificacao.service';
import { AlunoService } from '../services/aluno.service';

import { CategoriaController } from '../controllers/categoria.controller';
import { LivroController } from '../controllers/livro.controller';
import { AcervoController } from '../controllers/acervo.controller';
import { EmprestimoController } from '../controllers/emprestimo.controller';
import { NotificacaoController } from '../controllers/notificacao.controller';
import { AlunoController } from '../controllers/aluno.controller';

import { DashboardService } from '../services/dashboard.service';
import { DashboardController } from '../controllers/dashboard.controller';

// Repositórios
export const categoriaRepository = new CategoriaRepository();
export const livroRepository = new LivroRepository();
export const exemplarRepository = new ExemplarRepository();
export const emprestimoRepository = new EmprestimoRepository();
export const notificacaoRepository = new NotificacaoRepository();
export const alunoRepository = new AlunoRepository();

// Provedores externos
export const buscaLivroExternoProvider = new OpenLibraryBuscaProvider();

// Services
export const categoriaService = new CategoriaService(categoriaRepository);
export const livroService = new LivroService(
  livroRepository,
  categoriaRepository,
  buscaLivroExternoProvider
);
export const acervoService = new AcervoService(
  livroRepository,
  exemplarRepository,
  emprestimoRepository
);
export const emprestimoService = new EmprestimoService(
  emprestimoRepository,
  exemplarRepository
);
export const notificacaoService = new NotificacaoService(
  notificacaoRepository,
  emprestimoRepository
);
export const alunoService = new AlunoService(alunoRepository);

// Controllers
export const categoriaController = new CategoriaController(categoriaService);
export const livroController = new LivroController(livroService);
export const acervoController = new AcervoController(acervoService, emprestimoService);
export const emprestimoController = new EmprestimoController(emprestimoService);
export const notificacaoController = new NotificacaoController(notificacaoService);
export const alunoController = new AlunoController(alunoService);

export const dashboardService = new DashboardService(
  exemplarRepository,
  emprestimoRepository
);

export const dashboardController = new DashboardController(
  dashboardService
);

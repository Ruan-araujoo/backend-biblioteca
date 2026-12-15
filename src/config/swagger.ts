export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Biblioteca Casa São Domingos Sávio • API REST',
    version: '1.0.0',
    description:
      'API REST modular desenvolvida em Node.js, TypeScript, Express e Prisma ORM seguindo arquitetura SOLID.',
  },
  servers: [
    {
      url: 'http://localhost:3333/api',
      description: 'Servidor Local de Desenvolvimento (/api)',
    },
  ],
  tags: [
    { name: 'Sistema', description: 'Status e saúde da API' },
    { name: 'Categorias', description: 'Gestão de categorias do acervo' },
    { name: 'Livros', description: 'Catálogo de obras e integração Open Library' },
    { name: 'Acervo', description: 'Controle de exemplares físicos e etiquetas' },
    { name: 'Empréstimos', description: 'Retiradas, devoluções e prazos' },
    { name: 'Notificações', description: 'Alertas por E-mail e WhatsApp aos responsáveis' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Sistema'],
        summary: 'Verifica status da API',
        responses: { 200: { description: 'API online' } },
      },
    },
    '/categorias': {
      get: {
        tags: ['Categorias'],
        summary: 'Lista todas as categorias',
        responses: { 200: { description: 'Lista de categorias' } },
      },
      post: {
        tags: ['Categorias'],
        summary: 'Cria uma nova categoria',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nome'],
                properties: { nome: { type: 'string', example: 'Literatura Infantil' } },
              },
            },
          },
        },
        responses: { 201: { description: 'Categoria criada' } },
      },
    },
    '/livros': {
      get: {
        tags: ['Livros'],
        summary: 'Lista todos os livros e total cadastrado',
        parameters: [
          { name: 'busca', in: 'query', schema: { type: 'string' }, description: 'Filtra por título, autor ou ISBN' },
        ],
        responses: { 200: { description: 'Lista de livros' } },
      },
      post: {
        tags: ['Livros'],
        summary: 'Cadastra nova obra e gera exemplar com etiqueta',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['titulo', 'autor'],
                properties: {
                  isbn: { type: 'string', example: '9788535914849' },
                  titulo: { type: 'string', example: 'Dom Casmurro' },
                  autor: { type: 'string', example: 'Machado de Assis' },
                  editora: { type: 'string', example: 'Companhia das Letras' },
                  ano: { type: 'integer', example: 1899 },
                  descricao: { type: 'string' },
                  capaUrl: { type: 'string' },
                  categoriaId: { type: 'integer', example: 1 },
                  estante: { type: 'string', example: 'A1' },
                  prateleira: { type: 'integer', example: 1 },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Livro e exemplar criados' } },
      },
    },
    '/livros/quantidade': {
      get: {
        tags: ['Livros'],
        summary: 'Retorna total de livros cadastrados',
        responses: { 200: { description: 'Total de livros' } },
      },
    },
    '/livros/buscar-externo': {
      get: {
        tags: ['Livros'],
        summary: 'Busca metadados de livros na Open Library API',
        parameters: [
          { name: 'busca', in: 'query', required: true, schema: { type: 'string', example: 'dom casmurro' } },
        ],
        responses: { 200: { description: 'Resultados externos' } },
      },
    },
    '/acervo/cadastrar': {
      post: {
        tags: ['Acervo'],
        summary: 'Cadastra obra e exemplar no acervo',
        responses: { 201: { description: 'Obra e exemplar cadastrados' } },
      },
    },
    '/acervo/disponiveis': {
      get: {
        tags: ['Acervo'],
        summary: 'Filtra exemplares disponíveis no acervo',
        parameters: [
          { name: 'titulo', in: 'query', schema: { type: 'string' } },
          { name: 'autor', in: 'query', schema: { type: 'string' } },
          { name: 'codigo', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Exemplares disponíveis' } },
      },
    },
    '/acervo/emprestados': {
      get: {
        tags: ['Acervo'],
        summary: 'Lista exemplares atualmente emprestados',
        parameters: [
          { name: 'aluno', in: 'query', schema: { type: 'string' } },
          { name: 'turma', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Exemplares emprestados' } },
      },
    },
    '/acervo/total-atrasados': {
      get: {
        tags: ['Acervo'],
        summary: 'Consulta quantidade e lista de empréstimos atrasados',
        responses: { 200: { description: 'Empréstimos atrasados' } },
      },
    },
    '/acervo/etiqueta/{id}': {
      get: {
        tags: ['Acervo'],
        summary: 'Gera dados e etiqueta de um exemplar',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Dados da etiqueta' } },
      },
    },
    '/acervo/{id}/emprestar': {
      post: {
        tags: ['Acervo'],
        summary: 'Registra retirada de um exemplar específico',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['alunoId', 'dataPrevista'],
                properties: {
                  alunoId: { type: 'integer', example: 101 },
                  turmaSnapshot: { type: 'string', example: '2º Ano B' },
                  dataPrevista: { type: 'string', format: 'date-time', example: '2026-12-22T18:00:00Z' },
                  lembreteAuto: { type: 'boolean', example: true },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Empréstimo registrado' } },
      },
    },
    '/acervo/{id}/devolver': {
      post: {
        tags: ['Acervo'],
        summary: 'Registra devolução a partir do ID do exemplar',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Devolução registrada' } },
      },
    },
    '/emprestimos': {
      get: {
        tags: ['Empréstimos'],
        summary: 'Lista empréstimos com filtros opcionais',
        parameters: [{ name: 'status', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Lista de empréstimos' } },
      },
      post: {
        tags: ['Empréstimos'],
        summary: 'Cria novo empréstimo',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['alunoId', 'exemplarId', 'dataPrevista'],
                properties: {
                  alunoId: { type: 'integer', example: 101 },
                  turmaSnapshot: { type: 'string', example: '3º Ano A' },
                  exemplarId: { type: 'integer', example: 1 },
                  dataPrevista: { type: 'string', format: 'date-time', example: '2026-12-22T18:00:00Z' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Empréstimo criado' } },
      },
    },
    '/emprestimos/prazo-expirando': {
      get: {
        tags: ['Empréstimos'],
        summary: 'Consulta empréstimos com prazo próximo de expirar',
        parameters: [
          { name: 'dias', in: 'query', schema: { type: 'integer', default: 3 } },
          { name: 'turma', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Empréstimos expirando' } },
      },
    },
    '/emprestimos/{id}/devolver': {
      patch: {
        tags: ['Empréstimos'],
        summary: 'Registra devolução pelo ID do empréstimo',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Devolução concluída' } },
      },
    },
    '/notificacoes/previa/{idEmprestimo}': {
      get: {
        tags: ['Notificações'],
        summary: 'Visualiza prévia da mensagem de alerta de um empréstimo',
        parameters: [{ name: 'idEmprestimo', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Prévia gerada' } },
      },
    },
    '/notificacoes/enviar-email': {
      post: {
        tags: ['Notificações'],
        summary: 'Envia alerta por E-mail ao responsável',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['idEmprestimo', 'emailResponsavel'],
                properties: {
                  idEmprestimo: { type: 'integer', example: 1 },
                  emailResponsavel: { type: 'string', example: 'responsavel@email.com' },
                  mensagem: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Alerta enviado' } },
      },
    },
    '/notificacoes/enviar-whatsapp': {
      post: {
        tags: ['Notificações'],
        summary: 'Envia alerta por WhatsApp ao responsável',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['idEmprestimo', 'telefoneResponsavel'],
                properties: {
                  idEmprestimo: { type: 'integer', example: 1 },
                  telefoneResponsavel: { type: 'string', example: '(83) 99999-9999' },
                  mensagem: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Alerta enviado' } },
      },
    },
  },
};

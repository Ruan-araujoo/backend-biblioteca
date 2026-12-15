# Backend Biblioteca SOLID (Node.js + TypeScript)

API REST modular SOLID para a **Biblioteca Casa São Domingos Sávio**, construída com **Node.js, TypeScript, Express, Prisma ORM e Swagger**.

## Como Executar

### Opção 1: Via Docker Compose (API + PostgreSQL)
```bash
docker-compose up --build -d

npm run prisma:generate
npm run prisma:push
npm run prisma:seed

## Endpoints Disponíveis

### Livros (`/api/livros`)
- `POST /api/livros` - Cadastra um novo livro
- `GET /api/livros` - Lista todos os livros
- `GET /api/livros/{id}` - Busca um livro por ID
- `PUT /api/livros/{id}` - Atualiza os dados de um livro
- `DELETE /api/livros/{id}` - Remove um livro

### Usuários (`/api/usuarios`)
- `POST /api/usuarios` - Cadastra um novo usuário (`ALUNO`, `PROFESSOR`, `VISITANTE`)
- `GET /api/usuarios` - Lista todos os usuários
- `GET /api/usuarios/{id}` - Busca um usuário por ID

### Empréstimos (`/api/emprestimos`)
- `POST /api/emprestimos` - Realiza um empréstimo aplicando regras de prazo por perfil
- `PUT /api/emprestimos/{id}/devolucao` - Registra a devolução e calcula multa por atraso
- `GET /api/emprestimos` - Lista todos os empréstimos

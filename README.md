# Backend — Biblioteca Casa São Domingos Sávio

API REST da Biblioteca Casa São Domingos Sávio, desenvolvida com Node.js, TypeScript, Express e Prisma ORM. O banco de dados utilizado é PostgreSQL.

## Tecnologias

- Node.js
- TypeScript
- Express
- Prisma ORM 6
- PostgreSQL
- Axios
- Swagger UI

## Requisitos

- Node.js instalado
- npm
- PostgreSQL configurado
- Acesso ao banco de dados utilizado pela aplicação

## Configuração

Entre na pasta do backend:

```bash
cd backend-biblioteca
```

Instale as dependências:

```bash
npm install
```

Configure a variável `DATABASE_URL` no arquivo `.env`, utilizando a URL de conexão do PostgreSQL.

Gere o Prisma Client:

```bash
npm run prisma:generate
```

## Executar a aplicação

Para iniciar o servidor em modo de desenvolvimento:

```bash
npm run dev
```

A API fica disponível em:

`http://localhost:3333`

A URL-base das rotas é:

`http://localhost:3333/api`

## Comandos disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor em desenvolvimento |
| `npm run build` | Compila o TypeScript |
| `npm start` | Executa a versão compilada |
| `npm run prisma:generate` | Gera o Prisma Client |
| `npm run prisma:migrate` | Executa migrações do Prisma |
| `npm run prisma:push` | Sincroniza o schema com o banco |
| `npm run prisma:seed` | Executa a rotina de seed |
| `npm run prisma:studio` | Abre o Prisma Studio |

**Atenção:** comandos de migração, seed e sincronização do banco devem ser utilizados somente quando necessário e após verificar o ambiente e os dados existentes.

## Funcionalidades da API

### Livros

- Cadastro de livros.
- Consulta e listagem de livros.
- Busca por identificador.
- Atualização de informações.
- Exclusão de livros.
- Consulta externa de informações de livros.

### Categorias

Consulta e gerenciamento das categorias utilizadas na organização do acervo.

### Alunos

Cadastro e consulta de alunos, com informações como nome, turma, turno e situação de atividade.

### Acervo e exemplares

Gerenciamento dos exemplares físicos dos livros, incluindo consulta dos exemplares disponíveis e controle de disponibilidade.

### Empréstimos

- Registro de empréstimos.
- Identificação do aluno.
- Associação do empréstimo a um exemplar.
- Controle de datas e devoluções.
- Atualização da situação do exemplar.

### Dashboard e relatórios

Disponibilização de informações resumidas do acervo e dos empréstimos para consulta pelo frontend.

### Alertas e notificações

A API possui funcionalidades relacionadas ao registro e controle de notificações. O registro de notificações não significa, por si só, envio efetivo de mensagens por e-mail ou WhatsApp.

## Integração com o frontend

O frontend consome os endpoints da API por meio de requisições HTTP. A comunicação utiliza a URL-base configurada no projeto frontend.

## Estrutura do projeto

O backend segue uma organização em camadas:

- `models`: modelos e contratos da aplicação.
- `repositories`: acesso e persistência de dados.
- `services`: regras de negócio.
- `controllers`: tratamento das requisições HTTP.
- `routes`: definição das rotas da API.
- `prisma`: schema e configuração do banco de dados.

## Banco de dados

O projeto utiliza PostgreSQL com Prisma ORM para modelagem e acesso aos dados.

A conexão é configurada pela variável de ambiente `DATABASE_URL`. Não compartilhe arquivos `.env` ou credenciais do banco de dados.

## Equipe de desenvolvimento

- Ruan
- Guilherme
- Wendel

Projeto desenvolvido para a Biblioteca da Casa São Domingos Sávio — TecInfo.
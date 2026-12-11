# 📚 Backend - Sistema de Biblioteca (Casa São Domingos Sávio)

API REST desenvolvida em **Node.js**, **TypeScript** e **Express** para gerenciar o acervo digital, catálogo de exemplares com etiquetas, empréstimos, devoluções e alertas automáticos de atraso da **Casa São Domingos Sávio**.

---

## 🚀 Tecnologias Utilizadas

- **Node.js & TypeScript** — Ambiente de execução e tipagem estática
- **Express** — Framework para criação das rotas REST
- **PostgreSQL** — Banco de dados relacional (`psi_biblioteca`)
- **Prisma ORM** — Mapeamento objeto-relacional e transações seguras
- **Axios** — Integração com a **Open Library API** para busca automática de metadados e capas
- **Node-Cron** — Agendamento diário de notificações de atraso

---

## 📁 Estrutura do Projeto

```text
backend-biblioteca/
├── prisma/
│   └── schema.prisma    # Modelos mapeados do banco PostgreSQL
├── src/
│   ├── prisma.ts        # Instância de conexão com o Prisma Client
│   ├── routes.ts        # Rotas da API (livros, exemplares, empréstimos e relatórios)
│   └── server.ts        # Configuração do servidor Express e job de alertas
├── .env                 # Variáveis de ambiente (não versionado)
├── package.json
└── tsconfig.json
```

---

## ⚙️ Como Rodar o Projeto Localmente

### 1. Pré-requisitos
- Node.js (v18+)
- PostgreSQL rodando localmente com o banco `psi_biblioteca` criado e estruturado

### 2. Instalação
Clone o repositório e instale as dependências:

```bash
git clone https://github.com
cd backend-biblioteca
npm install
```

### 3. Configuração de Ambiente
Crie um arquivo `.env` na raiz do projeto com a URL de conexão do PostgreSQL:

```env
DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/psi_biblioteca?schema=public"
```

Gere o cliente do Prisma a partir do banco:

```bash
npx prisma db pull
npx prisma generate
```

### 4. Executar o Servidor
```bash
npx tsx watch src/server.ts
```
O servidor estará disponível em: `http://localhost:3333`

---

## 📌 Endpoints da API

### 1. Buscar Livro Externo (Open Library API)
Resgata automaticamente título, autor, editora, ano, descrição e capa por título ou ISBN.
- **GET** `/api/livros/buscar-externo?busca=Vidas%20Secas`

### 2. Cadastrar Obra e Gerar Exemplar com Etiqueta
Salva a obra no acervo e cria automaticamente um exemplar físico com código sequencial (`EX-0001`, `EX-0002`, etc.) e dados de localização.
- **POST** `/api/livros`
- **Body (JSON):**
```json
{
  "isbn": "9788535902778",
  "titulo": "Dom Casmurro",
  "autor": "Machado de Assis",
  "editora": "Companhia das Letras",
  "ano": 1899,
  "categoria_id": 1,
  "estante": "B2",
  "prateleira": 3
}
```

### 3. Realizar Empréstimo
Registra o empréstimo e atualiza o status do exemplar para `EMPRESTADO` dentro de uma transação atômica.
- **POST** `/api/emprestimos`
- **Body (JSON):**
```json
{
  "aluno_id": 10,
  "turma_snapshot": "9º Ano A",
  "exemplar_id": 2,
  "data_prevista": "2026-12-20"
}
```

### 4. Registrar Devolução
Marca o empréstimo como `DEVOLVIDO` com a data atual e libera o exemplar (`DISPONIVEL`).
- **PATCH** `/api/emprestimos/:id/devolver`

### 5. Relatório de Empréstimos
Lista todos os empréstimos com os dados dos exemplares e livros vinculados. Aceita filtro opcional por status (`ATIVO`, `DEVOLVIDO`, `ATRASADO`).
- **GET** `/api/relatorios/emprestimos`
- **GET** `/api/relatorios/emprestimos?status=ATIVO`

---

## ⏰ Automação de Alertas 

Todos os dias às **08:00**, uma tarefa agendada (`node-cron`) verifica empréstimos ativos com `lembrete_auto = true` cuja data prevista já expirou e registra os alertas na tabela `notificacoes` do banco de dados.

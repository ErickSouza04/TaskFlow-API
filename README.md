# 📋 TaskFlow API

API REST para gerenciamento de tarefas por usuário, com autenticação segura via JWT, CRUD completo e isolamento total de dados — cada usuário só acessa, edita e remove as próprias tarefas.

Projeto de portfólio backend construído com foco em **código limpo, organização em camadas e boas práticas**, simples o bastante para um desenvolvedor júnior entender e estruturado o suficiente para impressionar.

---

## 📖 Descrição

TaskFlow é uma API onde usuários se cadastram, fazem login e gerenciam suas tarefas pessoais. Cada tarefa tem título, descrição, status, prioridade e data de vencimento. Toda rota de tarefas é protegida e os dados são isolados por usuário através do `user_id` extraído do token JWT.

---

## 🛠️ Tecnologias utilizadas

- **Node.js** — runtime JavaScript
- **Express** — framework web / roteamento
- **PostgreSQL** — banco de dados relacional
- **pg** — driver PostgreSQL (queries SQL puras)
- **JWT (jsonwebtoken)** — autenticação por token
- **bcryptjs** — hash de senhas
- **dotenv** — variáveis de ambiente
- **cors** — liberação de requisições cross-origin
- **Docker / Docker Compose** — containerização
- **Git / GitHub** — versionamento

---

## ✨ Funcionalidades

- ✅ Cadastro de usuário
- ✅ Login com retorno de token JWT
- ✅ Middleware de autenticação
- ✅ CRUD completo de tarefas
- ✅ Relacionamento entre usuário e tarefa (1:N)
- ✅ Validação básica de dados
- ✅ Tratamento centralizado de erros
- ✅ Isolamento de dados (um usuário nunca acessa tarefas de outro)
- ✅ Senhas criptografadas e nunca expostas nas respostas

---

## 📁 Estrutura do projeto

```
taskflow-api/
├── src/
│   ├── config/
│   │   └── database.js          # Pool de conexão com o PostgreSQL
│   ├── controllers/
│   │   ├── authController.js     # Camada HTTP de autenticação
│   │   └── taskController.js     # Camada HTTP de tarefas
│   ├── middlewares/
│   │   ├── authMiddleware.js     # Valida o JWT e injeta req.userId
│   │   └── errorHandler.js       # Tratamento central de erros
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── services/
│   │   ├── authService.js        # Regras de negócio + SQL (auth)
│   │   └── taskService.js        # Regras de negócio + SQL (tarefas)
│   ├── utils/
│   │   ├── AppError.js           # Erro com status HTTP
│   │   └── validators.js         # Validações de entrada
│   ├── app.js                    # Configuração do Express
│   └── server.js                 # Inicialização do servidor
├── database/
│   └── schema.sql                # Criação das tabelas
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 🚀 Como rodar localmente

Pré-requisitos: **Node.js 18+** e **PostgreSQL** instalados.

```bash
# 1. Clone o repositório
git clone https://github.com/ericksouza04/taskflow-api.git
cd taskflow-api

# 2. Instale as dependências
npm install

# 3. Crie o arquivo .env a partir do exemplo
cp .env.example .env
# edite as credenciais do banco e o JWT_SECRET

# 4. Crie o banco e as tabelas
createdb taskflow
psql -U postgres -d taskflow -f database/schema.sql

# 5. Rode a aplicação
npm run dev      # modo desenvolvimento (auto-reload)
# ou
npm start
```

A API ficará disponível em `http://localhost:3000`.

---

## 🐳 Como rodar com Docker

Com Docker e Docker Compose instalados, **um único comando** sobe a API + o banco e já cria as tabelas:

```bash
# (opcional) crie um .env para customizar credenciais/segredo
cp .env.example .env

# sobe tudo
docker compose up --build
```

- API: `http://localhost:3000`
- PostgreSQL: `localhost:5432`

O `schema.sql` é executado automaticamente na primeira inicialização do banco. Para parar e remover os containers:

```bash
docker compose down          # mantém os dados
docker compose down -v       # remove também o volume do banco
```

---

## 🔐 Variáveis de ambiente

| Variável         | Descrição                                              | Exemplo                  |
| ---------------- | ------------------------------------------------------ | ------------------------ |
| `PORT`           | Porta da API                                           | `3000`                   |
| `DB_HOST`        | Host do PostgreSQL                                     | `localhost`              |
| `DB_PORT`        | Porta do PostgreSQL                                    | `5432`                   |
| `DB_USER`        | Usuário do banco                                       | `postgres`               |
| `DB_PASSWORD`    | Senha do banco                                         | `postgres`               |
| `DB_NAME`        | Nome do banco                                          | `taskflow`               |
| `DATABASE_URL`   | (Opcional) String de conexão única — tem prioridade    | `postgresql://...`       |
| `JWT_SECRET`     | Segredo usado para assinar os tokens                   | `um-valor-aleatorio`     |
| `JWT_EXPIRES_IN` | Tempo de expiração do token                            | `1d`                     |

---

## 📡 Endpoints da API

### Autenticação

| Método | Rota             | Protegida | Descrição                          |
| ------ | ---------------- | --------- | ---------------------------------- |
| POST   | `/auth/register` | ❌        | Cadastra um usuário                |
| POST   | `/auth/login`    | ❌        | Faz login e retorna o token JWT    |
| GET    | `/auth/me`       | ✅        | Retorna o usuário autenticado      |

### Tarefas (todas protegidas)

| Método | Rota         | Descrição                          |
| ------ | ------------ | ---------------------------------- |
| POST   | `/tasks`     | Cria uma tarefa                    |
| GET    | `/tasks`     | Lista as tarefas do usuário        |
| GET    | `/tasks/:id` | Detalha uma tarefa                 |
| PUT    | `/tasks/:id` | Atualiza uma tarefa                |
| DELETE | `/tasks/:id` | Remove uma tarefa                  |

> Rotas protegidas exigem o header: `Authorization: Bearer <token>`

---

## 📦 Exemplos de JSON

### Cadastro — `POST /auth/register`

Request:
```json
{
  "name": "Erick Souza",
  "email": "erick@email.com",
  "password": "123456"
}
```

Response `201`:
```json
{
  "user": {
    "id": "9c1f...",
    "name": "Erick Souza",
    "email": "erick@email.com",
    "created_at": "2026-06-14T08:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login — `POST /auth/login`

Request:
```json
{
  "email": "erick@email.com",
  "password": "123456"
}
```

Response `200`:
```json
{
  "user": {
    "id": "9c1f...",
    "name": "Erick Souza",
    "email": "erick@email.com",
    "created_at": "2026-06-14T08:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Criar tarefa — `POST /tasks`

Header: `Authorization: Bearer <token>`

Request:
```json
{
  "title": "Estudar Node.js",
  "description": "Revisar middlewares e JWT",
  "status": "pending",
  "priority": "high",
  "due_date": "2026-06-20"
}
```

Response `201`:
```json
{
  "task": {
    "id": "4a7d...",
    "user_id": "9c1f...",
    "title": "Estudar Node.js",
    "description": "Revisar middlewares e JWT",
    "status": "pending",
    "priority": "high",
    "due_date": "2026-06-20",
    "created_at": "2026-06-14T08:05:00.000Z",
    "updated_at": "2026-06-14T08:05:00.000Z"
  }
}
```

### Exemplo de erro

Response `401`:
```json
{
  "error": "Token não fornecido"
}
```

---

## 🧪 Como testar no Insomnia / Postman

1. Envie um `POST /auth/register` (ou `/auth/login`) e **copie o `token`** da resposta.
2. Nas requisições de `/tasks`, adicione o header:
   - **Key:** `Authorization`
   - **Value:** `Bearer <token>`
   - (No Postman, você também pode usar a aba *Authorization* → tipo *Bearer Token*.)
3. Defina o header `Content-Type: application/json` e envie o corpo em JSON.
4. Teste o isolamento de dados: crie um segundo usuário e tente acessar uma tarefa do primeiro — a API responde `404`.

---

## 🔭 Próximos passos

- [ ] Paginação e filtros na listagem de tarefas (por status/prioridade)
- [ ] Testes automatizados (Jest + Supertest)
- [ ] Documentação interativa com Swagger / OpenAPI
- [ ] Refresh tokens e logout
- [ ] Rate limiting e helmet para segurança
- [ ] CI/CD com GitHub Actions

---

## 👤 Autor

**Erick Souza**

- GitHub: [@ericksouza04](https://github.com/ericksouza04)

---

## 📚 Aprendizados

Durante o desenvolvimento deste projeto, pratiquei:

- **Arquitetura em camadas** (routes → controllers → services), separando responsabilidades e mantendo o código testável.
- **Autenticação com JWT** e proteção de rotas via middleware.
- **Hash de senhas** com bcryptjs e a importância de nunca expor dados sensíveis.
- **Queries SQL puras com `pg`**, incluindo uso de placeholders (`$1, $2`) para evitar SQL Injection.
- **Isolamento de dados** filtrando sempre pelo `user_id` do token.
- **Tratamento centralizado de erros** com uma classe de erro customizada.
- **Containerização** com Docker e orquestração de API + banco com Docker Compose.

---

## 📄 Licença

Este projeto está sob a licença MIT.

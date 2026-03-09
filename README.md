# Orders API

API REST para gerenciamento de pedidos — Desafio Técnico Jitterbit Professional Services.

## Tecnologias

- **Node.js** + **Express** — servidor HTTP
- **sql.js** — SQLite puro em JavaScript (sem instalação de servidor)
- **JWT** (jsonwebtoken) — autenticação
- **bcryptjs** — hash de senhas
- **Jest** + **Supertest** — testes unitários e de integração

## Pré-requisitos

- [Node.js](https://nodejs.org) v18 ou superior

## Instalação e execução

```bash
# 1. Instalar dependências
npm install

# 2. Subir a API
npm start
```

A API estará disponível em `http://localhost:3000`.

## Documentação

| Interface   | URL                              |
|-------------|----------------------------------|
| Swagger UI  | http://localhost:3000/docs       |
| Dashboard   | http://localhost:3000/           |

## Endpoints

### Auth (público)

| Método | URL              | Descrição         |
|--------|------------------|-------------------|
| POST   | /auth/register   | Registrar usuário |
| POST   | /auth/login      | Login → token JWT |

### Orders (requer token JWT)

| Método | URL                        | Descrição            |
|--------|----------------------------|----------------------|
| POST   | /order                     | Criar pedido         |
| GET    | /order/list                | Listar pedidos       |
| GET    | /order/:numeroPedido       | Buscar por ID        |
| PUT    | /order/:numeroPedido       | Atualizar pedido     |
| DELETE | /order/:numeroPedido       | Deletar pedido       |

## Autenticação

Todas as rotas de `/order` exigem o header:

```
Authorization: Bearer <token>
```

O token é obtido via `POST /auth/login`.

## Exemplo de uso

```bash
# 1. Registrar
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'

# 2. Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123456"}'

# 3. Criar pedido (use o token retornado no login)
curl -X POST http://localhost:3000/order \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "numeroPedido": "v10089015vdb-01",
    "valorTotal": 10000,
    "dataCriacao": "2023-07-19T12:24:11.529Z",
    "items": [{"idItem":"2434","quantidadeItem":1,"valorItem":1000}]
  }'
```

## Testes

```bash
npm test              # Todos os testes
npm run test:coverage # Com relatório de cobertura
```

## Estrutura do projeto

```
src/
├── domain/                    # Regras de negócio (sem dependências externas)
│   ├── order/
│   │   ├── Order.js           # Aggregate root
│   │   ├── OrderItem.js       # Entidade de item
│   │   └── IOrderRepository.js
│   ├── auth/
│   │   ├── User.js
│   │   └── IUserRepository.js
│   └── shared/
│       └── AppError.js
├── application/               # Use cases — orquestração da lógica
│   ├── order/use-cases/
│   └── auth/use-cases/
└── infrastructure/            # Detalhes técnicos (Express, SQLite, JWT)
    ├── config.js
    ├── database/db.js
    ├── repositories/
    └── http/
        ├── app.js
        ├── controllers/
        ├── middlewares/
        └── routes/
```

## Banco de dados

Arquivo `orders.db` criado automaticamente na raiz do projeto.

### Tabelas

**orders**
| orderId | value | creationDate |
|---------|-------|--------------|

**items**
| orderId | productId | quantity | price |
|---------|-----------|----------|-------|

## Estrutura de commits sugerida para o GitHub

```
git init
git add .
git commit -m "feat: initial project structure with DDD architecture"

git add src/domain
git commit -m "feat: add Order and OrderItem domain entities with validation"

git add src/application
git commit -m "feat: add CRUD use cases for order management"

git add src/infrastructure
git commit -m "feat: add Express HTTP layer, SQLite repository and JWT auth"

git add src/__tests__
git commit -m "test: add unit and integration tests with Jest and Supertest"

git add README.md
git commit -m "docs: add README with setup instructions and API reference"
```

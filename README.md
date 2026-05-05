# lab-backend

API em Node.js + Express + Prisma para autenticação, usuários, tarefas e unidades escolares.

## Stack

- Node.js
- TypeScript
- Express
- Prisma
- PostgreSQL com extensões `postgis` e `uuid-ossp`
- JWT para autenticação

## Requisitos

- Node.js 20+ recomendado
- npm
- PostgreSQL 14+ com:
  - extensão `postgis`
  - extensão `uuid-ossp`

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto.

Exemplo mínimo:

```env
PORT=3333
APP_HOST=0.0.0.0
FRONTEND_URL=http://localhost:8081

POSTGRES_USER=postgres
POSTGRES_PASSWORD=123
PGPORT=5432
HOST=localhost
DB_NAME=meta
DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${HOST}:${PGPORT}/${DB_NAME}?schema=public

JWT_SECRET=secret
```

Observações:

- `JWT_SECRET` é obrigatório para login e validação de rotas protegidas.
- `APP_HOST=0.0.0.0` permite acesso pela rede local, útil para Expo.
- `FRONTEND_URL` hoje não restringe CORS; o backend está liberando origem dinamicamente.

## Instalação

```bash
npm install
```

## Banco de dados

### Opção 1: PostgreSQL local

Crie um banco chamado `meta` e garanta que as extensões abaixo estejam disponíveis:

```sql
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

Depois aplique a migration:

```bash
npx prisma migrate deploy
```

Se estiver em desenvolvimento e quiser recriar localmente:

```bash
npx prisma migrate dev
```

### Opção 2: Docker Compose

O `docker-compose.yml` deste projeto usa recursos externos já existentes:

- network externa: `meta-network`
- volume externo: `data_pgdir`
- volume externo: `data_pgadmin`

Crie esses recursos antes de subir os containers:

```bash
docker network create meta-network
docker volume create data_pgdir
docker volume create data_pgadmin
```

Depois suba os serviços:

```bash
docker compose up -d
```

Serviços disponíveis no compose:

- PostgreSQL na porta `5432`
- pgAdmin na porta definida em `PGADMIN_PORT`

## Rodando a aplicação

Desenvolvimento:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Produção:

```bash
npm start
```

API local padrão:

- `http://localhost:3333`
- `http://localhost:3333/api/v1`

API pela rede local:

- `http://SEU_IP:3333`
- `http://SEU_IP:3333/api/v1`

## Rotas principais

O backend expõe as rotas com e sem prefixo `/api/v1`.

Exemplos equivalentes:

- `POST /auth/login`
- `POST /api/v1/auth/login`

### Autenticação

- `POST /auth/login`
- `POST /auth/refresh-token`
- `POST /auth/logout`

### Usuários

- `GET /users/me`
- `GET /users`
- `GET /users/:id`
- `POST /users`
- `DELETE /users/:id`

### Tarefas

- `GET /tarefas/minhas-tarefas`
- `GET /tarefas/:id`
- `POST /tarefas`
- `DELETE /tarefas/:id`

### Unidades

- `GET /unidades/list-all`
- `GET /unidades/:id`
- `POST /unidades/create`
- `PUT /unidades/update/:id`
- `DELETE /unidades/delete/:id`

## Fluxo de autenticação

### 1. Criar usuário

`POST /api/v1/users`

Body:

```json
{
  "email": "usuario@teste.com",
  "username": "usuario",
  "password": "123456"
}
```

Resposta:

- `201` com os dados do usuário
- não retorna token nessa etapa

### 2. Fazer login

`POST /api/v1/auth/login`

Body:

```json
{
  "email": "usuario@teste.com",
  "password": "123456"
}
```

Resposta esperada:

```json
{
  "access_token": "jwt",
  "refresh_token": "jwt",
  "expires_in": 1800,
  "user": {
    "id": "uuid",
    "username": "usuario",
    "email": "usuario@teste.com"
  }
}
```

### 3. Usar token nas rotas protegidas

Header obrigatório:

```http
Authorization: Bearer <access_token>
```

Exemplo:

```bash
curl -X GET http://localhost:3333/api/v1/users/me \
  -H "Authorization: Bearer SEU_ACCESS_TOKEN"
```

### 4. Renovar token

`POST /api/v1/auth/refresh-token`

Envie o `refresh_token` no header:

```http
Authorization: Bearer <refresh_token>
```

## CORS e Expo

O backend está configurado para:

- escutar em `0.0.0.0`
- aceitar chamadas pela rede local
- responder a origens diferentes via CORS

Para Expo em dispositivo físico, não use `localhost`. Use o IP da máquina:

```txt
http://192.168.x.x:3333/api/v1
```

## Estrutura relevante

- `src/app.ts`: bootstrap do Express, CORS e bind do servidor
- `src/routes`: definição das rotas
- `src/controllers`: camada HTTP
- `src/services`: regras de autenticação e usuários
- `src/middleware/auth.middleware.ts`: proteção por JWT
- `prisma/schema.prisma`: models do banco

## Problemas comuns

### 401 Unauthorized em rota protegida

Verifique:

- se o login retornou `access_token`
- se o front está enviando `Authorization: Bearer <token>`
- se `JWT_SECRET` está definido no `.env`

### 400 Bad Request no login

Verifique:

- URL correta: `/auth/login` ou `/api/v1/auth/login`
- header `Content-Type: application/json`
- body com `email` e `password`

### Expo não conecta na API

Verifique:

- backend rodando
- firewall liberando a porta `3333`
- uso do IP da máquina em vez de `localhost`

## Observações

- O projeto não possui testes automatizados no momento.
- Não há endpoint de healthcheck implementado.
- O compose inclui configuração de pgAdmin, mas a aplicação Node não está containerizada nesse arquivo atualmente.

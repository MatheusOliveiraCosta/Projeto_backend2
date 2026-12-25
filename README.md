# Sistema de Gerenciamento de Biblioteca

Aplicação web para controlar livros, leitores e empréstimos. Tem uma API REST em Node.js, telas em React e permissões diferentes para administrador, bibliotecário e leitor.

## O que o sistema faz

- Cadastra livros e controla quantos exemplares estão disponíveis.
- Registra empréstimos e devoluções e marca os atrasados.
- Mostra a cada leitor somente os próprios empréstimos.
- Oferece busca, filtros e paginação nas listas.
- Exibe no painel o total de livros e os cinco mais emprestados.

## Tecnologias

| Parte | Ferramentas |
|-------|-------------|
| Backend | Node.js, Express, Sequelize, JWT, bcrypt |
| Banco de dados | MySQL 8 |
| Frontend | React, React Router, Axios |
| Documentação e ambiente | Swagger, Docker Compose |

## Organização do código

```text
backend/src/
├── routes/        endereços da API e documentação Swagger
├── middleware/    login e permissões por perfil
├── controllers/   regras de negócio
├── models/        tabelas e relacionamentos (Sequelize)
├── config/        conexão com o banco e Swagger
└── seeders/       dados iniciais para teste

frontend/src/
├── pages/         telas
├── components/    partes reutilizadas
├── context/       usuário logado
└── services/      chamadas à API
```

---

## Pré-requisitos

Antes de começar, instale:

| Ferramenta | Versão mínima | Download |
|------------|--------------|---------|
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | (vem com o Node.js) |
| MySQL | 8.0+ | https://dev.mysql.com/downloads/ |
| Git | qualquer | https://git-scm.com |
| Docker *(opcional)* | 24+ | https://www.docker.com |

---

## Opção 1 — Rodar sem Docker (manual)

### 1. Banco de dados MySQL

Abra o MySQL e execute:

```sql
CREATE DATABASE biblioteca_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Configurar o Backend

Entre na pasta do backend e copie o arquivo de ambiente:

```bash
cd backend
```

Crie o arquivo `.env` na raiz do backend com o conteúdo abaixo (ajuste usuário e senha conforme seu MySQL):

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_NAME=biblioteca_db
DB_USER=root
DB_PASS=root
JWT_SECRET=sua_chave_secreta_jwt_aqui_mude_isso
JWT_EXPIRES_IN=8h
```

Instale as dependências:

```bash
npm install
```

Popule o banco com os dados iniciais (cria as tabelas e os usuários de teste):

```bash
npm run seed
```

> ⚠️ O seed **apaga e recria** todas as tabelas. Use apenas na primeira vez ou quando quiser resetar o banco.

Inicie o servidor:

```bash
# Produção
npm start

# Desenvolvimento (reinicia automaticamente ao salvar)
npm run dev
```

A API estará disponível em: **http://localhost:3001**
Documentação Swagger: **http://localhost:3001/api-docs**

---

### 3. Configurar o Frontend

Em outro terminal, entre na pasta do frontend:

```bash
cd frontend
npm install
npm start
```

O sistema estará disponível em: **http://localhost:3000**

---

## Opção 2 — Rodar com Docker (recomendado)

Não precisa instalar MySQL nem configurar o banco manualmente. O Docker cuida de tudo.

### 1. Certifique-se de estar na pasta do backend:

```bash
cd backend
```

### 2. Suba os containers:

```bash
docker-compose up --build
```

Isso irá:
- Criar um container MySQL 8.0 na porta `3307`
- Criar um container com a API Node.js na porta `3001`
- Aguardar o banco estar saudável antes de iniciar a API

### 3. Popular o banco (primeira vez):

Com os containers rodando, abra **outro terminal** e execute:

```bash
docker exec -it biblioteca_api_docker npm run seed
```

### 4. Iniciar o Frontend normalmente:

```bash
cd frontend
npm install
npm start
```

O sistema estará disponível em: **http://localhost:3000**

### Parar os containers:

```bash
docker-compose down
```

Para parar **e apagar os dados do banco**:

```bash
docker-compose down -v
```

---

## Contas de Teste

Todas as contas usam a senha: **`123456`**

| E-mail | Perfil | Acesso |
|--------|--------|--------|
| admin@biblioteca.com | Administrador | Total: gerencia tudo |
| biblio@biblioteca.com | Bibliotecário | Livros, leitores e empréstimos |
| joao@email.com | Leitor | Consulta livros e seus empréstimos |
| ana@email.com | Leitor | Consulta livros e seus empréstimos |

---

## Endpoints da API

### Autenticação
| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| POST | `/auth/login` | Login e geração de token JWT | Público |
| GET | `/auth/me` | Dados do usuário logado | Autenticado |

### Livros
| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| GET | `/livros` | Lista/filtra livros com paginação | Todos |
| GET | `/livros/:id` | Busca livro por ID | Todos |
| POST | `/livros` | Cadastra novo livro | Admin / Bibliotecário |
| PUT | `/livros/:id` | Atualiza livro | Admin / Bibliotecário |
| DELETE | `/livros/:id` | Exclui livro | Admin |

**Filtros disponíveis:** `?titulo=` `?autor=` `?categoria=` `?isbn=` `?disponivel=true` `?page=1`

### Usuários
| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| GET | `/usuarios` | Lista usuários com paginação | Admin / Bibliotecário |
| GET | `/usuarios/:id` | Busca por ID | Admin / Bibliotecário; leitor, só o próprio |
| POST | `/usuarios` | Cria usuário | Admin; bibliotecário, só leitores |
| PUT | `/usuarios/:id` | Atualiza usuário | Admin; bibliotecário, leitores e o próprio; leitor, só o próprio |
| DELETE | `/usuarios/:id` | Exclui usuário | Admin |

**Filtros disponíveis:** `?nome=` `?cpf_ra=` `?tipo=` `?status=` `?page=1`

### Empréstimos
| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| GET | `/emprestimos` | Lista empréstimos com paginação | Todos* |
| GET | `/emprestimos/atrasados` | Empréstimos em atraso | Admin / Bibliotecário |
| GET | `/emprestimos/:id` | Busca por ID | Todos* |
| POST | `/emprestimos` | Registra empréstimo | Admin / Bibliotecário |
| PATCH | `/emprestimos/:id/devolver` | Registra devolução | Admin / Bibliotecário |

**Filtros disponíveis:** `?status=em_aberto|devolvido|atrasado` `?usuario_id=` `?data_emprestimo=` `?page=1`

> *Leitor vê apenas os próprios empréstimos.

### Dashboard
| Método | Rota | Descrição | Acesso |
|--------|------|-----------|--------|
| GET | `/dashboard/stats` | Total de livros e top 5 mais emprestados | Autenticado |

---

## Regras de Negócio

- Livro com histórico de empréstimos não pode ser excluído
- Livro só pode ser emprestado se houver exemplares disponíveis
- Ao emprestar, `quantidade_disponivel` diminui automaticamente
- Ao devolver, `quantidade_disponivel` aumenta automaticamente
- Leitor com status **inativo** não pode realizar empréstimos
- Empréstimos com data vencida são marcados como **atrasado** automaticamente
- Leitor só visualiza seus próprios empréstimos e o próprio cadastro
- Bibliotecário só cadastra leitores e só edita leitores e o próprio cadastro
- Apenas o Administrador pode excluir livros, usuários e alterar o tipo de acesso

---

## Documentação Swagger

Com o backend rodando, acesse:

```
http://localhost:3001/api-docs
```

Para autenticar no Swagger:
1. Use `POST /auth/login` para obter o token
2. Clique no botão **Authorize** (cadeado no topo)
3. Digite: `Bearer SEU_TOKEN_AQUI`

---

## Problemas Comuns

**Erro: `Can't connect to MySQL`**
- Verifique se o MySQL está rodando
- Confirme usuário e senha no `.env`
- Certifique-se que o banco `biblioteca_db` foi criado

**Erro: `Module not found: ./theme`**
- O arquivo `theme.js` precisa estar em `frontend/src/theme.js`
- Não coloque fora da pasta `src/`

**Porta 3000 ou 3001 já em uso**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <numero_do_pid> /F

# Mac/Linux
lsof -i :3001
kill -9 <numero_do_pid>
```

**Docker: banco não conecta na primeira vez**
- O `docker-compose` já tem healthcheck configurado — aguarde ~30 segundos até o MySQL estar pronto
- Se persistir: `docker-compose down -v` e suba novamente com `docker-compose up --build`

### Atenção Usuários de Windows (Erro no Docker)

Se ao rodar o comando `docker compose up --build -d` o container do backend falhar silenciosamente ou apresentar o erro `exec /usr/local/bin/docker-entrypoint.sh: invalid argument` nos logs, isso ocorre devido ao formato de quebra de linha do Windows (CRLF).

Como o container utiliza um ambiente Linux (Alpine), os arquivos de configuração precisam estar no formato LF.

**Como resolver:**
1. Abra os arquivos `Dockerfile` e `package.json` (dentro da pasta backend) no VS Code.
2. Na barra inferior direita, clique em **CRLF** e altere para **LF**.
3. Salve os arquivos e rode o comando de build novamente:
   `docker compose up --build -d`
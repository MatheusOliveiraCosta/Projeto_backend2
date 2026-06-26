# 📚 Sistema de Gerenciamento de Biblioteca

## Tecnologias
- **Backend:** Node.js, Express, Sequelize, MySQL, JWT, Swagger
- **Frontend:** React, Axios, React Router

---

## ⚙️ Configuração

### 1. Banco de Dados (MySQL)
Crie o banco de dados no MySQL:
```sql
CREATE DATABASE biblioteca_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edite o .env com suas credenciais MySQL
npm run seed      # Cria tabelas e popula com dados iniciais
npm run dev       # Inicia em modo desenvolvimento (porta 3001)
```

### 3. Frontend

```bash
cd frontend
npm install
npm start         # Inicia na porta 3000
```

---

## 🔑 Contas de Teste (senha: `123456`)

| Usuário | Email | Perfil |
|---------|-------|--------|
| Administrador | admin@biblioteca.com | Acesso total |
| Bibliotecária | biblio@biblioteca.com | Livros, leitores e empréstimos |
| João Leitor | joao@email.com | Apenas consulta |
| Ana Leitora | ana@email.com | Apenas consulta |

---

## 📖 Documentação da API (Swagger)
Acesse: [http://localhost:3001/api-docs](http://localhost:3001/api-docs)

---

## 🌐 Endpoints da API

### Autenticação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /auth/login | Login e geração de JWT |
| GET | /auth/me | Dados do usuário logado |

### Livros
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /livros | Lista/filtra livros |
| GET | /livros/:id | Busca por ID |
| POST | /livros | Cadastra livro |
| PUT | /livros/:id | Atualiza livro |
| DELETE | /livros/:id | Exclui livro (admin) |

**Filtros disponíveis:** `?titulo=` `?autor=` `?categoria=` `?isbn=` `?disponivel=true/false`

### Usuários
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /usuarios | Lista usuários |
| GET | /usuarios/:id | Busca por ID |
| POST | /usuarios | Cria usuário |
| PUT | /usuarios/:id | Atualiza usuário |
| DELETE | /usuarios/:id | Exclui usuário (admin) |

**Filtros disponíveis:** `?tipo=` `?status=` `?nome=`

### Empréstimos
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /emprestimos | Lista empréstimos |
| GET | /emprestimos/atrasados | Empréstimos em atraso |
| GET | /emprestimos/:id | Busca por ID |
| POST | /emprestimos | Registra empréstimo |
| PATCH | /emprestimos/:id/devolver | Registra devolução |

**Filtros disponíveis:** `?status=em_aberto/devolvido/atrasado` `?usuario_id=` `?data_inicio=` `?data_fim=`

---

## 🔒 Controle de Acesso

| Funcionalidade | Admin | Bibliotecário | Leitor |
|---------------|-------|---------------|--------|
| Cadastrar/editar livros | ✅ | ✅ | ❌ |
| Excluir livros | ✅ | ❌ | ❌ |
| Visualizar livros | ✅ | ✅ | ✅ |
| Cadastrar/editar leitores | ✅ | ✅ | ❌ |
| Excluir usuários | ✅ | ❌ | ❌ |
| Definir tipo de usuário | ✅ | ❌ | ❌ |
| Registrar empréstimos | ✅ | ✅ | ❌ |
| Registrar devoluções | ✅ | ✅ | ❌ |
| Ver todos os empréstimos | ✅ | ✅ | ❌ |
| Ver próprios empréstimos | ✅ | ✅ | ✅ |

---

## 📋 Regras de Negócio Implementadas
- Livro só pode ser emprestado se houver quantidade disponível
- Quantidade disponível diminui no empréstimo e aumenta na devolução
- Leitor inativo não pode realizar empréstimo
- Empréstimos atrasados são detectados automaticamente
- Leitor só visualiza seus próprios empréstimos
- Bibliotecário não pode alterar permissões nem excluir admins

# Auto Truck - Sistema Completo

Sistema completo de gerenciamento de produtos para hamburgueria com backend Node.js, dashboard React e frontend React.

## 📁 Estrutura do Projeto

```
root/
├── backend/          # API Node.js + Express + Sequelize + SQLite
├── dashboard/        # Dashboard React + Vite para gerenciamento
└── frontend/         # Frontend React + Vite para clientes
```

## 🚀 Como Executar

### 1. Backend

```bash
cd backend
npm install
npm start
```

O backend estará rodando em `http://localhost:3000`

### 2. Dashboard

```bash
cd dashboard
npm install
npm run dev
```

O dashboard estará rodando em `http://localhost:5174`

**Credenciais de acesso:**
- Usuário: `admin`
- Senha: `12345`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

O frontend estará rodando em `http://localhost:5173`

## 📋 Funcionalidades

### Backend
- ✅ API REST completa (CRUD de produtos)
- ✅ Validação com Regex nos inputs
- ✅ Banco de dados SQLite com Sequelize
- ✅ Arquitetura MVC

### Dashboard
- ✅ Autenticação (admin/12345)
- ✅ Criar produtos
- ✅ Editar produtos
- ✅ Excluir produtos
- ✅ Listar produtos
- ✅ Validação em tempo real com Regex

### Frontend
- ✅ Interface convertida para React
- ✅ Design original mantido
- ✅ Carrossel de imagens
- ✅ Listagem de produtos por categoria
- ✅ Integração com API

## 🔧 Tecnologias

- **Backend:** Node.js, Express, Sequelize, SQLite
- **Dashboard:** React, Vite
- **Frontend:** React, Vite
- **Validação:** Regex patterns

## 📝 Validações Implementadas

- **Nome:** Apenas letras (incluindo acentos)
- **Preço:** Apenas números (formato decimal)
- **Descrição:** Mínimo 10 caracteres
- **Imagem:** Deve ser URL válida (http:// ou https://)

## 🗄️ Modelo de Dados

**Product:**
- `id` (INTEGER, Primary Key, Auto Increment)
- `name` (STRING)
- `price` (DECIMAL)
- `description` (TEXT)
- `image` (STRING - URL)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

## 🔌 Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/products` | Listar todos os produtos |
| GET | `/api/products/:id` | Buscar produto por ID |
| POST | `/api/products` | Criar novo produto |
| PUT | `/api/products/:id` | Editar produto |
| DELETE | `/api/products/:id` | Deletar produto |

## 📦 Dependências Principais

### Backend
- express
- sequelize
- sqlite3
- cors
- dotenv

### Dashboard/Frontend
- react
- react-dom
- vite
- @vitejs/plugin-react

## 🎨 Design

O design original foi mantido com:
- Fundo escuro (#121212)
- Cores principais: #A04747 (vermelho) e #EEDF7A (amarelo)
- Fonte Montserrat
- Layout responsivo

## ⚠️ Notas Importantes

1. O banco de dados SQLite será criado automaticamente na primeira execução
2. As imagens devem ser URLs válidas (não arquivos locais)
3. O dashboard e frontend precisam do backend rodando para funcionar
4. A autenticação do dashboard usa LocalStorage


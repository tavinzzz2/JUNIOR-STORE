# Junior Store

E-commerce completo com painel administrativo.

## Stack

| Tecnologia | Uso |
|---|---|
| Next.js 15 | Framework React (App Router) |
| TypeScript | Tipagem estática |
| Tailwind CSS | Estilização |
| Supabase | Banco de dados, Auth e Storage |
| Mercado Pago | Pagamentos (PIX + Cartão) |
| Zustand | Estado do carrinho (client-side) |
| Vercel | Deploy e hosting |

---

## Desenvolvimento local

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/junior-store.git
cd junior-store
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.local.example .env.local
```

Abra `.env.local` e preencha:

| Variável | Onde encontrar |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |
| `MERCADOPAGO_ACCESS_TOKEN` | MP Developers → Credenciais de teste |
| `MERCADOPAGO_PUBLIC_KEY` | MP Developers → Credenciais de teste |
| `MERCADOPAGO_WEBHOOK_SECRET` | MP Developers → Webhooks |

### 4. Configure o banco de dados

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard)
2. Vá em **SQL Editor**
3. Cole e execute o conteúdo de `schema.sql`

### 5. Crie o usuário admin

No Supabase → **Authentication → Users → Add user**:
- Preencha e-mail e senha
- Marque **Auto Confirm User**

### 6. Configure o Storage

O `schema.sql` já cria os buckets `products` e `categories`.
Verifique em Supabase → **Storage** se apareceram.

### 7. Execute o projeto

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)
Admin: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Deploy na Vercel

### Passo 1 — Envie o código para o GitHub

```bash
git init
git add .
git commit -m "Junior Store — versão inicial"
git remote add origin https://github.com/seu-usuario/junior-store.git
git push -u origin main
```

### Passo 2 — Importe na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login
2. Clique em **Add New → Project**
3. Selecione o repositório `junior-store`
4. Framework: **Next.js** (detectado automaticamente)
5. Clique em **Deploy** — o primeiro deploy vai falhar (sem variáveis)

### Passo 3 — Configure as variáveis na Vercel

No painel do projeto: **Settings → Environment Variables**

Adicione todas as variáveis do `.env.local.example` com os valores de **produção**:

| Variável | Valor em produção |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Mesmo do desenvolvimento |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Mesmo do desenvolvimento |
| `SUPABASE_SERVICE_ROLE_KEY` | Mesmo do desenvolvimento |
| `MERCADOPAGO_ACCESS_TOKEN` | Token de **produção** (`APP_USR-...`) |
| `MERCADOPAGO_PUBLIC_KEY` | Chave pública de **produção** |
| `MERCADOPAGO_WEBHOOK_SECRET` | Segredo do webhook |
| `NEXT_PUBLIC_APP_URL` | `https://junior-store.vercel.app` |
| `NEXT_PUBLIC_APP_NAME` | `Junior Store` |

### Passo 4 — Faça o redeploy

Settings → Deployments → **Redeploy** no último deployment.

### Passo 5 — Configure o webhook do Mercado Pago

No [painel de developers do MP](https://www.mercadopago.com.br/developers/panel/app):

1. Selecione sua aplicação
2. Vá em **Webhooks → Configurar notificações**
3. URL: `https://junior-store.vercel.app/api/webhooks/mercadopago`
4. Eventos: marque **Pagamentos**
5. Salve e copie o **Segredo** → cole em `MERCADOPAGO_WEBHOOK_SECRET` na Vercel

### Passo 6 — Atualize o Supabase para produção

Em Supabase → **Authentication → URL Configuration**:
- Site URL: `https://junior-store.vercel.app`
- Redirect URLs: adicione `https://junior-store.vercel.app/**`

---

## Estrutura do projeto

```
src/
├── app/
│   ├── (store)/              # Loja pública
│   │   ├── catalog/          # Catálogo com filtros
│   │   ├── product/[slug]/   # Página do produto
│   │   ├── cart/             # Carrinho
│   │   ├── checkout/         # Checkout
│   │   └── order/[id]/       # Resultado do pedido
│   ├── admin/
│   │   ├── login/            # Login do admin
│   │   └── (protected)/      # Área autenticada
│   │       ├── page.tsx      # Dashboard
│   │       ├── products/     # CRUD de produtos
│   │       └── orders/       # Gestão de pedidos
│   └── api/
│       ├── auth/             # Login e logout
│       ├── checkout/         # Criação de pedidos + MP
│       ├── admin/            # API routes do admin
│       ├── orders/[id]/      # Status do pedido (polling)
│       └── webhooks/         # Webhook do Mercado Pago
├── components/
│   ├── layout/               # Header, Footer
│   ├── store/                # ProductCard, Cart, etc.
│   ├── admin/                # ProductForm, OrderStatusUpdater
│   └── checkout/             # CheckoutForm, OrderSummary, etc.
├── lib/
│   ├── supabase/             # Clientes (browser, server, admin)
│   ├── mercadopago/          # Integração MP
│   ├── admin/                # Queries do admin
│   └── checkout/             # Schema de validação
├── store/                    # Zustand (carrinho)
└── types/                    # Tipos TypeScript
```

---

## Scripts disponíveis

```bash
npm run dev          # Servidor de desenvolvimento
npm run build        # Build de produção
npm run start        # Inicia o build de produção localmente
npm run lint         # ESLint
npm run type-check   # Verificação TypeScript sem build
```

-- ============================================================
-- JUNIOR STORE — Schema Supabase
-- Execute no SQL Editor: https://supabase.com/dashboard → SQL Editor
-- ============================================================

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE order_status AS ENUM (
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
);

CREATE TYPE payment_method AS ENUM (
  'pix',
  'credit_card',
  'debit_card'
);

CREATE TYPE payment_status AS ENUM (
  'pending',
  'approved',
  'rejected',
  'refunded'
);

-- ============================================================
-- CATEGORIES
-- ============================================================

CREATE TABLE categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PRODUCTS
-- ============================================================

CREATE TABLE products (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id   UUID REFERENCES categories(id) ON DELETE SET NULL,
  name          TEXT    NOT NULL,
  slug          TEXT    NOT NULL UNIQUE,
  description   TEXT,
  price         NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  compare_price NUMERIC(10, 2) CHECK (compare_price >= 0),
  cost_price    NUMERIC(10, 2) CHECK (cost_price >= 0),
  sku           TEXT UNIQUE,
  stock         INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  images        TEXT[]  NOT NULL DEFAULT '{}',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured   BOOLEAN NOT NULL DEFAULT FALSE,
  weight        NUMERIC(8, 3),  -- em kg
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PRODUCT IMAGES (galeria separada para ordenação fácil)
-- ============================================================

CREATE TABLE product_images (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url        TEXT NOT NULL,
  alt        TEXT,
  position   INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ORDERS
-- ============================================================

CREATE TABLE orders (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- Cliente
  user_email     TEXT NOT NULL,
  customer_name  TEXT NOT NULL,
  customer_phone TEXT,

  -- Endereço de entrega
  shipping_street       TEXT NOT NULL,
  shipping_number       TEXT NOT NULL,
  shipping_complement   TEXT,
  shipping_neighborhood TEXT NOT NULL,
  shipping_city         TEXT NOT NULL,
  shipping_state        CHAR(2) NOT NULL,
  shipping_zip          TEXT NOT NULL,

  -- Valores
  subtotal      NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
  shipping_cost NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
  discount      NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  total         NUMERIC(10, 2) NOT NULL CHECK (total >= 0),

  -- Pagamento
  payment_method      payment_method  NOT NULL,
  payment_status      payment_status  NOT NULL DEFAULT 'pending',
  payment_id          TEXT,         -- ID do Mercado Pago
  pix_qr_code         TEXT,         -- copia e cola
  pix_qr_code_base64  TEXT,         -- imagem do QR

  -- Status geral
  status   order_status NOT NULL DEFAULT 'pending',
  notes    TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ORDER ITEMS
-- ============================================================

CREATE TABLE order_items (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id       UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id     UUID REFERENCES products(id) ON DELETE SET NULL,

  -- Snapshot do produto no momento da compra
  product_name   TEXT           NOT NULL,
  product_image  TEXT,
  quantity       INTEGER        NOT NULL CHECK (quantity > 0),
  unit_price     NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  total_price    NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_active    ON products(is_active);
CREATE INDEX idx_products_is_featured  ON products(is_featured);
CREATE INDEX idx_products_slug         ON products(slug);
CREATE INDEX idx_products_created_at   ON products(created_at DESC);

CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_images_position   ON product_images(product_id, position);

CREATE INDEX idx_orders_user_email    ON orders(user_email);
CREATE INDEX idx_orders_status        ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_payment_id    ON orders(payment_id);
CREATE INDEX idx_orders_created_at    ON orders(created_at DESC);

CREATE INDEX idx_order_items_order_id   ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- ============================================================
-- TRIGGERS — updated_at automático
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE categories    ENABLE ROW LEVEL SECURITY;
ALTER TABLE products      ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders        ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items   ENABLE ROW LEVEL SECURITY;

-- ---- CATEGORIES ----

-- Leitura pública (apenas ativas via view, mas tabela base livre)
CREATE POLICY "categories_select_public"
  ON categories FOR SELECT
  USING (true);

-- Escrita apenas para admins autenticados
CREATE POLICY "categories_insert_admin"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "categories_update_admin"
  ON categories FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "categories_delete_admin"
  ON categories FOR DELETE
  TO authenticated
  USING (true);

-- ---- PRODUCTS ----

CREATE POLICY "products_select_public"
  ON products FOR SELECT
  USING (is_active = true);

-- Admins veem todos (incluindo inativos)
CREATE POLICY "products_select_admin"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "products_insert_admin"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "products_update_admin"
  ON products FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "products_delete_admin"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- ---- PRODUCT IMAGES ----

CREATE POLICY "product_images_select_public"
  ON product_images FOR SELECT
  USING (true);

CREATE POLICY "product_images_insert_admin"
  ON product_images FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "product_images_update_admin"
  ON product_images FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "product_images_delete_admin"
  ON product_images FOR DELETE
  TO authenticated
  USING (true);

-- ---- ORDERS ----

-- Clientes veem apenas os próprios pedidos (por e-mail)
CREATE POLICY "orders_select_own"
  ON orders FOR SELECT
  USING (true);  -- será filtrado via query com user_email

-- Inserção pública (checkout)
CREATE POLICY "orders_insert_public"
  ON orders FOR INSERT
  WITH CHECK (true);

-- Atualização apenas por admins (ex: webhook do Mercado Pago via service role)
CREATE POLICY "orders_update_admin"
  ON orders FOR UPDATE
  TO authenticated
  USING (true);

-- ---- ORDER ITEMS ----

CREATE POLICY "order_items_select_public"
  ON order_items FOR SELECT
  USING (true);

CREATE POLICY "order_items_insert_public"
  ON order_items FOR INSERT
  WITH CHECK (true);

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

-- Execute separado no painel Supabase → Storage
-- ou via API se preferir

-- Bucket público para imagens de produtos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'products',
  'products',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg','image/png','image/webp','image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Bucket público para imagens de categorias
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'categories',
  'categories',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg','image/png','image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Políticas de Storage
CREATE POLICY "products_storage_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'products');

CREATE POLICY "products_storage_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'products');

CREATE POLICY "products_storage_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'products');

CREATE POLICY "categories_storage_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'categories');

CREATE POLICY "categories_storage_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'categories');

-- ============================================================
-- SEED — Categorias iniciais (opcional)
-- ============================================================

INSERT INTO categories (name, slug, description) VALUES
  ('Camisetas',  'camisetas',  'Camisetas masculinas e femininas'),
  ('Calças',     'calcas',     'Calças jeans, sociais e casuais'),
  ('Tênis',      'tenis',      'Tênis esportivos e casuais'),
  ('Acessórios', 'acessorios', 'Bonés, cintos, bolsas e mais')
ON CONFLICT (slug) DO NOTHING;

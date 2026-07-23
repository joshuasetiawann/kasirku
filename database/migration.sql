-- Atomy POS Database Migration
-- Jalankan SQL ini di Supabase Dashboard → SQL Editor

-- ============================================================
-- 1. TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS stores (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  location   TEXT,
  phone      TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id             TEXT PRIMARY KEY,
  sku            TEXT UNIQUE,
  barcode        TEXT,
  name           TEXT NOT NULL,
  category       TEXT,
  price          DECIMAL(12,2) NOT NULL DEFAULT 0,
  cost           DECIMAL(12,2) DEFAULT 0,
  supplier       TEXT,
  unit           TEXT DEFAULT 'pcs',
  active         BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,
  username   TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL,
  password   TEXT DEFAULT 'demo',
  role       TEXT DEFAULT 'Kasir',
  store      TEXT REFERENCES stores(id),
  active     BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inventory (
  id               BIGSERIAL PRIMARY KEY,
  store_id         TEXT REFERENCES stores(id),
  product_id       TEXT REFERENCES products(id),
  quantity_on_hand INTEGER NOT NULL DEFAULT 0,
  reorder_level    INTEGER DEFAULT 10,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(store_id, product_id)
);

CREATE TABLE IF NOT EXISTS transactions (
  id             BIGSERIAL PRIMARY KEY,
  store_id       TEXT REFERENCES stores(id),
  cashier        TEXT,
  receipt_no     TEXT UNIQUE,
  total          DECIMAL(12,2) NOT NULL DEFAULT 0,
  payment_method TEXT DEFAULT 'CASH',
  cash           DECIMAL(12,2),
  change         DECIMAL(12,2) DEFAULT 0,
  qris_ref       TEXT,
  status         TEXT DEFAULT 'PAID',
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transaction_items (
  id             BIGSERIAL PRIMARY KEY,
  transaction_id BIGINT REFERENCES transactions(id) ON DELETE CASCADE,
  product_id     TEXT REFERENCES products(id),
  product_name   TEXT,
  quantity       INTEGER NOT NULL DEFAULT 1,
  unit_price     DECIMAL(12,2) NOT NULL DEFAULT 0,
  line_total     DECIMAL(12,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id            BIGSERIAL PRIMARY KEY,
  type          TEXT NOT NULL DEFAULT 'RECEIPT',
  bon_no        TEXT UNIQUE,
  from_store    TEXT REFERENCES stores(id),
  to_store      TEXT REFERENCES stores(id),
  items         JSONB DEFAULT '[]',
  status        TEXT DEFAULT 'pending',
  notes         TEXT,
  created_by    TEXT,
  received_by   TEXT,
  received_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id         BIGSERIAL PRIMARY KEY,
  action     TEXT NOT NULL,
  detail     TEXT,
  user_name  TEXT,
  store_id   TEXT REFERENCES stores(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. RLS ENABLE
-- ============================================================
ALTER TABLE stores            ENABLE ROW LEVEL SECURITY;
ALTER TABLE products          ENABLE ROW LEVEL SECURITY;
ALTER TABLE users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory         ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements   ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs        ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 3. RLS POLICIES — allow all operations for anon key
-- (For production, ganti dengan policies yang lebih strict)
-- ============================================================
CREATE POLICY "anon_select" ON stores       FOR SELECT USING (true);
CREATE POLICY "anon_insert" ON stores       FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update" ON stores       FOR UPDATE USING (true);
CREATE POLICY "anon_delete" ON stores       FOR DELETE USING (true);

CREATE POLICY "anon_select" ON products     FOR SELECT USING (true);
CREATE POLICY "anon_insert" ON products     FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update" ON products     FOR UPDATE USING (true);
CREATE POLICY "anon_delete" ON products     FOR DELETE USING (true);

CREATE POLICY "anon_select" ON users        FOR SELECT USING (true);
CREATE POLICY "anon_insert" ON users        FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update" ON users        FOR UPDATE USING (true);
CREATE POLICY "anon_delete" ON users        FOR DELETE USING (true);

CREATE POLICY "anon_select" ON inventory    FOR SELECT USING (true);
CREATE POLICY "anon_insert" ON inventory    FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update" ON inventory    FOR UPDATE USING (true);
CREATE POLICY "anon_delete" ON inventory    FOR DELETE USING (true);

CREATE POLICY "anon_select" ON transactions FOR SELECT USING (true);
CREATE POLICY "anon_insert" ON transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update" ON transactions FOR UPDATE USING (true);
CREATE POLICY "anon_delete" ON transactions FOR DELETE USING (true);

CREATE POLICY "anon_select" ON transaction_items FOR SELECT USING (true);
CREATE POLICY "anon_insert" ON transaction_items FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update" ON transaction_items FOR UPDATE USING (true);
CREATE POLICY "anon_delete" ON transaction_items FOR DELETE USING (true);

CREATE POLICY "anon_select" ON stock_movements FOR SELECT USING (true);
CREATE POLICY "anon_insert" ON stock_movements FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update" ON stock_movements FOR UPDATE USING (true);
CREATE POLICY "anon_delete" ON stock_movements FOR DELETE USING (true);

CREATE POLICY "anon_select" ON audit_logs FOR SELECT USING (true);
CREATE POLICY "anon_insert" ON audit_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_update" ON audit_logs FOR UPDATE USING (true);
CREATE POLICY "anon_delete" ON audit_logs FOR DELETE USING (true);

-- ============================================================
-- 4. STORED PROCEDURES
-- ============================================================
CREATE OR REPLACE FUNCTION decrement_inventory(
  p_store_id   TEXT,
  p_product_id TEXT,
  p_qty        INTEGER
) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE inventory
  SET quantity_on_hand = GREATEST(0, quantity_on_hand - p_qty), updated_at = NOW()
  WHERE store_id = p_store_id AND product_id = p_product_id;
END;
$$;

CREATE OR REPLACE FUNCTION increment_inventory(
  p_store_id   TEXT,
  p_product_id TEXT,
  p_qty        INTEGER
) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE inventory
  SET quantity_on_hand = quantity_on_hand + p_qty, updated_at = NOW()
  WHERE store_id = p_store_id AND product_id = p_product_id;
END;
$$;

-- ============================================================
-- 5. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_inventory_store    ON inventory(store_id);
CREATE INDEX IF NOT EXISTS idx_inventory_product  ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_txn_store          ON transactions(store_id);
CREATE INDEX IF NOT EXISTS idx_txn_created        ON transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_txn_status         ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_txn_items_txn      ON transaction_items(transaction_id);
CREATE INDEX IF NOT EXISTS idx_movement_type      ON stock_movements(type);
CREATE INDEX IF NOT EXISTS idx_movement_to        ON stock_movements(to_store);
CREATE INDEX IF NOT EXISTS idx_audit_action       ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_created      ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_products_barcode   ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_category  ON products(category);
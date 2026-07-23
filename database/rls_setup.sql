-- ============================================================
-- RLS POLICIES + STORED PROCEDURES
-- Jalankan SQL ini di Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Enable RLS
ALTER TABLE stores            ENABLE ROW LEVEL SECURITY;
ALTER TABLE products          ENABLE ROW LEVEL SECURITY;
ALTER TABLE users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory         ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements   ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs        ENABLE ROW LEVEL SECURITY;

-- 2. Allow anon key full access (ganti sesuai kebutuhan production)
CREATE POLICY "anon_all" ON stores       FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all" ON products     FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all" ON users        FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all" ON inventory    FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all" ON transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all" ON transaction_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all" ON stock_movements   FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all" ON audit_logs  FOR ALL USING (true) WITH CHECK (true);

-- 3. Stored procedures for inventory
CREATE OR REPLACE FUNCTION decrement_inventory(
  p_store_id TEXT, p_product_id TEXT, p_qty INTEGER
) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE inventory
  SET quantity_on_hand = GREATEST(0, quantity_on_hand - p_qty), updated_at = NOW()
  WHERE store_id = p_store_id AND product_id = p_product_id;
END;
$$;

CREATE OR REPLACE FUNCTION increment_inventory(
  p_store_id TEXT, p_product_id TEXT, p_qty INTEGER
) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE inventory
  SET quantity_on_hand = quantity_on_hand + p_qty, updated_at = NOW()
  WHERE store_id = p_store_id AND product_id = p_product_id;
END;
$$;

-- 4. Refresh schema cache agar PostgREST mendeteksi perubahan
NOTIFY pgrst, 'reload schema';
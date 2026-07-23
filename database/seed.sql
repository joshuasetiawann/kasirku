-- Kasirku Demo Seed Data
-- Run after migration.sql in Supabase Dashboard / SQL Editor

-- Stores
INSERT INTO stores (id, name, location, phone) VALUES
  ('ST01', 'Atomy Jakarta - Store 1', 'Jl. Sudirman No.12, Jakarta', '021-555-0101'),
  ('ST02', 'Atomy Bandung - Store 2', 'Jl. Asia Afrika No.88, Bandung', '022-555-0202'),
  ('ST03', 'Atomy Surabaya - Store 3', 'Jl. Tunjungan No.45, Surabaya', '031-555-0303')
ON CONFLICT (id) DO NOTHING;

-- Products
INSERT INTO products (id, sku, barcode, name, category, price, cost, supplier, unit) VALUES
  ('P01', 'AT-001', '8991002001017', 'HemoHIM (3-Box Set)', 'Suplemen', 450000, 315000, 'Atomy HQ Korea', 'set'),
  ('P02', 'AT-002', '8991002001024', 'Vitamin C 1000mg (60 tabs)', 'Suplemen', 150000, 95000, 'Atomy HQ Korea', 'box'),
  ('P03', 'AT-003', '8991002001031', 'Calcium & Magnesium', 'Suplemen', 185000, 120000, 'Atomy HQ Korea', 'box'),
  ('P04', 'AT-004', '8991002001048', 'Omega-3 Gold', 'Suplemen', 210000, 140000, 'Atomy HQ Korea', 'box'),
  ('P05', 'AT-005', '8991002001055', 'Probiotics Powder', 'Suplemen', 265000, 180000, 'Atomy HQ Korea', 'box'),
  ('P06', 'AT-006', '8991002001062', 'Collagen Peptide', 'Suplemen', 320000, 210000, 'Atomy HQ Korea', 'box'),
  ('P07', 'AT-007', '8991002001079', 'Toothpaste 3-Pack', 'FMCG', 65000, 38000, 'Atomy HQ Korea', 'pack'),
  ('P08', 'AT-008', '8991002001086', 'Shampoo 500ml', 'FMCG', 95000, 55000, 'Atomy HQ Korea', 'bottle'),
  ('P09', 'AT-009', '8991002001093', 'Famous 6 Skincare Set', 'Skincare', 1250000, 850000, 'Atomy HQ Korea', 'set'),
  ('P10', 'AT-010', '8991002001109', 'Sunscreen SPF50', 'Skincare', 180000, 115000, 'Atomy HQ Korea', 'tube'),
  ('P11', 'AT-011', '8991002001116', 'Absolute Night Care', 'Skincare', 950000, 640000, 'Atomy HQ Korea', 'set'),
  ('P12', 'AT-012', '8991002001123', 'Body Wash & Lotion Set', 'FMCG', 120000, 70000, 'Atomy HQ Korea', 'set')
ON CONFLICT (id) DO NOTHING;

-- Users
INSERT INTO users (id, username, name, password, role, store) VALUES
  ('U1', 'budi', 'Budi Santoso', 'demo', 'Kasir', 'ST01'),
  ('U2', 'rina', 'Rina Wijaya', 'demo', 'Kasir', 'ST02'),
  ('U3', 'dewi', 'Dewi Lestari', 'demo', 'Kasir', 'ST03'),
  ('U4', 'andi', 'Andi Prasetyo', 'demo', 'Gudang', 'ST01'),
  ('U5', 'sari', 'Sari Rahayu', 'demo', 'Manajer Toko', 'ST01'),
  ('U6', 'regional', 'Hendra Gunawan', 'demo', 'Manajer Regional', NULL),
  ('U7', 'admin', 'Administrator', 'demo', 'Admin', NULL)
ON CONFLICT (id) DO NOTHING;

-- Inventory (randomized stock levels for each store)
WITH stock_data AS (
  SELECT s.id AS store_id, p.id AS product_id, p.price
  FROM stores s CROSS JOIN products p
)
INSERT INTO inventory (store_id, product_id, quantity_on_hand, reorder_level)
SELECT
  store_id,
  product_id,
  CASE
    WHEN price >= 500000 THEN 5 + floor(random() * 20)::int
    ELSE 10 + floor(random() * 50)::int
  END AS qty,
  CASE WHEN price >= 500000 THEN 5 ELSE 10 END AS reorder
FROM stock_data
ON CONFLICT (store_id, product_id) DO UPDATE SET
  quantity_on_hand = EXCLUDED.quantity_on_hand,
  reorder_level = EXCLUDED.reorder_level;

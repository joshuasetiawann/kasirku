require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(url, key, { auth: { persistSession: false } });

async function seed() {
  console.log('Seeding Supabase with demo data...');

  const stores = [
    { id:'ST01', name:'Atomy Jakarta - Store 1', location:'Jl. Sudirman No.12, Jakarta', phone:'021-555-0101' },
    { id:'ST02', name:'Atomy Bandung - Store 2', location:'Jl. Asia Afrika No.88, Bandung', phone:'022-555-0202' },
    { id:'ST03', name:'Atomy Surabaya - Store 3', location:'Jl. Tunjungan No.45, Surabaya', phone:'031-555-0303' },
  ];
  const products = [
    { id:'P01', sku:'AT-001', barcode:'8991002001017', name:'HemoHIM (3-Box Set)', category:'Suplemen', price:450000, cost:315000, supplier:'Atomy HQ Korea', unit:'set' },
    { id:'P02', sku:'AT-002', barcode:'8991002001024', name:'Vitamin C 1000mg (60 tabs)', category:'Suplemen', price:150000, cost:95000, supplier:'Atomy HQ Korea', unit:'box' },
    { id:'P03', sku:'AT-003', barcode:'8991002001031', name:'Calcium & Magnesium', category:'Suplemen', price:185000, cost:120000, supplier:'Atomy HQ Korea', unit:'box' },
    { id:'P04', sku:'AT-004', barcode:'8991002001048', name:'Omega-3 Gold', category:'Suplemen', price:210000, cost:140000, supplier:'Atomy HQ Korea', unit:'box' },
    { id:'P05', sku:'AT-005', barcode:'8991002001055', name:'Probiotics Powder', category:'Suplemen', price:265000, cost:180000, supplier:'Atomy HQ Korea', unit:'box' },
    { id:'P06', sku:'AT-006', barcode:'8991002001062', name:'Collagen Peptide', category:'Suplemen', price:320000, cost:210000, supplier:'Atomy HQ Korea', unit:'box' },
    { id:'P07', sku:'AT-007', barcode:'8991002001079', name:'Toothpaste 3-Pack', category:'FMCG', price:65000, cost:38000, supplier:'Atomy HQ Korea', unit:'pack' },
    { id:'P08', sku:'AT-008', barcode:'8991002001086', name:'Shampoo 500ml', category:'FMCG', price:95000, cost:55000, supplier:'Atomy HQ Korea', unit:'bottle' },
    { id:'P09', sku:'AT-009', barcode:'8991002001093', name:'Famous 6 Skincare Set', category:'Skincare', price:1250000, cost:850000, supplier:'Atomy HQ Korea', unit:'set' },
    { id:'P10', sku:'AT-010', barcode:'8991002001109', name:'Sunscreen SPF50', category:'Skincare', price:180000, cost:115000, supplier:'Atomy HQ Korea', unit:'tube' },
    { id:'P11', sku:'AT-011', barcode:'8991002001116', name:'Absolute Night Care', category:'Skincare', price:950000, cost:640000, supplier:'Atomy HQ Korea', unit:'set' },
    { id:'P12', sku:'AT-012', barcode:'8991002001123', name:'Body Wash & Lotion Set', category:'FMCG', price:120000, cost:70000, supplier:'Atomy HQ Korea', unit:'set' },
  ];
  const users = [
    { id:'U1', username:'budi', name:'Budi Santoso', password:'demo', role:'Kasir', store:'ST01' },
    { id:'U2', username:'rina', name:'Rina Wijaya', password:'demo', role:'Kasir', store:'ST02' },
    { id:'U3', username:'dewi', name:'Dewi Lestari', password:'demo', role:'Kasir', store:'ST03' },
    { id:'U4', username:'andi', name:'Andi Prasetyo', password:'demo', role:'Gudang', store:'ST01' },
    { id:'U5', username:'sari', name:'Sari Rahayu', password:'demo', role:'Manajer Toko', store:'ST01' },
    { id:'U6', username:'regional', name:'Hendra Gunawan', password:'demo', role:'Manajer Regional', store:null },
    { id:'U7', username:'admin', name:'Administrator', password:'demo', role:'Admin', store:null },
  ];

  const { error: e1 } = await supabase.from('stores').upsert(stores, { onConflict: 'id' });
  if (e1) { console.log('stores failed:', e1.message); process.exit(1); } else console.log('stores OK');

  const { error: e2 } = await supabase.from('products').upsert(products, { onConflict: 'id' });
  if (e2) { console.log('products failed:', e2.message); process.exit(1); } else console.log('products OK');

  const { error: e3 } = await supabase.from('users').upsert(users, { onConflict: 'id' });
  if (e3) { console.log('users failed:', e3.message); process.exit(1); } else console.log('users OK');

  for (const store of stores) {
    for (const prod of products) {
      const qty = prod.price >= 500000 ? 5 + Math.floor(Math.random() * 20) : 10 + Math.floor(Math.random() * 50);
      const reorder = prod.price >= 500000 ? 5 : 10;
      const { error } = await supabase.from('inventory').upsert(
        { store_id: store.id, product_id: prod.id, quantity_on_hand: qty, reorder_level: reorder },
        { onConflict: 'store_id,product_id' }
      );
      if (error) { console.log('inventory failed:', error.message); process.exit(1); }
    }
  }
  console.log('inventory OK');

  console.log('Transactions: 0 - they will be created via POS.');
  console.log('Seed complete! Run database/rls_setup.sql in Supabase Dashboard.');
}

seed().catch(e => console.log('Seed failed:', e.message));

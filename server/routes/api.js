const express = require('express');
const router = express.Router();
const supabase = require('../supabase');
const local = require('../db');

function handleError(res, error, label) {
  console.error(`❌ ${label}:`, error?.message || error);
  res.status(500).json({ error: label + ' failed', detail: error?.message || String(error) });
}

async function syncToSupabase(table, rows) {
  if (!rows?.length) return;
  try {
    await supabase.from(table).upsert(rows, { onConflict: 'id', ignoreDuplicates: false });
  } catch (e) {
    if (!e?.message?.includes('schema cache')) console.warn('Sync ' + table + ':', e?.message);
  }
}

async function supabaseFirst(table, select, fallbackFn) {
  try {
    const { data, error } = await supabase.from(table).select(select || '*');
    if (data?.length) return data;
    if (!error) return [];
  } catch (e) { /* fallback */ }
  return fallbackFn ? await fallbackFn() : [];
}

/* ============================== STORES ============================== */
router.get('/stores', async (req, res) => {
  try {
    const data = await supabaseFirst('stores', '*', async () => local.query('stores'));
    if (data.length) await local.upsert('stores', data);
    res.json(data);
  } catch (e) { handleError(res, e, 'stores'); }
});

router.get('/products', async (req, res) => {
  try {
    const data = await supabaseFirst('products', '*', async () => local.query('products'));
    if (data.length) await local.upsert('products', data);
    res.json(data);
  } catch (e) { handleError(res, e, 'products'); }
});

router.get('/users', async (req, res) => {
  try {
    const data = await supabaseFirst('users', '*', async () => local.query('users'));
    if (data.length) await local.upsert('users', data);
    res.json(data);
  } catch (e) { handleError(res, e, 'users'); }
});

router.post('/users', async (req, res) => {
  try {
    const row = await local.insert('users', req.body);
    syncToSupabase('users', [row]);
    res.json(row);
  } catch (e) { handleError(res, e, 'create user'); }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await local.del('users', req.params.id);
    supabase.from('users').delete().eq('id', req.params.id).catch(()=>{});
    res.json({ ok: true });
  } catch (e) { handleError(res, e, 'delete user'); }
});

/* ============================== INVENTORY ============================== */
router.get('/inventory', async (req, res) => {
  try {
    const rows = await local.query('inventory', req.query.store_id ? { store_id: req.query.store_id } : {});
    const db = local.loadLocal();
    const enriched = rows.map(i => ({ ...i, products: (db.products || []).find(p => p.id === i.product_id) || null }));
    return res.json(enriched);
  } catch (e) { handleError(res, e, 'inventory'); }
});

/* ============================== TRANSACTIONS ============================== */
router.get('/transactions', async (req, res) => {
  try {
    const db = local.loadLocal();
    let rows = [...(db.transactions || [])].reverse();
    if (req.query.store_id) rows = rows.filter(t => t.store_id === req.query.store_id);
    if (req.query.limit) rows = rows.slice(0, parseInt(req.query.limit));
    res.json(rows);
  } catch (e) { handleError(res, e, 'transactions'); }
});

router.post('/transactions', async (req, res) => {
  try {
    const { store_id, cashier, items, total, payment_method, cash, change, qris_ref } = req.body;
    const receipt_no = 'TXN' + String(Date.now()).slice(-8) + String(Math.floor(Math.random()*100)).padStart(2,'0');
    const txn = await local.insert('transactions', {
      id: 'T'+Date.now(), store_id, cashier, receipt_no, total, payment_method,
      cash: cash || null, change: change || 0, qris_ref: qris_ref || null, status: 'PAID',
      created_at: new Date().toISOString(), items: items || []
    });
    syncToSupabase('transactions', [txn]);
    res.json(txn);
  } catch (e) { handleError(res, e, 'create transaction'); }
});

/* ============================== MOVEMENTS ============================== */
router.get('/movements', async (req, res) => {
  try {
    const db = local.loadLocal();
    let rows = [...(db.movements || [])].reverse();
    if (req.query.store_id) rows = rows.filter(m => m.to_store === req.query.store_id);
    res.json(rows);
  } catch (e) { handleError(res, e, 'movements'); }
});

router.post('/movements', async (req, res) => {
  try {
    const bon_no = 'BON-' + new Date().toISOString().slice(0,10).replace(/-/g,'') + '-' + String(Math.floor(Math.random()*999)).padStart(3,'0');
    const movement = await local.insert('movements', { ...req.body, bon_no, id: 'M'+Date.now(), created_at: new Date().toISOString() });
    syncToSupabase('stock_movements', [movement]);
    res.json(movement);
  } catch (e) { handleError(res, e, 'create movement'); }
});

/* ============================== AUDIT LOGS ============================== */
router.get('/audit-logs', async (req, res) => {
  try {
    const db = local.loadLocal();
    res.json((db.auditLog || []).slice(-50).reverse());
  } catch (e) { handleError(res, e, 'audit logs'); }
});

/* ============================== REPORTS ============================== */
router.get('/reports/sales', async (req, res) => {
  try {
    const db = local.loadLocal();
    const { date, store_id } = req.query;
    let tx = (db.transactions || []).filter(t => t.status === 'PAID');
    if (date) tx = tx.filter(t => (t.created_at || '').startsWith(date));
    if (store_id && store_id !== 'ALL') tx = tx.filter(t => t.store_id === store_id);
    const pm = t => t.payment_method || t.paymentMethod || 'CASH';
    const total = tx.reduce((a, t) => a + Number(t.total), 0);
    const byMethod = {
      CASH: tx.filter(t => pm(t) === 'CASH').reduce((a, t) => a + Number(t.total), 0),
      QRIS: tx.filter(t => pm(t) === 'QRIS').reduce((a, t) => a + Number(t.total), 0)
    };
    res.json({ transactions: tx, total, count: tx.length, byMethod, avg: tx.length ? total / tx.length : 0 });
  } catch (e) { handleError(res, e, 'sales report'); }
});

router.get('/reports/inventory', async (req, res) => {
  try {
    const db = local.loadLocal();
    const store = req.query.store_id;
    const products = db.products || [];
    const inv = db.inventory || {};
    const items = products.map(p => {
      const st = inv[p.id] || { quantity_on_hand: 0, reorder_level: 10 };
      return { ...st, product_id: p.id, products: p };
    });
    const totalRetail = items.reduce((a, i) => a + (Number(i.quantity_on_hand) * Number(i.products?.price || 0)), 0);
    const totalCost = items.reduce((a, i) => a + (Number(i.quantity_on_hand) * Number(i.products?.cost || 0)), 0);
    res.json({ items, totalRetail, totalCost, lowStockCount: items.filter(i => Number(i.quantity_on_hand) <= Number(i.reorder_level)).length });
  } catch (e) { handleError(res, e, 'inventory report'); }
});

/* ============================== SYNC ============================== */
router.post('/sync', async (req, res) => {
  try {
    const { stores, products, users, inventory, transactions, movements, auditLog } = req.body;
    if (stores?.length) await local.upsert('stores', stores);
    if (products?.length) await local.upsert('products', products);
    if (users?.length) await local.upsert('users', users);
    if (transactions?.length) await local.upsert('transactions', transactions, 'receipt_no');
    if (movements?.length) await local.upsert('movements', movements, 'bon_no');
    if (inventory && typeof inventory === 'object') {
      const db = local.loadLocal();
      db.inventory = { ...(db.inventory || {}), ...inventory };
      local.saveLocal();
    }
    if (auditLog?.length) {
      const db = local.loadLocal();
      (db.auditLog || (db.auditLog = [])).push(...auditLog);
      local.saveLocal();
    }
    syncToSupabase('stores', stores);
    syncToSupabase('products', products);
    syncToSupabase('users', users);
    res.json({ ok: true });
  } catch (e) { handleError(res, e, 'sync'); }
});

/* ============================== SEED ============================== */
router.post('/seed', async (req, res) => {
  try {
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
      { id:'U1', username:'budi', name:'Budi Santoso', role:'Kasir', store:'ST01' },
      { id:'U2', username:'rina', name:'Rina Wijaya', role:'Kasir', store:'ST02' },
      { id:'U3', username:'dewi', name:'Dewi Lestari', role:'Kasir', store:'ST03' },
      { id:'U4', username:'andi', name:'Andi Prasetyo', role:'Gudang', store:'ST01' },
      { id:'U5', username:'sari', name:'Sari Rahayu', role:'Manajer Toko', store:'ST01' },
      { id:'U6', username:'regional', name:'Hendra Gunawan', role:'Manajer Regional', store:'ALL' },
      { id:'U7', username:'admin', name:'Administrator', role:'Admin', store:'ALL' },
    ];
    await local.upsert('stores', stores);
    await local.upsert('products', products);
    await local.upsert('users', users);

    for (const store of stores) {
      for (const prod of products) {
        const db = local.loadLocal();
        if (!db.inventory) db.inventory = {};
        if (!db.inventory[store.id]) db.inventory[store.id] = {};
        db.inventory[store.id][prod.id] = { qty: 10 + Math.floor(Math.random() * 60), reorder: prod.price >= 500000 ? 5 : 10 };
        local.saveLocal();
      }
    }

    syncToSupabase('stores', stores);
    syncToSupabase('products', products);
    syncToSupabase('users', users);

    res.json({ ok: true, message: 'Master data seeded. No fake transactions generated.' });
  } catch (e) { handleError(res, e, 'seed'); }
});

module.exports = router;
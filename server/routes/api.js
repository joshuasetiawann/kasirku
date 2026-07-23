const express = require('express');
const router = express.Router();
const supabase = require('../supabase');
const local = require('../db');

function handleError(res, error, label) {
  console.error(label + ':', error?.message || error);
  res.status(500).json({ error: label + ' failed', detail: error?.message || String(error) });
}

async function syncToSupabase(table, rows) {
  if (!rows?.length || !supabase) return;
  try {
    await supabase.from(table).upsert(rows, { onConflict: 'id', ignoreDuplicates: false });
  } catch (e) {
    if (!e?.message?.includes('schema cache')) console.warn('Sync ' + table + ':', e?.message);
  }
}

async function supabaseFirst(table, select, fallbackFn) {
  if (supabase) {
    try {
      const { data, error } = await supabase.from(table).select(select || '*');
      if (data?.length) return data;
      if (!error) return [];
    } catch (e) { /* fallback */ }
  }
  return fallbackFn ? await fallbackFn() : [];
}

/* ============================== STORES ============================== */
router.get('/stores', async (req, res) => {
  try {
    const data = await supabaseFirst('stores', 'id,name,location,phone', () => local.query('stores'));
    res.json(data);
  } catch (e) { handleError(res, e, 'stores'); }
});

router.post('/stores', async (req, res) => {
  try {
    const row = { id: req.body.id, name: req.body.name, location: req.body.location, phone: req.body.phone };
    await local.upsert('stores', [row]);
    syncToSupabase('stores', [row]);
    res.json(row);
  } catch (e) { handleError(res, e, 'stores'); }
});

/* ============================== PRODUCTS ============================== */
router.get('/products', async (req, res) => {
  try {
    const data = await supabaseFirst('products', '*', () => local.query('products'));
    res.json(data);
  } catch (e) { handleError(res, e, 'products'); }
});

router.post('/products', async (req, res) => {
  try {
    const row = {
      id: req.body.id, sku: req.body.sku, barcode: req.body.barcode, name: req.body.name,
      category: req.body.category, price: req.body.price, cost: req.body.cost,
      supplier: req.body.supplier, unit: req.body.unit
    };
    await local.upsert('products', [row]);
    syncToSupabase('products', [row]);
    res.json(row);
  } catch (e) { handleError(res, e, 'products'); }
});

/* ============================== USERS ============================== */
router.get('/users', async (req, res) => {
  try {
    const data = await supabaseFirst('users', '*', () => local.query('users'));
    res.json(data);
  } catch (e) { handleError(res, e, 'users'); }
});

router.post('/users', async (req, res) => {
  try {
    const row = { id: req.body.id, username: req.body.username, name: req.body.name, role: req.body.role, store: req.body.store };
    await local.upsert('users', [row]);
    syncToSupabase('users', [row]);
    res.json(row);
  } catch (e) { handleError(res, e, 'users'); }
});

/* ============================== INVENTORY ============================== */
router.get('/inventory', async (req, res) => {
  try {
    const data = await supabaseFirst('inventory', '*', () => {
      const db = local.loadLocal();
      return Object.entries(db.inventory || {}).flatMap(([storeId, products]) =>
        Object.entries(products).map(([productId, inv]) => ({
          store_id: storeId, product_id: productId, quantity_on_hand: inv.qty, reorder_level: inv.reorder
        }))
      );
    });
    res.json(data);
  } catch (e) { handleError(res, e, 'inventory'); }
});

/* ============================== TRANSACTIONS ============================== */
router.get('/transactions', async (req, res) => {
  try {
    const data = await supabaseFirst('transactions', '*', () => local.query('transactions'));
    res.json(data);
  } catch (e) { handleError(res, e, 'transactions'); }
});

router.post('/transactions', async (req, res) => {
  try {
    const t = req.body;
    if (supabase) {
      const { data: storeData } = await supabase.from('stores').select('id').eq('id', t.storeId).single();
      if (!storeData) {
        res.status(400).json({ error: 'Store not found in Supabase' });
        return;
      }
      const { data: tx, error } = await supabase.from('transactions').insert({
        store_id: t.storeId, cashier: t.cashier, receipt_no: t.receiptNo, total: t.total,
        payment_method: t.paymentMethod, cash: t.cash, change: t.change, qris_ref: t.qrisRef, status: t.status
      }).select().single();
      if (error) { handleError(res, error, 'transaction'); return; }
      if (tx && t.items?.length) {
        const items = t.items.map(i => ({
          transaction_id: tx.id, product_id: i.pid, product_name: i.name,
          quantity: i.qty, unit_price: i.unitPrice, line_total: i.line
        }));
        const { error: ie } = await supabase.from('transaction_items').insert(items);
        if (ie) console.warn('tx_items insert:', ie.message);
        t.items.forEach(i => {
          supabase.rpc('decrement_inventory', { p_store_id: t.storeId, p_product_id: i.pid, p_qty: i.qty }).catch(() => {});
        });
      }
    }
    await local.insert('transactions', t);
    res.json({ ok: true, receiptNo: t.receiptNo });
  } catch (e) { handleError(res, e, 'transaction'); }
});

router.post('/transactions/:id/void', async (req, res) => {
  try {
    const t = await local.queryById('transactions', req.params.id);
    if (!t) { res.status(404).json({ error: 'Transaction not found' }); return; }
    t.status = 'VOIDED';
    t.items?.forEach(i => {
      const st = local.loadLocal().inventory?.[t.storeId]?.[i.pid];
      if (st) st.qty = (st.qty || 0) + i.qty;
    });
    local.saveLocal();
    if (supabase) {
      await supabase.from('transactions').update({ status: 'VOIDED' }).eq('id', req.params.id);
      t.items?.forEach(i => {
        supabase.rpc('increment_inventory', { p_store_id: t.storeId, p_product_id: i.pid, p_qty: i.qty }).catch(() => {});
      });
    }
    res.json({ ok: true });
  } catch (e) { handleError(res, e, 'void'); }
});

/* ============================== STOCK MOVEMENTS ============================== */
router.get('/movements', async (req, res) => {
  try {
    const data = await supabaseFirst('stock_movements', '*', () => local.query('movements'));
    res.json(data);
  } catch (e) { handleError(res, e, 'movements'); }
});

router.post('/movements', async (req, res) => {
  try {
    const m = req.body;
    await local.insert('movements', m);
    syncToSupabase('stock_movements', [{
      type: m.type, bon_no: m.bonNo, from_store: m.fromStore, to_store: m.toStore,
      items: JSON.stringify(m.items || []), status: m.status, notes: m.reason,
      created_by: m.createdBy, received_by: m.receivedBy, received_at: m.receivedAt
    }]);
    res.json({ ok: true, bonNo: m.bonNo });
  } catch (e) { handleError(res, e, 'movement'); }
});

/* ============================== SEED ============================== */
router.post('/seed', async (req, res) => {
  try {
    const stores = req.body.stores || [];
    const products = req.body.products || [];
    const users = req.body.users || [];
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

    res.json({ ok: true, message: 'Data seeded successfully.' });
  } catch (e) { handleError(res, e, 'seed'); }
});

/* ============================== REPORTS ============================== */
router.get('/sales-report', async (req, res) => {
  try {
    const tx = await local.query('transactions', {});
    res.json({ count: tx.length, total: tx.reduce((a, b) => a + (b.total || 0), 0) });
  } catch (e) { handleError(res, e, 'sales-report'); }
});

module.exports = router;
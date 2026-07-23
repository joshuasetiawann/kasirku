const express = require('express');
const router = express.Router();
const supabase = require('../supabase');

function handleError(res, error, label) {
  console.error(label + ':', error?.message || error);
  res.status(500).json({ error: label + ' failed' });
}

router.get('/stores', async (req, res) => {
  try {
    const { data } = await supabase.from('stores').select('id,name,location,phone');
    res.json(data || []);
  } catch (e) { handleError(res, e, 'stores'); }
});

router.post('/stores', async (req, res) => {
  try {
    const { data, error } = await supabase.from('stores').upsert({
      id: req.body.id, name: req.body.name, location: req.body.location, phone: req.body.phone
    }).select().single();
    if (error) { handleError(res, error, 'stores'); return; }
    res.json(data);
  } catch (e) { handleError(res, e, 'stores'); }
});

router.get('/products', async (req, res) => {
  try {
    const { data } = await supabase.from('products').select('*');
    res.json(data || []);
  } catch (e) { handleError(res, e, 'products'); }
});

router.post('/products', async (req, res) => {
  try {
    const { data, error } = await supabase.from('products').upsert({
      id: req.body.id, sku: req.body.sku, barcode: req.body.barcode, name: req.body.name,
      category: req.body.category, price: req.body.price, cost: req.body.cost,
      supplier: req.body.supplier, unit: req.body.unit
    }).select().single();
    if (error) { handleError(res, error, 'products'); return; }
    res.json(data);
  } catch (e) { handleError(res, e, 'products'); }
});

router.get('/users', async (req, res) => {
  try {
    const { data } = await supabase.from('users').select('*');
    res.json(data || []);
  } catch (e) { handleError(res, e, 'users'); }
});

router.post('/users', async (req, res) => {
  try {
      const { data, error } = await supabase.from('users').upsert({
        id: req.body.id, username: req.body.username, name: req.body.name,
        password: req.body.password || 'demo', role: req.body.role, store: req.body.store
      }).select().single();
    if (error) { handleError(res, error, 'users'); return; }
    res.json(data);
  } catch (e) { handleError(res, e, 'users'); }
});

router.get('/inventory', async (req, res) => {
  try {
    const { data } = await supabase.from('inventory').select('*');
    res.json(data || []);
  } catch (e) { handleError(res, e, 'inventory'); }
});

router.get('/transactions', async (req, res) => {
  try {
    const { data } = await supabase.from('transactions').select('*, transaction_items(*)');
    res.json(data || []);
  } catch (e) { handleError(res, e, 'transactions'); }
});

router.post('/transactions', async (req, res) => {
  try {
    const t = req.body;
    const { data: tx, error } = await supabase.from('transactions').insert({
      store_id: t.store_id, cashier: t.cashier, receipt_no: t.receipt_no, total: t.total,
      payment_method: t.payment_method, cash: t.cash, change: t.change, qris_ref: t.qris_ref, status: 'PAID'
    }).select().single();
    if (error) { handleError(res, error, 'transaction'); return; }
    if (t.items?.length) {
      const items = t.items.map(i => ({
        transaction_id: tx.id, product_id: i.pid, product_name: i.name,
        quantity: i.qty, unit_price: i.unitPrice, line_total: i.line
      }));
      await supabase.from('transaction_items').insert(items);
      for (const i of t.items) {
        await supabase.rpc('decrement_inventory', { p_store_id: t.store_id, p_product_id: i.pid, p_qty: i.qty });
      }
    }
    res.json({ ok: true, receiptNo: tx.receipt_no });
  } catch (e) { handleError(res, e, 'transaction'); }
});

router.post('/transactions/:id/void', async (req, res) => {
  try {
    const { data: t } = await supabase.from('transactions').select('id,store_id,transaction_items(*)').eq('id', req.params.id).single();
    if (!t) { res.status(404).json({ error: 'Not found' }); return; }
    await supabase.from('transactions').update({ status: 'VOIDED' }).eq('id', t.id);
    for (const it of t.transaction_items || []) {
      await supabase.rpc('increment_inventory', { p_store_id: t.store_id, p_product_id: it.product_id, p_qty: it.quantity });
    }
    res.json({ ok: true });
  } catch (e) { handleError(res, e, 'void'); }
});

router.get('/movements', async (req, res) => {
  try {
    const { data } = await supabase.from('stock_movements').select('*');
    res.json(data || []);
  } catch (e) { handleError(res, e, 'movements'); }
});

router.post('/movements', async (req, res) => {
  try {
    const m = req.body;
    const { error } = await supabase.from('stock_movements').insert({
      type: m.type, bon_no: m.bon_no, from_store: m.from_store, to_store: m.to_store,
      items: m.items, status: m.status, notes: m.notes, created_by: m.created_by
    });
    if (error) { handleError(res, error, 'movement'); return; }
    res.json({ ok: true });
  } catch (e) { handleError(res, e, 'movement'); }
});

router.post('/seed', async (req, res) => {
  try {
    const { stores, products, users } = req.body;
    if (stores?.length) await supabase.from('stores').upsert(stores, { onConflict: 'id' });
    if (products?.length) await supabase.from('products').upsert(products, { onConflict: 'id' });
    if (users?.length) await supabase.from('users').upsert(users, { onConflict: 'id' });
    if (stores?.length && products?.length) {
      for (const store of stores) {
        for (const prod of products) {
          const qty = prod.price >= 500000 ? 5 + Math.floor(Math.random() * 20) : 10 + Math.floor(Math.random() * 50);
          const reorder = prod.price >= 500000 ? 5 : 10;
          await supabase.from('inventory').upsert(
            { store_id: store.id, product_id: prod.id, quantity_on_hand: qty, reorder_level: reorder },
            { onConflict: 'store_id,product_id' }
          );
        }
      }
    }
    res.json({ ok: true, message: 'Data seeded.' });
  } catch (e) { handleError(res, e, 'seed'); }
});

router.get('/sales-report', async (req, res) => {
  try {
    const { data } = await supabase.from('transactions').select('total');
    res.json({ count: data?.length || 0, total: (data||[]).reduce((a,b) => a + Number(b.total||0), 0) });
  } catch (e) { handleError(res, e, 'sales-report'); }
});

module.exports = router;
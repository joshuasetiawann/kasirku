const API = (() => {
  const BASE = '';

  async function get(path){
    const r = await fetch(BASE + path);
    if(!r.ok) throw new Error(await r.text());
    return r.json();
  }

  async function post(path, body){
    const r = await fetch(BASE + path, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
    });
    if(!r.ok) throw new Error(await r.text());
    return r.json();
  }

  function invToDB(rows){
    const m = {};
    for (const r of rows) {
      const sid = r.store_id;
      if (!m[sid]) m[sid] = {};
      m[sid][r.product_id] = { qty: r.quantity_on_hand, reorder: r.reorder_level };
    }
    return m;
  }

  function txnToDB(t){
    return {
      id: t.id, receiptNo: t.receipt_no, storeId: t.store_id, cashier: t.cashier,
      date: new Date(t.created_at), total: Number(t.total),
      paymentMethod: t.payment_method, cash: t.cash ? Number(t.cash) : null,
      change: Number(t.change||0), qrisRef: t.qris_ref, status: t.status,
      items: (t.items || []).map(it => ({
        pid: it.product_id, name: it.product_name, qty: it.quantity,
        unitPrice: Number(it.unit_price), line: Number(it.line_total || it.quantity * it.unit_price)
      }))
    };
  }

  async function loadAll(){
    const [stores, products, users, inv, txns] = await Promise.all([
      get('/api/stores').catch(()=>[]),
      get('/api/products').catch(()=>[]),
      get('/api/users').catch(()=>[]),
      get('/api/inventory').catch(()=>[]),
      get('/api/transactions').catch(()=>[]),
    ]);
    DB.stores = stores.length ? stores : DEFAULT_STORES;
    DB.products = products.length ? products : DEFAULT_PRODUCTS;
    DB.users = users.length ? users : DEFAULT_USERS;
    DB.inventory = invToDB(inv);
    DB.transactions = txns.map(txnToDB);
    const maxTxn = DB.transactions.reduce((m, t) => Math.max(m, parseInt(t.id?.slice(1))||0), 0);
    DB.seq.txn = Math.max(DB.seq.txn, maxTxn + 1);
    saveToLocal();
  }

  async function postTransaction(txn){
    try {
      await post('/api/transactions', {
        store_id: txn.storeId, cashier: txn.cashier, total: txn.total,
        payment_method: txn.paymentMethod, cash: txn.cash || 0,
        change: txn.change || 0, qris_ref: txn.qrisRef || null,
        items: txn.items.map(it => ({ pid: it.pid, name: it.name, qty: it.qty, unitPrice: it.unitPrice, line: it.line }))
      });
    } catch(e){ console.warn('postTransaction:', e.message); }
  }

  async function postMovement(m){
    try {
      await post('/api/movements', {
        type: m.type, from_store: m.fromStore || null, to_store: m.toStore,
        items: m.items, status: m.status, created_by: m.createdBy, notes: m.reason
      });
    } catch(e){ console.warn('postMovement:', e.message); }
  }

  return { get, post, loadAll, postTransaction, postMovement };
})();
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
      items: (t.transaction_items || []).map(it => ({
        pid: it.product_id, name: it.product_name, qty: it.quantity,
        unitPrice: Number(it.unit_price), line: Number(it.line_total || it.quantity * it.unit_price)
      }))
    };
  }

  async function loadAll(){
    const [stores, products, users, inv, txns] = await Promise.all([
      get('/api/stores'), get('/api/products'), get('/api/users'),
      get('/api/inventory'), get('/api/transactions'),
    ]);
    DB.stores = stores || [];
    DB.products = products || [];
    DB.users = users || [];
    DB.inventory = invToDB(inv || []);
    DB.transactions = (txns || []).map(txnToDB);
    const maxTxn = DB.transactions.reduce((m, t) => Math.max(m, parseInt(t.id)||0), 0);
    DB.seq.txn = Math.max(DB.seq.txn, maxTxn + 1);
  }

  async function postTransaction(txn){
    await post('/api/transactions', {
      receipt_no: txn.receiptNo, store_id: txn.storeId, cashier: txn.cashier, total: txn.total,
      payment_method: txn.paymentMethod, cash: txn.cash || 0, change: txn.change || 0, qris_ref: txn.qrisRef || null,
      items: txn.items.map(it => ({ pid: it.pid, name: it.name, qty: it.qty, unitPrice: it.unitPrice, line: it.line }))
    });
  }

  async function postMovement(m){
    await post('/api/movements', {
      type: m.type, bon_no: m.bonNo, from_store: m.fromStore, to_store: m.toStore,
      items: m.items, status: m.status, notes: m.reason, created_by: m.createdBy
    });
  }

  return { get, post, loadAll, postTransaction, postMovement };
})();
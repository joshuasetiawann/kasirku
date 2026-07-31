function iconSVG(name, cls){
  const svgs = {
    grid:`<svg class="${cls||'w-5 h-5'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    cart:`<svg class="${cls||'w-5 h-5'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.4 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L22 7H6"/></svg>`,
    box:`<svg class="${cls||'w-5 h-5'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>`,
    chart:`<svg class="${cls||'w-5 h-5'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6"/><rect x="12" y="7" width="3" height="10"/><rect x="17" y="13" width="3" height="4"/></svg>`,
    list:`<svg class="${cls||'w-5 h-5'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
    users:`<svg class="${cls||'w-5 h-5'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.5a3 3 0 0 1 0 5.5M21 20a6 6 0 0 0-4-5.6"/></svg>`,
    logout:`<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>`,
    menu:`<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>`,
    search:`<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
    scan:`<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M4 12h16"/></svg>`,
  };
  return svgs[name]||'';
}

function toast(msg, type='info'){
  const colors = { info:'bg-slate-800', success:'bg-emerald-600', error:'bg-rose-600', warn:'bg-amber-500' };
  const el = document.createElement('div');
  el.className = `${colors[type]||colors.info} text-white px-4 py-3 rounded-xl shadow-[0_4px_16px_rgba(15,23,42,.15)] flex items-start gap-2 toast-enter text-sm`;
  el.innerHTML = `<span class="flex-1">${esc(msg)}</span>`;
  document.getElementById('toasts').appendChild(el);
  setTimeout(()=>{ el.className = el.className.replace('toast-enter','toast-exit'); setTimeout(()=>el.remove(),300); }, 3500);
}

function openModal(html, maxw){
  document.getElementById('modal-card').className = `relative bg-white rounded-2xl shadow-2xl w-full max-h-[92vh] overflow-y-auto fade-in ${maxw||'max-w-lg'}`;
  document.getElementById('modal-card').innerHTML = html;
  document.getElementById('modal').classList.remove('hidden');
}
function closeModal(){ document.getElementById('modal').classList.add('hidden'); }

function printHTML(html){
  document.getElementById('print-root').innerHTML = html;
  setTimeout(()=>{ window.print(); }, 80);
}

function kpi(label, value, sub, color){
  const c = {brand:'from-emerald-500 to-teal-600', sky:'from-sky-500 to-blue-600', amber:'from-amber-500 to-orange-600', rose:'from-rose-500 to-pink-600'}[color]||'from-emerald-500 to-teal-600';
  return `<div class="bg-white rounded-xl shadow-[0_1px_3px_rgba(15,23,42,.06),0_1px_2px_rgba(15,23,42,.06)] border border-slate-200/60 p-4 card-hover"><div class="flex items-start justify-between"><div><div class="text-xs font-medium text-slate-500 uppercase tracking-wide">${esc(label)}</div><div class="text-2xl font-extrabold text-slate-800 mt-1 count-up font-mono tracking-tight">${esc(value)}</div>${sub?`<div class="text-xs text-slate-500 mt-1">${esc(sub)}</div>`:''}</div><div class="w-10 h-10 rounded-xl bg-gradient-to-br ${c} text-white flex items-center justify-center opacity-70"></div></div></div>`;
}

function card(title, right, body, cls){
  return `<div class="bg-white rounded-xl shadow-[0_1px_3px_rgba(15,23,42,.06),0_1px_2px_rgba(15,23,42,.06)] border border-slate-100 ${cls||''} fade-in"><div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between"><h3 class="font-semibold text-slate-800">${esc(title)}</h3>${right||''}</div><div class="p-4">${body}</div></div>`;
}

function statusBadge(s){
  const map = {
    OK:['bg-emerald-100 text-emerald-700','Available'], LOW:['bg-amber-100 text-amber-700','Low Stock'], OUT:['bg-rose-100 text-rose-700','Out of Stock'],
    PAID:['bg-emerald-100 text-emerald-700','Paid'], VOIDED:['bg-slate-200 text-slate-600','Voided'],
    'in-transit':['bg-sky-100 text-sky-700','In Transit'], received:['bg-emerald-100 text-emerald-700','Received']
  };
  const m=map[s]||['bg-slate-100 text-slate-600',s];
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[0.6875rem] font-bold uppercase tracking-wide ${m[0]}">${esc(m[1])}</span>`;
}

let chartInstances = [];
function clearCharts(){ chartInstances.forEach(c=>{ try{c.destroy()}catch(e){} }); chartInstances=[]; }

function chartOpts(tickFmt){ return {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{ticks:{callback:v=>tickFmt?tickFmt(v):v},grid:{color:'#f1f5f9'}},x:{grid:{display:false}}}}; }

function lineBuilderHTML(prefix){
  return `<div class="bg-slate-50 rounded-xl p-3 space-y-2">
    <div class="grid grid-cols-2 sm:grid-cols-12 gap-2">
      <select id="${prefix}-prod" class="sm:col-span-5 border rounded-lg px-2 py-2 text-sm">${DB.products.map(p=>`<option value="${p.id}">${esc(p.name)} (${esc(p.sku)})</option>`).join('')}</select>
      <input id="${prefix}-qty" type="number" min="1" value="1" class="sm:col-span-2 border rounded-lg px-2 py-2 text-sm" placeholder="Qty"/>
      <input id="${prefix}-batch" class="sm:col-span-2 border rounded-lg px-2 py-2 text-sm" placeholder="Batch"/>
      <input id="${prefix}-exp" type="date" class="sm:col-span-2 border rounded-lg px-2 py-2 text-sm"/>
      <button id="${prefix}-add" class="sm:col-span-1 col-span-2 bg-brand-600 text-white rounded-lg text-sm font-bold py-2">+ Add</button>
    </div>
    <div id="${prefix}-lines" class="space-y-1"></div>
  </div>`;
}

function renderLines(prefix, lines, withStore){
  const el=document.getElementById(prefix+'-lines'); if(!el) return;
  el.innerHTML = lines.length? lines.map((l,i)=>{ const p=prodById(l.pid);
    return `<div class="flex items-center justify-between bg-white border rounded-lg px-3 py-2 text-sm">
      <div class="min-w-0"><span class="font-medium">${esc(p.name)}</span> <span class="text-slate-400">× ${l.qty}</span>${l.batch?` <span class="text-xs text-slate-500">· batch ${esc(l.batch)}</span>`:''}${l.expiry?` <span class="text-xs text-slate-500">· exp ${esc(l.expiry)}</span>`:''}${withStore&&l.store?` <span class="text-xs text-sky-600">→ ${esc(shortStore(l.store))}</span>`:''}</div>
      <button data-${prefix}-rm="${i}" class="text-rose-500 hover:bg-rose-50 w-7 h-7 rounded-md">x</button></div>`; }).join('') : '<p class="text-xs text-slate-400 px-1">No items yet.</p>';
  el.querySelectorAll(`[data-${prefix}-rm]`).forEach(b=>b.addEventListener('click',()=>{ lines.splice(+b.getAttribute(`data-${prefix}-rm`),1); renderLines(prefix,lines,withStore); }));
}

function repControls(prefix, withStore){
  const storeSel = withStore
    ? `<select id="${prefix}-store" class="border rounded-lg px-3 py-2 text-sm"><option value="ALL">All Stores</option>${DB.stores.map(s=>`<option value="${s.id}" ${state.store===s.id?'selected':''}>${esc(shortStore(s.id))}</option>`).join('')}</select>`
    : (canAllStores()?`<select id="${prefix}-store" class="border rounded-lg px-3 py-2 text-sm"><option value="ALL">All Stores</option>${DB.stores.map(s=>`<option value="${s.id}" ${state.invStore===s.id?'selected':''}>${esc(shortStore(s.id))}</option>`).join('')}</select>`:`<span class="text-sm font-medium text-slate-600">${esc(shortStore(state.store))}</span>`);
  return `<div class="flex flex-wrap items-center gap-2">
    <input id="${prefix}-date" type="date" value="${dstr()}" class="border rounded-lg px-3 py-2 text-sm"/>
    ${storeSel}
    <div class="ml-auto flex gap-2">
      <button id="${prefix}-xlsx" class="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-3 py-2 text-sm font-semibold">Excel</button>
      <button id="${prefix}-print" class="bg-slate-800 hover:bg-slate-900 text-white rounded-lg px-3 py-2 text-sm font-semibold">Print/PDF</button>
    </div>
  </div>`;
}

function salesData(date, storeVal){
  const stores = storeVal==='ALL'? DB.stores.map(s=>s.id) : [storeVal];
  const tx = DB.transactions.filter(t=>dstr(t.date)===date && stores.includes(t.storeId) && t.status!=='VOIDED');
  const total=tx.reduce((a,b)=>a+b.total,0);
  const byMethod={ CASH:tx.filter(t=>t.paymentMethod==='CASH').reduce((a,b)=>a+b.total,0), QRIS:tx.filter(t=>t.paymentMethod==='QRIS').reduce((a,b)=>a+b.total,0) };
  const hourly=new Array(14).fill(0); tx.forEach(t=>{ const h=t.date.getHours(); if(h>=8&&h<=21) hourly[h-8]+=t.total; });
  const prodMap={}; tx.forEach(t=>t.items.forEach(it=>{ if(!prodMap[it.pid]) prodMap[it.pid]={pid:it.pid,name:it.name,qty:0,rev:0}; prodMap[it.pid].qty+=it.qty; prodMap[it.pid].rev+=it.line; }));
  const top=Object.values(prodMap).sort((a,b)=>b.qty-a.qty);
  const catMap={}; tx.forEach(t=>t.items.forEach(it=>{ const c=prodById(it.pid).category; catMap[c]=(catMap[c]||0)+it.line; }));
  return { tx, total, byMethod, hourly, top, catMap, count:tx.length, avg:tx.length?total/tx.length:0, stores };
}

function showBon(m){
  openModal(`
    <div class="p-6">
      <div class="flex items-center justify-between"><h3 class="text-lg font-bold text-slate-800">Warehouse Note</h3><button onclick="closeModal()" class="text-slate-400 hover:text-slate-700 text-xl transition-colors">x</button></div>
      <div class="mt-3 bg-gradient-to-br from-slate-50 to-amber-50 rounded-2xl p-3 flex justify-center overflow-auto max-h-[60vh] border border-slate-200"><div class="bon-paper shadow-lg rounded-sm text-left">${bonInnerHTML(m)}</div></div>
      <div class="grid grid-cols-2 gap-2 mt-5">
        <button id="b-print" class="bg-slate-800 hover:bg-slate-900 text-white rounded-xl py-2.5 font-semibold btn-press transition-all text-sm sm:text-base">Print Note</button>
        <button onclick="closeModal()" class="bg-slate-100 hover:bg-slate-200 rounded-xl py-2.5 font-semibold transition-all text-sm sm:text-base">Close</button>
      </div>
    </div>`, 'max-w-3xl');
  document.getElementById('b-print').addEventListener('click',()=>printHTML(`<div class="bon-paper">${bonInnerHTML(m)}</div>`));
}

function bonInnerHTML(m){
  const title = m.type==='RECEIPT'?'GOODS RECEIPT NOTE':m.type==='TRANSFER'?'INTER-STORE TRANSFER NOTE':'STOCK ADJUSTMENT NOTE';
  const from = m.type==='RECEIPT'? ('Supplier: '+esc(m.fromLabel)) : ('From Store: '+esc(shortStore(m.fromStore)));
  const rows = m.items.map(l=>{ const p=prodById(l.pid); return `<tr class="border-b"><td class="py-1.5 px-2 font-mono text-xs whitespace-nowrap">${esc(p.barcode)}</td><td class="px-2 whitespace-nowrap">${esc(p.name)}</td><td class="px-2 text-xs whitespace-nowrap">${esc(l.batch||'-')}</td><td class="px-2 text-xs whitespace-nowrap">${esc(l.expiry||'-')}</td><td class="px-2 text-right font-semibold whitespace-nowrap">${l.qty}</td><td class="px-2 whitespace-nowrap">${esc(p.unit)}</td></tr>`; }).join('');
  return `
    <div class="flex items-center justify-between border-b-2 border-slate-800 pb-3">
      <div class="flex items-center gap-3"><div class="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-extrabold text-sm">K</div><div><div class="font-extrabold text-lg">Kasirku</div><div class="text-xs text-slate-500">Warehouse Document</div></div></div>
      <div class="text-right"><div class="font-bold text-lg">${title}</div><div class="font-mono text-sm">${esc(m.bonNo)}</div></div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 text-sm">
      <div><div class="text-slate-500">Date</div><div class="font-semibold">${dtstr(m.date)}</div></div>
      <div><div class="text-slate-500">Status</div><div>${statusBadge(m.status)}</div></div>
      <div><div class="text-slate-500">${m.type==='ADJUSTMENT'?'Store':'Destination'}</div><div class="font-semibold">${esc(shortStore(m.toStore))}</div></div>
      <div><div class="text-slate-500">${m.type==='ADJUSTMENT'?'Created by':'Origin'}</div><div class="font-semibold">${m.type==='ADJUSTMENT'?esc(m.createdBy):from}</div></div>
    </div>
    <div class="overflow-x-auto mt-4"><table class="w-full text-sm border"><thead class="bg-slate-100 text-xs uppercase text-slate-600"><tr><th class="py-1.5 px-2 text-left whitespace-nowrap">Barcode</th><th class="px-2 text-left whitespace-nowrap">Product</th><th class="px-2 text-left whitespace-nowrap">Batch</th><th class="px-2 text-left whitespace-nowrap">Exp</th><th class="px-2 text-right whitespace-nowrap">Qty</th><th class="px-2 text-left whitespace-nowrap">Unit</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${m.reason?`<div class="mt-3 text-sm"><b>Reason/Notes:</b> ${esc(m.reason)}</div>`:''}
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-8 text-sm">
      <div class="text-center"><div class="border-t border-slate-400 pt-1">Received by${m.receivedBy?'<br/><b>'+esc(m.receivedBy)+'</b>':''}</div></div>
      <div class="text-center"><div class="border-t border-slate-400 pt-1">Sent by<br/><b>${esc(m.createdBy)}</b></div></div>
      <div class="text-center"><div class="border-t border-slate-400 pt-1">Approved by</div></div>
    </div>`;
}

function showReceipt(t){
  openModal(`
    <div class="p-6">
      <div class="flex items-center justify-between"><h3 class="text-lg font-bold text-slate-800">Transaction Receipt</h3><button onclick="closeModal()" class="text-slate-400 hover:text-slate-700 text-xl transition-colors">x</button></div>
      <div class="mt-3 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-3 flex justify-center overflow-auto max-h-[55vh] border border-slate-200">
        <div class="receipt-paper shadow-lg rounded-sm"><pre>${esc(buildReceiptText(t))}</pre></div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-5">
        <button id="r-print" class="bg-slate-800 hover:bg-slate-900 text-white rounded-xl py-2.5 font-semibold btn-press transition-all text-sm">Print (Thermal)</button>
        <button id="r-new" class="bg-brand-600 hover:bg-brand-700 text-white rounded-xl py-2.5 font-semibold btn-press transition-all text-sm">+ New Transaction</button>
      </div>
    </div>`);
  document.getElementById('r-print').addEventListener('click',()=>printHTML(`<div class="receipt-paper"><pre>${esc(buildReceiptText(t))}</pre></div>`));
  document.getElementById('r-new').addEventListener('click',()=>{ closeModal(); const s=document.getElementById('scan-input'); if(s) s.focus(); });
}

function buildReceiptText(t){
  const s=storeById(t.storeId); const W=32;
  const line=(l,r)=> padR(l,W-(String(r).length)) + r;
  let L=[];
  if(t.status==='VOIDED'){ L.push(padR('*** VOID ***',W)); }
  L.push(padR('Kasirku',W));
  L.push(padR(s.name,W));
  L.push(padR(s.location,W));
  L.push(padR('Tel: '+s.phone,W));
  L.push('='.repeat(W));
  L.push(line('No.', t.receiptNo));
  L.push(line('Date', dtstr(t.date)));
  L.push(line('Cashier', t.cashier));
  L.push('-'.repeat(W));
  t.items.forEach(it=>{
    L.push(it.name);
    L.push(line('  '+it.qty+' x '+idr(it.unitPrice), idr(it.line)));
  });
  L.push('-'.repeat(W));
  L.push(line('TOTAL', idr(t.total)));
  if(t.paymentMethod==='CASH'){
    L.push(line('CASH', idr(t.cash)));
    L.push(line('CHANGE', idr(t.change)));
  } else {
    L.push(line('QRIS', idr(t.total)));
    L.push(line('REF', t.qrisRef));
  }
  L.push('='.repeat(W));
  L.push(padR('Thank you! Please come again',W));
  L.push(padR('Purchased items cannot be exchanged',W));
  return L.join('\n');
}

function openInvoice(t){
  let buyer='General Customer', ppn=false;
  const render=()=>{
    const sub=t.total; const tax=ppn?Math.round(sub*0.11):0; const grand=sub+tax;
    const invNo=newInvNoPreview();
    const rows=t.items.map((it,i)=>`<tr class="border-b"><td class="px-2 py-1.5 whitespace-nowrap">${i+1}</td><td class="px-2 py-1.5 whitespace-nowrap">${esc(it.name)}</td><td class="px-2 py-1.5 text-right whitespace-nowrap">${it.qty}</td><td class="px-2 py-1.5 text-right whitespace-nowrap">${idr(it.unitPrice)}</td><td class="px-2 py-1.5 text-right whitespace-nowrap">${idr(it.line)}</td></tr>`).join('');
    document.getElementById('inv-preview').innerHTML=`
      <div class="flex items-center justify-between border-b-2 border-slate-800 pb-3">
        <div class="flex items-center gap-3"><div class="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-extrabold text-sm">K</div><div><div class="font-extrabold text-lg">Kasirku</div><div class="text-xs text-slate-500">${esc(storeById(t.storeId).location)}</div></div></div>
        <div class="text-right"><div class="font-bold text-lg text-brand-700">INVOICE</div><div class="font-mono text-sm">${invNo}</div><div class="text-xs text-slate-500">${dstr(t.date)}</div></div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 text-sm">
        <div><div class="text-slate-500 text-xs">Buyer</div><div class="font-semibold break-words">${esc(buyer)}</div></div>
        <div class="sm:text-right"><div class="text-slate-500 text-xs">Reference Receipt No</div><div class="font-mono">${esc(t.receiptNo)}</div></div>
      </div>
      <div class="overflow-x-auto mt-4"><table class="w-full text-sm border"><thead class="bg-slate-100 text-xs uppercase text-slate-600"><tr><th class="px-2 py-1.5 text-left whitespace-nowrap">#</th><th class="px-2 py-1.5 text-left whitespace-nowrap">Description</th><th class="px-2 py-1.5 text-right whitespace-nowrap">Qty</th><th class="px-2 py-1.5 text-right whitespace-nowrap">Price</th><th class="px-2 py-1.5 text-right whitespace-nowrap">Total</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="flex justify-end mt-3"><div class="w-full sm:w-64 text-sm">
        <div class="flex justify-between py-1"><span>Subtotal</span><span>${idr(sub)}</span></div>
        <div class="flex justify-between py-1"><span>VAT (11%)</span><span>${ppn?idr(tax):'-'}</span></div>
        <div class="flex justify-between py-1 border-t-2 font-bold text-base"><span>GRAND TOTAL</span><span>${idr(grand)}</span></div>
      </div></div>
      <div class="mt-6 text-xs text-slate-500">Payment: ${t.paymentMethod}${t.qrisRef?' · Ref '+t.qrisRef:''} · Thank you for your trust.</div>`;
  };
  function newInvNoPreview(){ return fmtInvNo(); }
  openModal(`
    <div class="p-6">
      <div class="flex items-center justify-between"><h3 class="text-lg font-bold text-slate-800">Invoice (PDF/Print)</h3><button onclick="closeModal()" class="text-slate-400 hover:text-slate-700 text-xl transition-colors">x</button></div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
        <div><label class="text-xs font-semibold text-slate-600 uppercase tracking-wide">Buyer Name</label><input id="inv-buyer" value="${esc(buyer)}" class="mt-1.5 w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-brand-400 transition-all bg-slate-50 focus:bg-white"/></div>
        <div class="flex items-end"><label class="flex items-center gap-2 text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 cursor-pointer hover:bg-slate-100 transition-all w-full sm:w-auto"><input id="inv-ppn" type="checkbox" class="accent-brand-600"/> Add 11% VAT</label></div>
      </div>
      <div class="mt-3 bg-gradient-to-br from-slate-50 to-brand-50 rounded-2xl p-3 flex justify-center overflow-auto max-h-[55vh] border border-slate-200"><div id="inv-preview" class="inv-paper shadow-lg rounded-sm text-left"></div></div>
      <div class="grid grid-cols-2 gap-2 mt-5">
        <button id="inv-print" class="bg-slate-800 hover:bg-slate-900 text-white rounded-xl py-2.5 font-semibold btn-press transition-all text-sm">Print / Save PDF</button>
        <button onclick="closeModal()" class="bg-slate-100 hover:bg-slate-200 rounded-xl py-2.5 font-semibold transition-all text-sm">Close</button>
      </div>
    </div>`, 'max-w-3xl');
  render();
  document.getElementById('inv-buyer').addEventListener('input',e=>{ buyer=e.target.value; render(); });
  document.getElementById('inv-ppn').addEventListener('change',e=>{ ppn=e.target.checked; render(); });
  document.getElementById('inv-print').addEventListener('click',()=>printHTML(`<div class="inv-paper">${document.getElementById('inv-preview').innerHTML}</div>`));
}
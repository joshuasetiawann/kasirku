function inventoryView(){
  const tabs=[['stok','Stock'],['masuk','Stock In'],['transfer','Transfer'],['penyesuaian','Adjustment'],['mutasi','Movement History'],['batch','Batch/Exp']];
  const tabBtns = tabs.map(([id,lbl])=>`<button data-itab="${id}" class="px-4 py-2 text-sm font-semibold border-b-2 ${state.invTab===id?'border-brand-600 text-brand-700':'border-transparent text-slate-500 hover:text-slate-700'}">${lbl}</button>`).join('');
  const storeSel = canAllStores() ? `<select id="inv-store" class="border rounded-lg px-3 py-1.5 text-sm font-medium"><option value="">-- Active Store --</option>${DB.stores.map(s=>`<option value="${s.id}" ${state.invStore===s.id?'selected':''}>${esc(shortStore(s.id))}</option>`).join('')}</select>` : `<span class="text-sm font-medium text-slate-600">${esc(shortStore(state.store))}</span>`;
  let body='';
  if(state.invTab==='stok') body=invStok();
  else if(state.invTab==='masuk') body=invMasuk();
  else if(state.invTab==='transfer') body=invTransfer();
  else if(state.invTab==='penyesuaian') body=invAdjust();
  else if(state.invTab==='batch') body=invBatch();
  else body=invMutasi();
  return `<div class="space-y-4">
    <div class="bg-white rounded-xl shadow-card border border-slate-100 px-3 flex items-center gap-3 overflow-x-auto">
      <div class="flex">${tabBtns}</div>
      <div class="ml-auto py-2">${storeSel}</div>
    </div>
    <div id="inv-body">${body}</div>
  </div>`;
}

function bindInventory(){
  document.querySelectorAll('[data-itab]').forEach(b=>b.addEventListener('click',()=>{ state.invTab=b.dataset.itab; renderPage(); }));
  const is=document.getElementById('inv-store'); if(is) is.addEventListener('change',e=>{ if(e.target.value){ state.invStore=e.target.value; renderPage(); }});
  if(state.invTab==='stok') bindInvStok();
  else if(state.invTab==='masuk') bindInvMasuk();
  else if(state.invTab==='transfer') bindInvTransfer();
  else if(state.invTab==='penyesuaian') bindInvAdjust();
  else if(state.invTab==='batch') bindInvBatch();
  else bindInvMutasi();
}

function invStok(){
  const sid=workingStore();
  const rows=DB.products.map(p=>{ const st=getStock(p.id,sid); const stt=stockStatus(st.qty,st.reorder);
    return `<tr class="border-b hover:bg-slate-50"><td class="py-2.5 px-3"><div class="flex items-center gap-2"><span class="text-lg">${CAT_ICON[p.category]}</span><div><div class="font-medium text-slate-800">${esc(p.name)}</div><div class="text-xs text-slate-400 font-mono">${esc(p.sku)} · ${esc(p.barcode)}</div></div></div></td>
    <td class="px-3 text-slate-600">${esc(p.category)}</td>
    <td class="px-3 text-right font-semibold font-mono">${st.qty}</td>
    <td class="px-3 text-right text-slate-500 font-mono">${st.reorder}</td>
    <td class="px-3 text-center">${statusBadge(stt)}</td>
    <td class="px-3 text-right font-mono">${idr(st.qty*p.price)}</td></tr>`; }).join('');
  const totalRetail = DB.products.reduce((a,p)=>a+getStock(p.id,sid).qty*p.price,0);
  const totalCost = DB.products.reduce((a,p)=>a+getStock(p.id,sid).qty*p.cost,0);
  const low = DB.products.filter(p=>{ const st=getStock(p.id,sid); return st.qty<=st.reorder; }).length;
  return `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
    ${kpi('Total SKU', String(DB.products.length), 'products registered','brand')}
    ${kpi('Retail Value', idr(totalRetail), 'retail price','sky')}
    ${kpi('Cost Value', idr(totalCost), 'cost price','amber')}
    ${kpi('Alerts', String(low), 'items need restock','rose')}
  </div>
  ${card('Stock by Product – '+shortStore(sid), `<input id="stok-search" class="border rounded-lg px-3 py-1.5 text-sm outline-none" placeholder="Search..."/>`, `
    <div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-500 border-b"><th class="py-2 px-3">Product</th><th class="px-3">Category</th><th class="px-3 text-right">Qty</th><th class="px-3 text-right">Reorder</th><th class="px-3 text-center">Status</th><th class="px-3 text-right">Value</th></tr></thead>
    <tbody id="stok-rows">${rows}</tbody></table></div>`)} `;
}

function bindInvStok(){
  const s=document.getElementById('stok-search'); if(s) s.addEventListener('input',e=>{
    const q=e.target.value.toLowerCase(); const sid=workingStore();
    const rows=DB.products.filter(p=>p.name.toLowerCase().includes(q)||p.sku.toLowerCase().includes(q)||p.barcode.includes(q)).map(p=>{ const st=getStock(p.id,sid); const stt=stockStatus(st.qty,st.reorder);
      return `<tr class="border-b hover:bg-slate-50"><td class="py-2.5 px-3"><div class="flex items-center gap-2"><span class="text-lg">${CAT_ICON[p.category]}</span><div><div class="font-medium text-slate-800">${esc(p.name)}</div><div class="text-xs text-slate-400 font-mono">${esc(p.sku)} · ${esc(p.barcode)}</div></div></div></td><td class="px-3 text-slate-600">${esc(p.category)}</td><td class="px-3 text-right font-semibold font-mono">${st.qty}</td><td class="px-3 text-right text-slate-500 font-mono">${st.reorder}</td><td class="px-3 text-center">${statusBadge(stt)}</td><td class="px-3 text-right font-mono">${idr(st.qty*p.price)}</td></tr>`; }).join('');
    document.getElementById('stok-rows').innerHTML=rows;
  });
}

function invMasuk(){
  return card('Stock In', '<span class="text-xs text-slate-500">Store: '+esc(shortStore(workingStore()))+'</span>', `
    <div class="grid sm:grid-cols-2 gap-3 mb-3">
      <div><label class="text-xs font-semibold text-slate-600">Supplier / Source</label><input id="in-sup" value="Atomy HQ Korea" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm"/></div>
      <div><label class="text-xs font-semibold text-slate-600">PO No. / Reference</label><input id="in-po" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm" placeholder="optional"/></div>
    </div>
    <div class="grid sm:grid-cols-2 gap-3 mb-3">
      <div><label class="text-xs font-semibold text-slate-600">Notes</label><input id="in-note" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm" placeholder="optional"/></div>
    </div>
    ${lineBuilderHTML('in')}
    <button id="in-process" class="mt-3 w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl py-3">Process & Print Goods Receipt</button>
  `);
}

function bindInvMasuk(){
  const lines=[]; renderLines('in',lines,false);
  document.getElementById('in-add').addEventListener('click',()=>{
    const pid=document.getElementById('in-prod').value; const qty=+document.getElementById('in-qty').value||0;
    if(qty<=0){ toast('Qty must be > 0','warn'); return; }
    lines.push({ pid, qty, batch:document.getElementById('in-batch').value, expiry:document.getElementById('in-exp').value });
    document.getElementById('in-qty').value=1; document.getElementById('in-batch').value=''; document.getElementById('in-exp').value='';
    renderLines('in',lines,false);
  });
  document.getElementById('in-process').addEventListener('click',()=>{
    if(!lines.length){ toast('Add at least 1 item','warn'); return; }
    const sid=workingStore();
    lines.forEach(l=>incStock(l.pid,sid,l.qty));
    const m={ id:'M'+(DB.movements.length+1), bonNo:fmtBonNo(), type:'RECEIPT', date:new Date(),
      fromLabel:document.getElementById('in-sup').value||'Supplier', toStore:sid, items:lines.map(l=>({...l})),
      status:'received', createdBy:state.user.name, reason:document.getElementById('in-note').value||('PO: '+document.getElementById('in-po').value) };
    DB.movements.push(m);
    toast('Note '+m.bonNo+' created, stock updated','success');
    audit('STOCK_IN', m.bonNo+' '+lines.length+' items to '+sid);
    API.postMovement(m);
    showBon(m);
  });
}

function invTransfer(){
  const sid=workingStore();
  const incoming = DB.movements.filter(m=>m.type==='TRANSFER' && m.toStore===sid && m.status==='in-transit');
  return `<div class="grid lg:grid-cols-2 gap-5">
    ${card('Create Inter-Store Transfer','',`
      <div class="grid grid-cols-2 gap-3 mb-3">
        <div><label class="text-xs font-semibold text-slate-600">From Store</label>
          ${canAllStores()?`<select id="tr-from" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm">${DB.stores.map(s=>`<option value="${s.id}" ${s.id===sid?'selected':''}>${esc(shortStore(s.id))}</option>`).join('')}</select>`:`<input class="mt-1 w-full border rounded-lg px-3 py-2 text-sm bg-slate-50" value="${esc(shortStore(sid))}" disabled/>`}
        </div>
        <div><label class="text-xs font-semibold text-slate-600">To Store</label><select id="tr-to" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm">${DB.stores.filter(s=>s.id!==sid).map(s=>`<option value="${s.id}">${esc(shortStore(s.id))}</option>`).join('')}</select></div>
      </div>
      ${lineBuilderHTML('tr')}
      <button id="tr-create" class="mt-3 w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl py-3">Send Transfer (Deduct Source Stock)</button>
    `)}
    ${card('Incoming Transfers','', incoming.length? `<div class="space-y-2">${incoming.map(m=>`
      <div class="border rounded-lg p-3">
        <div class="flex items-center justify-between"><div class="font-semibold text-slate-800">${esc(m.bonNo)}</div>${statusBadge('in-transit')}</div>
        <div class="text-xs text-slate-500 mt-1">From ${esc(shortStore(m.fromStore))} · ${dtstr(m.date)} · ${m.items.length} items</div>
        <button data-recv="${m.id}" class="mt-2 w-full bg-brand-600 hover:bg-brand-700 text-white rounded-lg py-2 text-sm font-semibold">Receive & Confirm</button>
      </div>`).join('')}</div>` : '<p class="text-sm text-slate-400">No pending transfers.</p>')}
  </div>`;
}

function bindInvTransfer(){
  const lines=[]; renderLines('tr',lines,true);
  document.getElementById('tr-add').addEventListener('click',()=>{
    const pid=document.getElementById('tr-prod').value; const qty=+document.getElementById('tr-qty').value||0;
    if(qty<=0){ toast('Qty must be > 0','warn'); return; }
    const from = (document.getElementById('tr-from')||{value:workingStore()}).value;
    const st=getStock(pid,from); if(qty>st.qty){ toast('Insufficient source stock ('+st.qty+')','warn'); return; }
    lines.push({ pid, qty, batch:document.getElementById('tr-batch').value, expiry:document.getElementById('tr-exp').value, store:document.getElementById('tr-to').value });
    document.getElementById('tr-qty').value=1; document.getElementById('tr-batch').value=''; document.getElementById('tr-exp').value='';
    renderLines('tr',lines,true);
  });
  document.getElementById('tr-create').addEventListener('click',()=>{
    if(!lines.length){ toast('Add items','warn'); return; }
    const from=(document.getElementById('tr-from')||{value:workingStore()}).value; const to=document.getElementById('tr-to').value;
    if(from===to){ toast('Source and destination stores must differ','error'); return; }
    lines.forEach(l=>decStock(l.pid,from,l.qty));
    const m={ id:'M'+(DB.movements.length+1), bonNo:fmtBonNo(), type:'TRANSFER', date:new Date(), fromStore:from, toStore:to,
      items:lines.map(l=>({...l})), status:'in-transit', createdBy:state.user.name, reason:'' };
    DB.movements.push(m);
    toast('Transfer '+m.bonNo+' sent','success');
    audit('TRANSFER', m.bonNo+' from '+from+' to '+to);
    API.postMovement(m);
    showBon(m);
  });
  document.querySelectorAll('[data-recv]').forEach(b=>b.addEventListener('click',()=>{
    const m=DB.movements.find(x=>x.id===b.dataset.recv); if(!m) return;
    m.items.forEach(l=>incStock(l.pid,m.toStore,l.qty));
    m.status='received'; m.receivedAt=new Date(); m.receivedBy=state.user.name;
    toast('Transfer '+m.bonNo+' received','success'); audit('TRANSFER_RECEIVE', m.bonNo+' received at '+m.toStore); API.postMovement({...m, status:'received', receivedBy:state.user.name}); showBon(m); renderPage();
  }));
}

function invAdjust(){
  return card('Stock Adjustment','',`
    <div class="grid sm:grid-cols-2 gap-3">
      <div><label class="text-xs font-semibold text-slate-600">Product</label><select id="ad-prod" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm">${DB.products.map(p=>`<option value="${p.id}">${esc(p.name)} (remaining ${getStock(p.id,workingStore()).qty})</option>`).join('')}</select></div>
      <div><label class="text-xs font-semibold text-slate-600">Type</label><select id="ad-type" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm"><option value="1">Add (+)</option><option value="-1">Subtract (−)</option></select></div>
      <div><label class="text-xs font-semibold text-slate-600">Quantity</label><input id="ad-qty" type="number" min="1" value="1" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm"/></div>
      <div><label class="text-xs font-semibold text-slate-600">Reason</label><select id="ad-reason" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm"><option>Stock Opname</option><option>Damaged</option><option>Lost</option><option>Expired</option><option>System Correction</option></select></div>
    </div>
    <div class="mt-3"><label class="text-xs font-semibold text-slate-600">Notes</label><input id="ad-note" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm" placeholder="optional"/></div>
    <button id="ad-process" class="mt-4 w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl py-3">Process & Print Adjustment Note</button>
  `);
}

function bindInvAdjust(){
  document.getElementById('ad-process').addEventListener('click',()=>{
    const pid=document.getElementById('ad-prod').value; const sign=+document.getElementById('ad-type').value; const qty=+document.getElementById('ad-qty').value||0;
    if(qty<=0){ toast('Qty must be > 0','warn'); return; }
    const sid=workingStore(); const st=getStock(pid,sid);
    if(sign<0 && qty>st.qty){ toast('Reduction exceeds stock ('+st.qty+')','warn'); return; }
    setStock(pid,sid, st.qty + sign*qty);
    const m={ id:'M'+(DB.movements.length+1), bonNo:fmtBonNo(), type:'ADJUSTMENT', date:new Date(), toStore:sid,
      items:[{ pid, qty:sign*qty, batch:'', expiry:'' }], status:'received', createdBy:state.user.name,
      reason:document.getElementById('ad-reason').value+(document.getElementById('ad-note').value?(' – '+document.getElementById('ad-note').value):'') };
    DB.movements.push(m);
    toast('Adjustment '+m.bonNo+' saved','success'); audit('STOCK_ADJUST', m.bonNo+' '+sid); API.postMovement(m); showBon(m);
  });
}

function invMutasi(){
  const rows = DB.movements.slice().reverse().map(m=>{
    const tot=m.items.reduce((a,b)=>a+Math.abs(b.qty),0);
    const from = m.type==='RECEIPT'? m.fromLabel : shortStore(m.fromStore);
    const to = m.toStore? shortStore(m.toStore) : '-';
    return `<tr class="border-b hover:bg-slate-50"><td class="py-2 px-3 font-mono text-xs">${esc(m.bonNo)}</td><td class="px-3"><span class="text-xs font-semibold px-2 py-0.5 rounded-full ${m.type==='RECEIPT'?'bg-emerald-100 text-emerald-700':m.type==='TRANSFER'?'bg-sky-100 text-sky-700':'bg-amber-100 text-amber-700'}">${m.type}</span></td><td class="px-3 text-xs text-slate-500 font-mono">${dtstr(m.date)}</td><td class="px-3 text-sm">${esc(from)}</td><td class="px-3 text-sm">${esc(to)}</td><td class="px-3 text-right text-sm font-mono">${tot}</td><td class="px-3 text-center">${statusBadge(m.status)}</td><td class="px-3 text-right"><button data-bon="${m.id}" class="text-brand-700 hover:underline text-sm">View Bon</button></td></tr>`;
  }).join('') || '<tr><td colspan="8" class="py-8 text-center text-slate-400">No stock movements yet.</td></tr>';
  return card('Stock Movement History','',`<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-500 border-b"><th class="py-2 px-3">Bon No</th><th class="px-3">Type</th><th class="px-3">Date</th><th class="px-3">From</th><th class="px-3">To</th><th class="px-3 text-right">Qty</th><th class="px-3 text-center">Status</th><th class="px-3"></th></tr></thead><tbody>${rows}</tbody></table></div>`);
}

function bindInvMutasi(){
  document.querySelectorAll('[data-bon]').forEach(b=>b.addEventListener('click',()=>{ const m=DB.movements.find(x=>x.id===b.dataset.bon); if(m) showBon(m); }));
}

function invBatch(){
  const sid=workingStore();
  const batchMovements = DB.movements.filter(m=>m.items.some(l=>l.batch)).slice().reverse();
  const rows = batchMovements.map(m=>{
    const itemsHtml = m.items.filter(l=>l.batch).map(l=>{ const p=prodById(l.pid);
      const expired = l.expiry && new Date(l.expiry) < new Date();
      return `<div class="flex items-center justify-between border-b last:border-0 py-1.5"><span>${esc(p.name)}</span><span class="text-xs text-slate-500">Batch: <b>${esc(l.batch)}</b></span><span class="text-xs ${expired?'text-rose-600 font-bold':'text-slate-500'}">Exp: ${esc(l.expiry||'-')}${expired?' EXPIRED':''}</span><span class="font-semibold">${l.qty} ${esc(p.unit)}</span></div>`;
    }).join('');
    return `<div class="border rounded-lg p-3 mb-2"><div class="flex items-center justify-between text-sm"><span class="font-semibold">${esc(m.bonNo)}</span><span class="text-xs text-slate-500">${dtstr(m.date)} · ${esc(shortStore(m.toStore))}</span></div><div class="mt-2 text-sm">${itemsHtml}</div></div>`;
  }).join('') || '<p class="text-sm text-slate-400 py-8 text-center">No batch data yet.</p>';

  const alertCount = batchMovements.filter(m=>m.items.some(l=>l.expiry&&new Date(l.expiry)<new Date())).length;

  return `<div class="grid lg:grid-cols-3 gap-5">
    ${kpi('Total Batches', String(batchMovements.reduce((a,m)=>a+m.items.filter(l=>l.batch).length,0)), 'recorded','brand')}
    ${kpi('Expiry Alerts', String(alertCount), 'expired products','rose')}
    ${kpi('Store', shortStore(sid), 'current','sky')}
  </div>
  ${card('Batch & Expiry Tracking – '+shortStore(sid),'',rows)}`;
}

function bindInvBatch(){}
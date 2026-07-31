/* ============================== DASHBOARD ============================== */
function dashboardView(){
  const stores = scopeStores();
  const tx = todayTxns(stores);
  const omzet = tx.reduce((a,b)=>a+b.total,0);
  const avg = tx.length? omzet/tx.length : 0;
  let low=0; DB.products.forEach(p=>stores.forEach(s=>{ const st=getStock(p.id,s); if(st.qty<=st.reorder) low++; }));
  const cash = tx.filter(x=>x.paymentMethod==='CASH').reduce((a,b)=>a+b.total,0);
  const qris = tx.filter(x=>x.paymentMethod==='QRIS').reduce((a,b)=>a+b.total,0);
  const hourly = new Array(14).fill(0); tx.forEach(x=>{ const h=x.date.getHours(); if(h>=8&&h<=21) hourly[h-8]+=x.total; });
  const perStore = DB.stores.map(s=>({ name:shortStore(s.id), v: todayTxns([s.id]).reduce((a,b)=>a+b.total,0) }));
  const recent = DB.transactions.filter(x=>stores.includes(x.storeId)).slice(-8).reverse();
  const lowList=[]; DB.products.forEach(p=>stores.forEach(s=>{ const st=getStock(p.id,s); if(st.qty<=st.reorder) lowList.push({p,s:sid2name(s),qty:st.qty,reorder:st.reorder}); }));
  lowList.sort((a,b)=>a.qty-b.qty);
  const scopeLabel = state.store==='ALL'?'All Stores':shortStore(state.store);
  const grossMargin = omzet - DB.products.reduce((a,p)=>a+tx.filter(t=>t.items.some(i=>i.pid===p.id)).reduce((b,t)=>b+t.items.filter(i=>i.pid===p.id).reduce((c,i)=>c+i.qty*p.cost,0),0),0);
  return `
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div><h2 class="text-xl font-bold text-slate-800">Today's Summary</h2><p class="text-sm text-slate-500">${esc(scopeLabel)} · ${dtstr()}</p></div>
      <div class="flex gap-2">${hasPerm('pos')?`<button id="quick-pos" class="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-card">+ Open POS</button>`:''}<button id="backup-btn" class="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-card">Backup</button></div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      ${kpi("Today's Revenue", idr(omzet), tx.length+' transactions','brand')}
      ${kpi('Transaction Count', String(tx.length), 'Cash '+(tx.filter(x=>x.paymentMethod==='CASH').length)+' · QRIS '+(tx.filter(x=>x.paymentMethod==='QRIS').length), 'sky')}
      ${kpi('Average / Receipt', idr(avg), 'per transaction','amber')}
      ${kpi('Gross Profit', idr(grossMargin), 'revenue - cogs','brand')}
      ${kpi('Stock Alerts', String(low), 'items below reorder','rose')}
    </div>
    <div class="grid lg:grid-cols-3 gap-5">
      ${card('Hourly Sales (Today)','',`<div class="h-64"><canvas id="ch-hourly"></canvas></div>`,'lg:col-span-2')}
      ${card('Payment Method','',`<div class="h-64 flex items-center justify-center"><canvas id="ch-pay"></canvas></div>`)}
    </div>
    ${state.store==='ALL'||canAllStores()?card('Revenue Comparison by Store','',`<div class="h-60"><canvas id="ch-store"></canvas></div>`):''}
    <div class="grid lg:grid-cols-3 gap-5">
      ${card('Recent Transactions','', recent.length? `<div class="space-y-2">${recent.map(t=>`
        <div class="flex items-center justify-between gap-2 text-sm py-1.5 border-b last:border-0">
          <div class="min-w-0 flex-1"><div class="font-medium text-slate-800 truncate">${esc(t.receiptNo)}</div><div class="text-xs text-slate-500">${esc(shortStore(t.storeId))} · ${tstr(t.date)} · ${esc(t.cashier)}</div></div>
          <div class="text-right shrink-0"><div class="font-semibold text-slate-800 font-mono">${idr(t.total)}</div>${t.status==='VOIDED'?statusBadge('VOIDED'):(t.paymentMethod==='CASH'?'<span class="text-[11px] text-slate-500">Cash</span>':'<span class="text-[11px] text-sky-600">QRIS</span>')}</div>
        </div>`).join('')}</div>` : '<p class="text-sm text-slate-500">No transactions yet.</p>')}
      ${card('Low / Out of Stock','', lowList.length? `<div class="space-y-2">${lowList.slice(0,7).map(x=>`
        <div class="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
          <div class="min-w-0"><div class="font-medium text-slate-800 truncate">${CAT_ICON[x.p.category]} ${esc(x.p.name)}</div><div class="text-xs text-slate-500">${esc(x.s)}</div></div>
          <div class="text-right">${statusBadge(stockStatus(x.qty,x.reorder))}<div class="text-xs text-slate-500 mt-0.5 font-mono">${x.qty}/${x.reorder}</div></div>
        </div>`).join('')}</div>` : '<p class="text-sm text-emerald-600">All stock is healthy</p>','lg:col-span-2')}
    </div>
  </div>`;
}

function bindDashboard(){
  const q=document.getElementById('quick-pos'); if(q) q.addEventListener('click',()=>{ state.page='pos'; render(); });
  const b=document.getElementById('backup-btn'); if(b) b.remove();
  const stores = scopeStores(); const tx = todayTxns(stores);
  const hourly = new Array(14).fill(0); tx.forEach(x=>{ const h=x.date.getHours(); if(h>=8&&h<=21) hourly[h-8]+=x.total; });
  const cash = tx.filter(x=>x.paymentMethod==='CASH').reduce((a,b)=>a+b.total,0);
  const qris = tx.filter(x=>x.paymentMethod==='QRIS').reduce((a,b)=>a+b.total,0);
  const c1=document.getElementById('ch-hourly'); if(c1){ chartInstances.push(new Chart(c1,{type:'bar',data:{labels:Array.from({length:14},(_,i)=>(i+8)+':00'),datasets:[{label:'Revenue',data:hourly,backgroundColor:'#10b981',borderRadius:6}]},options:chartOpts(idr)})); }
  const c2=document.getElementById('ch-pay'); if(c2){ chartInstances.push(new Chart(c2,{type:'doughnut',data:{labels:['Cash','QRIS'],datasets:[{data:[cash,qris],backgroundColor:['#0ea5e9','#10b981'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom'}}}})); }
  const c3=document.getElementById('ch-store'); if(c3){ const perStore=DB.stores.map(s=>todayTxns([s.id]).reduce((a,b)=>a+b.total,0)); chartInstances.push(new Chart(c3,{type:'bar',data:{labels:DB.stores.map(s=>shortStore(s.id)),datasets:[{label:'Revenue',data:perStore,backgroundColor:['#10b981','#0ea5e9','#f59e0b'],borderRadius:6}]},options:chartOpts(idr)})); }
}

/* ============================== REPORTS ============================== */
function reportsView(){
  const tabs=[['penjualan','Daily Sales'],['inventori','Inventory'],['profit','Profit & Margin']];
  const tabBtns=tabs.map(([id,l])=>`<button data-rtab="${id}" class="px-4 py-2 text-sm font-semibold border-b-2 ${state.repTab===id?'border-brand-600 text-brand-700':'border-transparent text-slate-500'}">${l}</button>`).join('');
  return `<div class="space-y-4">
    <div class="bg-white rounded-xl shadow-card border border-slate-100 px-3 flex items-center gap-3"><div class="flex">${tabBtns}</div></div>
    <div id="rep-body">${state.repTab==='penjualan'?repSales():state.repTab==='profit'?repProfit():repInv()}</div>
  </div>`;
}

function bindReports(){
  document.querySelectorAll('[data-rtab]').forEach(b=>b.addEventListener('click',()=>{ state.repTab=b.dataset.rtab; renderPage(); }));
  if(state.repTab==='penjualan') bindRepSales();
  else if(state.repTab==='profit') bindRepProfit();
  else bindRepInv();
}

function repSales(){
  return `<div class="space-y-4">${card('Filter & Export','',repControls('rs',true))}<div id="rs-content"></div></div>`;
}

function renderRepSales(){
  const date=document.getElementById('rs-date').value||dstr();
  const storeVal=document.getElementById('rs-store').value;
  const d=salesData(date,storeVal);
  const html=`
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      ${kpi('Total Revenue', idr(d.total), d.count+' transactions','brand')}
      ${kpi('Cash', idr(d.byMethod.CASH), 'cash method','sky')}
      ${kpi('QRIS', idr(d.byMethod.QRIS), 'digital method','amber')}
      ${kpi('Avg Receipt', idr(d.avg), 'per transaction','rose')}
    </div>
    <div class="grid lg:grid-cols-3 gap-5 mt-4">
      ${card('Hourly Sales','',`<div class="h-60"><canvas id="rs-hourly"></canvas></div>`,'lg:col-span-2')}
      ${card('Payment Composition','',`<div class="h-60"><canvas id="rs-pay"></canvas></div>`)}
    </div>
    <div class="grid lg:grid-cols-2 gap-5 mt-4">
      ${card('Top 10 Products','', d.top.length? `<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-500 border-b"><th class="py-2 px-2 whitespace-nowrap">Product</th><th class="px-2 text-right whitespace-nowrap">Qty</th><th class="px-2 text-right whitespace-nowrap">Revenue</th></tr></thead><tbody>${d.top.slice(0,10).map((p,i)=>`<tr class="border-b"><td class="py-2 px-2 whitespace-nowrap"><span class="text-slate-400 mr-2">${i+1}.</span>${esc(p.name)}</td><td class="px-2 text-right font-semibold font-mono whitespace-nowrap">${p.qty}</td><td class="px-2 text-right font-mono whitespace-nowrap">${idr(p.rev)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="text-sm text-slate-400">No data.</p>')}
      ${card('Sales by Category','',`<div class="h-56"><canvas id="rs-cat"></canvas></div>`)}
    </div>`;
  document.getElementById('rs-content').innerHTML=html;
  const c1=document.getElementById('rs-hourly'); if(c1) chartInstances.push(new Chart(c1,{type:'bar',data:{labels:Array.from({length:14},(_,i)=>(i+8)+':00'),datasets:[{data:d.hourly,backgroundColor:'#10b981',borderRadius:6}]},options:chartOpts(idr)}));
  const c2=document.getElementById('rs-pay'); if(c2) chartInstances.push(new Chart(c2,{type:'doughnut',data:{labels:['Cash','QRIS'],datasets:[{data:[d.byMethod.CASH,d.byMethod.QRIS],backgroundColor:['#0ea5e9','#10b981'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom'}}}}));
  const c3=document.getElementById('rs-cat'); if(c3){ const labels=Object.keys(d.catMap); chartInstances.push(new Chart(c3,{type:'bar',data:{labels,datasets:[{data:labels.map(l=>d.catMap[l]),backgroundColor:['#10b981','#f43f5e','#0ea5e9'],borderRadius:6}]},options:{indexAxis:'y',...chartOpts(idr)}})); }
  document.getElementById('rs-xlsx').onclick=()=>exportSalesXlsx(d,date,storeVal);
  document.getElementById('rs-print').onclick=()=>printSales(d,date,storeVal);
}

function bindRepSales(){ const rerun=()=>{ clearCharts(); renderRepSales(); }; document.getElementById('rs-date').addEventListener('change',rerun); document.getElementById('rs-store').addEventListener('change',rerun); renderRepSales(); }

function exportSalesXlsx(d,date,storeVal){
  const wb=XLSX.utils.book_new();
  const sum=[['DAILY SALES REPORT'],['Date',date],['Store',storeVal==='ALL'?'All Stores':shortStore(storeVal)],[''],['Total Revenue',d.total],['Transaction Count',d.count],['Average',Math.round(d.avg)],['Cash',d.byMethod.CASH],['QRIS',d.byMethod.QRIS]];
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(sum),'Ringkasan');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(d.top.map((p,i)=>({No:i+1,Product:p.name,Qty:p.qty,Revenue:p.rev}))),'Top Products');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(d.tx.map(t=>({ReceiptNo:t.receiptNo,Time:dtstr(t.date),Store:shortStore(t.storeId),Cashier:t.cashier,Items:t.items.length,Total:t.total,Method:t.paymentMethod,Status:t.status}))),'Transactions');
  XLSX.writeFile(wb,`Laporan_Penjualan_${date}.xlsx`);
  toast('Excel file downloaded','success');
}

function printSales(d,date,storeVal){
  const rows=d.tx.map(t=>`<tr class="border-b"><td class="px-2 py-1 font-mono text-xs">${t.receiptNo}</td><td class="px-2 py-1">${tstr(t.date)}</td><td class="px-2 py-1">${esc(t.cashier)}</td><td class="px-2 py-1 text-right">${t.items.length}</td><td class="px-2 py-1 text-right">${idr(t.total)}</td><td class="px-2 py-1">${t.paymentMethod}</td></tr>`).join('');
  printHTML(`<div class="inv-paper">
    <div class="flex items-center justify-between border-b-2 pb-3"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-extrabold text-sm">K</div><div class="font-extrabold text-lg">Kasirku</div></div><div class="text-right font-bold">DAILY SALES REPORT<br/><span class="font-normal text-sm">${date} · ${storeVal==='ALL'?'All Stores':shortStore(storeVal)}</span></div></div>
    <div class="grid grid-cols-4 gap-3 my-4 text-sm">
      <div class="border rounded p-2"><div class="text-slate-500 text-xs">Revenue</div><div class="font-bold">${idr(d.total)}</div></div>
      <div class="border rounded p-2"><div class="text-slate-500 text-xs">Transactions</div><div class="font-bold">${d.count}</div></div>
      <div class="border rounded p-2"><div class="text-slate-500 text-xs">Cash</div><div class="font-bold">${idr(d.byMethod.CASH)}</div></div>
      <div class="border rounded p-2"><div class="text-slate-500 text-xs">QRIS</div><div class="font-bold">${idr(d.byMethod.QRIS)}</div></div>
    </div>
    <table class="w-full text-xs border"><thead class="bg-slate-100"><tr><th class="px-2 py-1 text-left">Receipt No</th><th class="px-2 py-1 text-left">Time</th><th class="px-2 py-1 text-left">Cashier</th><th class="px-2 py-1 text-right">Items</th><th class="px-2 py-1 text-right">Total</th><th class="px-2 py-1 text-left">Method</th></tr></thead><tbody>${rows||'<tr><td colspan="6" class="py-4 text-center">No transactions</td></tr>'}</tbody></table>
    <div class="mt-6 text-xs text-slate-500">Printed: ${dtstr()} · Kasirku</div>
  </div>`);
}

function repProfit(){
  return `<div class="space-y-4">${card('Filter & Export','',repControls('rp',true))}<div id="rp-content"></div></div>`;
}

function renderRepProfit(){
  const date=document.getElementById('rp-date').value||dstr();
  const storeVal=document.getElementById('rp-store').value;
  const d=salesData(date,storeVal);
  const profitByProduct = d.top.map(p=>{
    const prod = prodById(p.pid);
    const cost = p.qty * (prod?prod.cost:0);
    return { ...p, cost, profit: p.rev - cost, margin: p.rev?(((p.rev-cost)/p.rev)*100).toFixed(1):'0' };
  });
  const totalCost = profitByProduct.reduce((a,b)=>a+b.cost,0);
  const totalProfit = d.total - totalCost;
  const margin = d.total?((totalProfit/d.total)*100).toFixed(1):'0';
  const html=`
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      ${kpi('Revenue', idr(d.total), d.count+' transactions','brand')}
      ${kpi('Total COGS', idr(totalCost), 'cost of goods sold','amber')}
      ${kpi('Gross Profit', idr(totalProfit), 'revenue - cogs','brand')}
      ${kpi('Margin %', margin+'%', 'average','sky')}
    </div>
    ${card('Profit by Product','',`<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-500 border-b"><th class="py-2 px-2">Product</th><th class="px-2 text-right">Qty</th><th class="px-2 text-right">Revenue</th><th class="px-2 text-right">COGS</th><th class="px-2 text-right">Profit</th><th class="px-2 text-right">Margin</th></tr></thead><tbody>${profitByProduct.map(p=>`<tr class="border-b"><td class="py-2 px-2">${esc(p.name)}</td><td class="px-2 text-right font-mono">${p.qty}</td><td class="px-2 text-right font-mono">${idr(p.rev)}</td><td class="px-2 text-right text-slate-500 font-mono">${idr(p.cost)}</td><td class="px-2 text-right font-semibold text-emerald-700 font-mono">${idr(p.profit)}</td><td class="px-2 text-right font-mono">${p.margin}%</td></tr>`).join('')}</tbody></table></div>`)}`;
  document.getElementById('rp-content').innerHTML=html;
  document.getElementById('rp-xlsx').onclick=()=>{
    const wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(profitByProduct.map(p=>({Product:p.name,Qty:p.qty,Revenue:p.rev,COGS:p.cost,Profit:p.profit,Margin:p.margin+'%'}))),'Profit');
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['PROFIT REPORT'],['Date',date],['Store',storeVal],[''],['Revenue',d.total],['COGS',totalCost],['Profit',totalProfit],['Margin',margin+'%']]),'Summary');
    XLSX.writeFile(wb,`Laporan_Profit_${date}.xlsx`); toast('Excel file downloaded','success');
  };
  document.getElementById('rp-print').onclick=()=>printHTML(`<div class="inv-paper"><div class="flex items-center justify-between border-b-2 pb-3"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-extrabold text-sm">K</div><div class="font-extrabold text-lg">Kasirku</div></div><div class="text-right font-bold">PROFIT REPORT<br/><span class="font-normal text-sm">${date}</span></div></div><div class="grid grid-cols-4 gap-3 my-4 text-sm"><div class="border rounded p-2"><div class="text-slate-500 text-xs">Revenue</div><div class="font-bold">${idr(d.total)}</div></div><div class="border rounded p-2"><div class="text-slate-500 text-xs">COGS</div><div class="font-bold">${idr(totalCost)}</div></div><div class="border rounded p-2"><div class="text-slate-500 text-xs">Profit</div><div class="font-bold">${idr(totalProfit)}</div></div><div class="border rounded p-2"><div class="text-slate-500 text-xs">Margin</div><div class="font-bold">${margin}%</div></div></div></div>`);
}

function bindRepProfit(){ const rerun=()=>renderRepProfit(); const d=document.getElementById('rp-date'); if(d)d.addEventListener('change',rerun); const s=document.getElementById('rp-store'); if(s)s.addEventListener('change',rerun); renderRepProfit(); }

function repInv(){
  return `<div class="space-y-4">${card('Filter & Export','',repControls('ri',false))}<div id="ri-content"></div></div>`;
}

function renderRepInv(){
  const storeVal = (document.getElementById('ri-store')||{}).value || (canAllStores()?'ALL':state.store);
  const stores = storeVal==='ALL'? DB.stores.map(s=>s.id) : [storeVal];
  const rows = DB.products.map(p=>{
    const perStore = stores.map(s=>getStock(p.id,s).qty);
    const tot = perStore.reduce((a,b)=>a+b,0);
    const retail = tot*p.price, cost = tot*p.cost;
    const low = stores.some(s=>{ const st=getStock(p.id,s); return st.qty<=st.reorder; });
    return { p, perStore, tot, retail, cost, low };
  });
  const totalRetail=rows.reduce((a,r)=>a+r.retail,0); const totalCost=rows.reduce((a,r)=>a+r.cost,0);
  const lowCount=rows.filter(r=>r.low).length;
  const cols = stores.map(s=>`<th class="px-2 text-right">${esc(shortStore(s))}</th>`).join('');
  const body = rows.map(r=>`<tr class="border-b hover:bg-slate-50"><td class="py-2 px-2"><div class="font-medium text-slate-800">${CAT_ICON[r.p.category]} ${esc(r.p.name)}</div><div class="text-xs text-slate-400">${esc(r.p.sku)}</div></td><td class="px-2 text-slate-600 text-xs">${esc(r.p.category)}</td>${r.perStore.map(q=>`<td class="px-2 text-right font-mono ${q<=getStock(r.p.id,stores[0]).reorder&&stores.length===1?'text-amber-600 font-semibold':''}">${q}</td>`).join('')}${stores.length>1?`<td class="px-2 text-right font-bold font-mono">${r.tot}</td>`:''}<td class="px-2 text-right font-mono">${idr(r.retail)}</td><td class="px-2 text-right text-slate-500 font-mono">${idr(r.cost)}</td></tr>`).join('');
  const lowRows = rows.filter(r=>r.low).map(r=>{ const s=stores[0]; const st=getStock(r.p.id,s); const sug=Math.max(0,r.p.price>=500000?10:20 - st.qty); return `<tr class="border-b"><td class="py-1.5 px-2">${esc(r.p.name)}</td><td class="px-2 text-right font-mono">${st.qty}</td><td class="px-2 text-right font-mono">${st.reorder}</td><td class="px-2 text-right font-semibold text-brand-700 font-mono">${sug}</td></tr>`; }).join('');
  document.getElementById('ri-content').innerHTML=`
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      ${kpi('Total SKU', String(DB.products.length),'products','brand')}
      ${kpi('Retail Value', idr(totalRetail),'selling price','sky')}
      ${kpi('Cost Value', idr(totalCost),'cost price','amber')}
      ${kpi('Needs Restock', String(lowCount),'products','rose')}
    </div>
    ${card('Stock Level by Product', '', `<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-500 border-b"><th class="py-2 px-2 whitespace-nowrap">Product</th><th class="px-2 whitespace-nowrap">Category</th>${cols}${stores.length>1?'<th class="px-2 text-right whitespace-nowrap">Total</th>':''}<th class="px-2 text-right whitespace-nowrap">Retail Value</th><th class="px-2 text-right whitespace-nowrap">Cost Value</th></tr></thead><tbody>${body}</tbody></table></div>`)}
    ${card('Restock Suggestion (Low Stock)','', lowRows? `<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-500 border-b"><th class="py-2 px-2 whitespace-nowrap">Product</th><th class="px-2 text-right whitespace-nowrap">Qty</th><th class="px-2 text-right whitespace-nowrap">Reorder</th><th class="px-2 text-right whitespace-nowrap">Suggested Order</th></tr></thead><tbody>${lowRows}</tbody></table></div>`:'<p class="text-sm text-emerald-600">No products below reorder.</p>')}`;
  document.getElementById('ri-xlsx').onclick=()=>{ const wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['INVENTORY REPORT'],['Date',dstr()],['Store',storeVal==='ALL'?'All Stores':shortStore(storeVal)],[''],['Retail Value',totalRetail],['Cost Value',totalCost],['Needs Restock',lowCount]]),'Summary');
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows.map(r=>({SKU:r.p.sku,Product:r.p.name,Category:r.p.category,...Object.fromEntries(stores.map(s=>[shortStore(s), getStock(r.p.id,s).qty])),Total:r.tot,RetailValue:r.retail,CostValue:r.cost}))),'Detail');
    XLSX.writeFile(wb,`Laporan_Inventori_${dstr()}.xlsx`); toast('Excel file downloaded','success'); };
  document.getElementById('ri-print').onclick=()=>printHTML(`<div class="inv-paper"><div class="flex items-center justify-between border-b-2 pb-3"><div class="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-extrabold text-sm">K</div><div class="font-extrabold text-lg">Kasirku</div></div></div>`);
}

function bindRepInv(){ const rerun=()=>renderRepInv(); const ds=document.getElementById('ri-store'); if(ds) ds.addEventListener('change',rerun); renderRepInv(); }

/* ============================== RIWAYAT ============================== */
function riwayatView(){
  const stores=scopeStores();
  const isKasir = state.user.role==='Kasir';
  let tx = DB.transactions.filter(t=>stores.includes(t.storeId)).slice().reverse();
  if(isKasir) tx = tx.filter(t=>t.cashier===state.user.name);
  const rows = tx.slice(0,40).map(t=>`
    <tr class="border-b hover:bg-slate-50">
      <td class="py-2 px-3 font-mono text-xs">${esc(t.receiptNo)}</td>
      <td class="px-3 text-xs text-slate-500 font-mono">${dtstr(t.date)}</td>
      <td class="px-3 text-sm">${esc(shortStore(t.storeId))}</td>
      <td class="px-3 text-sm">${esc(t.cashier)}</td>
      <td class="px-3 text-right text-sm font-mono">${t.items.length}</td>
      <td class="px-3 text-right font-semibold font-mono">${idr(t.total)}</td>
      <td class="px-3 text-center"><span class="text-xs font-semibold px-2 py-0.5 rounded-full ${t.paymentMethod==='CASH'?'bg-sky-100 text-sky-700':'bg-emerald-100 text-emerald-700'}">${t.paymentMethod}</span></td>
      <td class="px-3 text-center">${statusBadge(t.status)}</td>
      <td class="px-3 text-right whitespace-nowrap">
        <button data-rcpt="${t.id}" class="text-brand-700 hover:underline text-sm mr-2">Receipt</button>
        ${(state.user.role==='Manajer Toko'||state.user.role==='Admin'||state.user.role==='Manajer Regional')?`<button data-inv="${t.id}" class="text-sky-700 hover:underline text-sm mr-2">Invoice</button>`:''}
        ${(state.user.role==='Manajer Toko'||state.user.role==='Admin')&&t.status==='PAID'?`<button data-void="${t.id}" class="text-rose-600 hover:underline text-sm">Void</button>`:''}
      </td>
    </tr>`).join('') || '<tr><td colspan="9" class="py-8 text-center text-slate-400">No transactions.</td></tr>';
  return card('Transaction History', `<span class="text-xs text-slate-500">${isKasir?'Your transactions only':'Store scope'}</span>`,
    `<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-500 border-b"><th class="py-2 px-3">Receipt No</th><th class="px-3">Time</th><th class="px-3">Store</th><th class="px-3">Cashier</th><th class="px-3 text-right">Items</th><th class="px-3 text-right">Total</th><th class="px-3 text-center">Method</th><th class="px-3 text-center">Status</th><th class="px-3"></th></tr></thead><tbody>${rows}</tbody></table></div>`);
}

function bindRiwayat(){
  document.querySelectorAll('[data-rcpt]').forEach(b=>b.addEventListener('click',()=>{ const t=DB.transactions.find(x=>x.id===b.dataset.rcpt); if(t) showReceipt(t); }));
  document.querySelectorAll('[data-inv]').forEach(b=>b.addEventListener('click',()=>{ const t=DB.transactions.find(x=>x.id===b.dataset.inv); if(t) openInvoice(t); }));
  document.querySelectorAll('[data-void]').forEach(b=>b.addEventListener('click',()=>{
    const t=DB.transactions.find(x=>x.id===b.dataset.void); if(!t) return;
    if(!confirm('Void transaction '+t.receiptNo+'? Stock will be returned. This action requires manager approval.')) return;
    t.status='VOIDED'; t.items.forEach(it=>incStock(it.pid,t.storeId,it.qty));
    toast('Transaction '+t.receiptNo+' voided','warn'); audit('VOID', t.receiptNo+' voided by '+state.user.name); API.post('/api/transactions/'+t.id+'/void',{cashier:state.user.name}).catch(()=>{}); renderPage();
  }));
}

/* ============================== USERS ============================== */
function usersView(){
  const rows=DB.users.map(u=>`<tr class="border-b hover:bg-slate-50"><td class="py-2 px-3"><div class="flex items-center gap-2"><div class="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-emerald-600 text-white flex items-center justify-center text-sm font-bold">${esc(u.name.charAt(0))}</div><div><div class="font-medium text-slate-800">${esc(u.name)}</div><div class="text-xs text-slate-400">@${esc(u.username)}</div></div></div></td><td class="px-3 text-sm">${esc(u.role)}</td><td class="px-3 text-sm">${u.store==='ALL'?'All Stores':esc(shortStore(u.store))}</td><td class="px-3 text-right">${u.id!==state.user.id?`<button data-del="${u.id}" class="text-rose-600 hover:underline text-sm">Delete</button>`:'<span class="text-xs text-slate-400">You</span>'}</td></tr>`).join('');
  return `<div class="grid lg:grid-cols-3 gap-5">
    ${card('Add User','',`
      <div class="space-y-3">
        <div><label class="text-xs font-semibold text-slate-600">Name</label><input id="u-name" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm"/></div>
        <div><label class="text-xs font-semibold text-slate-600">Username</label><input id="u-user" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm"/></div>
        <div><label class="text-xs font-semibold text-slate-600">Password</label><input id="u-pass" type="password" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm"/></div>
        <div><label class="text-xs font-semibold text-slate-600">Role</label><select id="u-role" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm">${Object.keys(ROLE_DESC).map(r=>`<option>${r}</option>`).join('')}</select></div>
        <div><label class="text-xs font-semibold text-slate-600">Store</label><select id="u-store" class="mt-1 w-full border rounded-lg px-3 py-2 text-sm"><option value="ALL">All Stores</option>${DB.stores.map(s=>`<option value="${s.id}">${esc(shortStore(s.id))}</option>`).join('')}</select></div>
        <button id="u-add" class="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-lg py-2.5">+ Add</button>
      </div>`)}
    ${card('User List ('+DB.users.length+')','',`<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-xs uppercase text-slate-500 border-b"><th class="py-2 px-3">User</th><th class="px-3">Role</th><th class="px-3">Store</th><th class="px-3"></th></tr></thead><tbody>${rows}</tbody></table></div>`,'lg:col-span-2')}
  </div>`;
}

function bindUsers(){
  document.getElementById('u-add').addEventListener('click',()=>{
    const name=document.getElementById('u-name').value.trim(); const username=document.getElementById('u-user').value.trim();
    if(!name||!username){ toast('Name & username required','warn'); return; }
    const u = { id:'U'+(DB.users.length+1), name, username, password:document.getElementById('u-pass').value||'demo', role:document.getElementById('u-role').value, store:document.getElementById('u-store').value };
    DB.users.push(u);
    API.post('/api/users', u).catch(()=>{});
    toast('User added','success'); renderPage();
  });
  document.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{
    if(!confirm('Delete this user?')) return;
    const i=DB.users.findIndex(u=>u.id===b.dataset.del); if(i>=0) DB.users.splice(i,1); renderPage();
  }));
}
function posView(){
  const sid = state.store==='ALL' ? state.invStore : state.store;
  const cats = ['All', ...Array.from(new Set(DB.products.map(p=>p.category)))];
  const q = state.posSearch.trim().toLowerCase();
  const list = DB.products.filter(p=> (state.posCat==='All'||p.category===state.posCat) && (!q || p.name.toLowerCase().includes(q)||p.sku.toLowerCase().includes(q)||p.barcode.includes(q)));
  const grid = list.map((p,i)=>{
    const st=getStock(p.id,sid); const stt=stockStatus(st.qty,st.reorder);
    const stkCls = st.qty <= 0 ? 'text-rose-600' : st.qty <= st.reorder ? 'text-amber-600' : 'text-slate-400';
    return `<button data-add="${p.id}" class="relative text-left bg-white rounded-xl border border-slate-200/60 shadow-[0_1px_3px_rgba(15,23,42,.06)] overflow-hidden card-hover group slide-up stagger-${Math.min(i+1,5)} ${st.qty<=0?'opacity-50 pointer-events-none':''}">
      <div class="absolute top-2 right-2 z-10">${statusBadge(stt)}</div>
      <div class="w-full h-24 bg-${CAT_COLOR[p.category]}-50 flex items-center justify-center text-4xl group-hover:scale-105 transition-transform duration-300">${CAT_ICON[p.category]}</div>
      <div class="p-3">
        <div class="font-semibold text-sm text-slate-800 line-clamp-2 h-10 leading-tight">${esc(p.name)}</div>
        <div class="flex items-center gap-2 mt-0.5">
          <span class="text-[11px] font-mono text-slate-400">${esc(p.sku)}</span>
          <span class="text-[11px] font-medium ${stkCls}">Left: ${st.qty}</span>
        </div>
        <div class="mt-1 font-mono font-bold text-brand-700 text-right">${idr(p.price)}</div>
      </div>
    </button>`;
  }).join('') || '<p class="col-span-full text-center text-slate-400 py-10">Product not found.</p>';
  const cartRows = state.cart.map((it,i)=>{
    const st=getStock(it.pid,sid); const maxReached = it.qty >= st.qty;
    return `<div class="flex items-center gap-2 py-2 border-b border-slate-100 last:border-0">
      <div class="flex-1 min-w-0">
        <div class="text-sm font-medium text-slate-800 truncate">${esc(it.name)}</div>
        <div class="text-xs text-slate-500 font-mono">${idr(it.unitPrice)} × ${it.qty} = <b class="text-slate-700">${idr(it.line)}</b></div>
        <div class="text-[10px] ${st.qty<=st.reorder?'text-amber-500':'text-slate-400'}">left ${st.qty}</div>
      </div>
      <div class="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-0.5">
        <button data-q="-" data-i="${i}" class="w-7 h-7 rounded-md bg-white shadow-sm border border-transparent hover:border-slate-300 font-bold transition-colors active:scale-95">−</button>
        <span class="w-7 text-center text-sm font-semibold font-mono">${it.qty}</span>
        <button data-q="+" data-i="${i}" class="w-7 h-7 rounded-md bg-white shadow-sm border border-transparent hover:border-slate-300 font-bold transition-colors active:scale-95 ${maxReached?'opacity-40 pointer-events-none':''}">+</button>
      </div>
      <button data-rm="${i}" class="text-rose-500 hover:bg-rose-50 w-7 h-7 rounded-md">x</button>
    </div>`;
  }).join('') || '<p class="text-sm text-slate-400 text-center py-8">Cart is empty.<br/>Scan or select a product.</p>';
  const total = state.cart.reduce((a,b)=>a+b.line,0);
  return `
  <div class="grid xl:grid-cols-3 gap-5">
    <div class="xl:col-span-2 space-y-4">
      <div class="bg-white rounded-xl shadow-card border border-slate-100 p-3">
        <div class="flex flex-col sm:flex-row gap-2">
          <div class="relative flex-1 group">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors">${iconSVG('scan')}</span>
            <input id="scan-input" autofocus class="w-full pl-10 pr-3 py-2.5 border-2 border-slate-200 rounded-xl focus:ring-0 focus:border-brand-400 outline-none font-mono transition-colors bg-slate-50 focus:bg-white" placeholder="Scan barcode / type SKU then Enter (F2)"/>
          </div>
          <button id="sim-scan" class="px-3 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50 hover:border-slate-300 flex items-center gap-1 transition-all btn-press">Demo Scan</button>
          <button id="toggle-camera" class="px-3 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50 hover:border-slate-300 flex items-center gap-1 transition-all btn-press">Camera</button>
        </div>
        <div id="camera-container" class="hidden mt-2"></div>
        <div class="relative mt-2">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">${iconSVG('search')}</span>
          <input id="pos-search" value="${esc(state.posSearch)}" class="w-full pl-9 pr-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-brand-300" placeholder="Search product name..."/>
        </div>
        <div class="flex gap-2 mt-3 overflow-x-auto pb-1">
          ${cats.map(c=>`<button data-cat="${esc(c)}" class="chip px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${state.posCat===c?'chip-active border-brand-600':'bg-white text-slate-600 border-slate-200 hover:border-brand-300'}">${esc(c)}</button>`).join('')}
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">${grid}</div>
    </div>
    <div class="xl:col-span-1">
      <div class="bg-white rounded-xl shadow-[0_1px_3px_rgba(15,23,42,.06),0_1px_2px_rgba(15,23,42,.06)] border border-slate-100 sticky top-0 fade-in">
        <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-bold text-slate-800 flex items-center gap-2">${iconSVG('cart','w-5 h-5 text-brand-600')} Cart</h3>
          <span class="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-medium">${state.cart.reduce((a,b)=>a+b.qty,0)} item</span>
        </div>
        <div id="cart-list" class="px-4 max-h-72 overflow-y-auto">${cartRows}</div>
        <div class="p-4 border-t border-slate-100 space-y-3 bg-slate-50/60 rounded-b-xl">
          <div class="flex justify-between text-sm text-slate-500"><span>Subtotal</span><span class="font-mono">${idr(total)}</span></div>
          <div class="flex justify-between items-end"><span class="font-semibold text-slate-700">TOTAL</span><span class="text-2xl font-extrabold text-slate-900 count-up font-mono tracking-tight">${idr(total)}</span></div>
          <div class="grid grid-cols-2 gap-2">
            <button id="pay-cash" ${total<=0?'disabled':''} class="bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white font-semibold rounded-xl py-2.5 btn-press shadow-[0_2px_8px_rgba(14,165,233,.25)]">Cash</button>
            <button id="pay-qris" ${total<=0?'disabled':''} class="bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white font-semibold rounded-xl py-2.5 btn-press shadow-[0_2px_8px_rgba(16,185,129,.25)]">QRIS</button>
          </div>
          <button id="cart-clear" class="w-full text-xs text-slate-400 hover:text-rose-600 transition-colors py-1">Clear cart</button>
        </div>
      </div>
    </div>
  </div>`;
}

function bindPOS(){
  const sid = state.store==='ALL' ? state.invStore : state.store;
  const scan=document.getElementById('scan-input');
  const doScan = (val)=>{
    val=(val||'').trim(); if(!val) return;
    const p = DB.products.find(x=>x.barcode===val||x.sku.toLowerCase()===val.toLowerCase());
    if(p){ addToCart(p.id); scan.classList.add('flash-ok'); setTimeout(()=>scan.classList.remove('flash-ok'),500); scan.value=''; }
    else { scan.classList.add('flash-err'); setTimeout(()=>scan.classList.remove('flash-err'),500); toast('Product not found: '+val,'error'); }
  };
  scan.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); doScan(scan.value); }});
  document.getElementById('sim-scan').addEventListener('click',()=>{ const p=pick(DB.products); scan.value=p.barcode; doScan(p.barcode); });
  document.getElementById('pos-search').addEventListener('input',e=>{ state.posSearch=e.target.value; refreshPOSGrid(); });
  document.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{ state.posCat=b.dataset.cat; refreshPOSGrid(); }));
  document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(b.dataset.add)));
  bindCartButtons();
  document.getElementById('cart-clear').addEventListener('click',()=>{ state.cart=[]; renderPage(); });
  document.getElementById('pay-cash').addEventListener('click',()=>openPayment('CASH'));
  document.getElementById('pay-qris').addEventListener('click',()=>openPayment('QRIS'));
  document.getElementById('toggle-camera').addEventListener('click',toggleCamera);
  window._posKey = window._posKey || (e=>{ if(state.page==='pos' && e.key==='F2'){ e.preventDefault(); const s=document.getElementById('scan-input'); if(s) s.focus(); }});
  window.removeEventListener('keydown', window._posKey); window.addEventListener('keydown', window._posKey);
}

function refreshPOSGrid(){ renderPage(); const s=document.getElementById('pos-search'); if(s){ s.focus(); s.setSelectionRange(s.value.length,s.value.length); } }

function bindCartButtons(){
  document.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{ const i=+b.dataset.i; const d=b.dataset.q==='+'?1:-1; changeQty(i,d); }));
  document.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',()=>{ state.cart.splice(+b.dataset.rm,1); renderPage(); }));
}

function addToCart(pid){
  const sid = state.store==='ALL' ? state.invStore : state.store;
  const p=prodById(pid); const st=getStock(pid,sid);
  const cur = state.cart.find(c=>c.pid===pid); const curQty = cur?cur.qty:0;
  if(curQty+1 > st.qty){ toast('Insufficient stock for '+p.name+' (left '+st.qty+')','warn'); return; }
  if(cur){ cur.qty++; cur.line=cur.qty*cur.unitPrice; }
  else state.cart.push({ pid, name:p.name, qty:1, unitPrice:p.price, line:p.price });
  renderPage();
  const cl=document.getElementById('cart-list'); if(cl){ cl.classList.add('cart-pop'); setTimeout(()=>cl.classList.remove('cart-pop'),250); }
}

function changeQty(i,d){
  const sid = state.store==='ALL' ? state.invStore : state.store;
  const it=state.cart[i]; if(!it) return; const st=getStock(it.pid,sid);
  const nq=it.qty+d;
  if(nq<=0){ state.cart.splice(i,1); renderPage(); return; }
  if(nq>st.qty){ toast('Exceeds available stock ('+st.qty+')','warn'); return; }
  it.qty=nq; it.line=it.qty*it.unitPrice; renderPage();
}

let cameraStream = null;
let scanInterval = null;
let barcodeDetected = false;

function toggleCamera(){
  const container = document.getElementById('camera-container');
  if(!container) return;
  if(!container.classList.contains('hidden')){ stopCamera(); return; }
  container.classList.remove('hidden');
  container.innerHTML = `
    <div class="relative max-w-md mx-auto overflow-hidden rounded-xl border-2 border-brand-400 bg-black">
      <video id="barcode-video" class="w-full aspect-video object-cover" autoplay playsinline muted></video>
      <div class="absolute inset-0 border-[40px] border-transparent pointer-events-none">
        <div class="w-full h-full border-2 border-brand-300/60 rounded-lg"></div>
      </div>
      <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
        <p class="text-white text-xs text-center">Point camera at product barcode</p>
      </div>
    </div>
    <div id="camera-status" class="text-xs text-slate-500 text-center mt-1 flex items-center justify-center gap-2"><span class="spinner !w-3 !h-3 !border-2"></span> Accessing camera...</div>
    <button id="camera-close" class="mt-2 w-full text-sm text-slate-500 hover:text-rose-600 font-medium transition-colors">Close Camera</button>`;

  startCamera();

  const closeBtn = document.getElementById('camera-close');
  if(closeBtn) closeBtn.addEventListener('click', stopCamera);
}

async function startCamera(){
  const video = document.getElementById('barcode-video');
  const status = document.getElementById('camera-status');
  if(!video) return;

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
    });
    video.srcObject = cameraStream;
    await video.play();

    if(status) status.innerHTML = 'Camera active — auto scanning...';
    barcodeDetected = false;

    // Try QuaggaJS first (needs container, not video)
    if(typeof Quagga !== 'undefined' && Quagga){
      try {
        const container = document.getElementById('camera-container');
        const qTarget = document.createElement('div');
        qTarget.id = 'quagga-target';
        qTarget.style.display = 'none';
        if(container) container.appendChild(qTarget);

        Quagga.init({
          inputStream: { name: "Live", type: "LiveStream", target: qTarget },
          decoder: { readers: ["ean_reader", "ean_8_reader", "code_128_reader", "upc_reader", "code_39_reader"] },
          locate: true,
          numOfWorkers: navigator.hardwareConcurrency || 2
        }, err => {
          if(err){
            qTarget.remove();
            fallbackScan(video, status);
            return;
          }
          Quagga.start();
          Quagga.onDetected(data => {
            if(barcodeDetected || !data || !data.codeResult) return;
            const code = data.codeResult.code;
            if(code) handleBarcode(code);
          });
        });
        return;
      } catch(e){
        const qt = document.getElementById('quagga-target');
        if(qt) qt.remove();
        fallbackScan(video, status);
      }
    } else {
      fallbackScan(video, status);
    }
  } catch(e){
    if(status) status.innerHTML = 'Camera unavailable. Use manual input or USB scanner.';
    const container = document.getElementById('camera-container');
    if(container) container.innerHTML += '<p class="text-sm text-rose-600 text-center mt-2">Camera permission denied or device not found.</p>';
  }
}

function fallbackScan(video, status){
  if(typeof jsQR === 'undefined'){
    if(status) status.innerHTML = 'jsQR unavailable. Scan manually via input.';
    return;
  }
    if(status) status.innerHTML = 'Scanning via jsQR (frame capture)...';
  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 480;
  const ctx = canvas.getContext('2d');

  scanInterval = setInterval(() => {
    if(barcodeDetected || !video || !video.videoWidth) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    try {
      const code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: "dontInvert" });
      if(code && code.data){
        handleBarcode(code.data);
      }
    } catch(e){}
  }, 300);
}

function handleBarcode(code){
  barcodeDetected = true;
  stopCamera();
  toast('Barcode detected: '+code, 'success');
  const scan = document.getElementById('scan-input');
  if(scan){ scan.value = code; scan.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }
}

function stopCamera(){
  barcodeDetected = false;
  if(scanInterval){ clearInterval(scanInterval); scanInterval = null; }
  if(typeof Quagga !== 'undefined' && Quagga){ try{ Quagga.stop(); }catch(e){} }
  if(cameraStream){
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
  const qt = document.getElementById('quagga-target');
  if(qt) qt.remove();
  const container = document.getElementById('camera-container');
  if(container){ container.classList.add('hidden'); container.innerHTML = ''; }
}

function openPayment(method){
  const total = state.cart.reduce((a,b)=>a+b.line,0);
  if(method==='CASH') openCashModal(total); else openQRISModal(total);
}

function openCashModal(total){
  const suggestions = [total, Math.ceil(total/50000)*50000, Math.ceil(total/100000)*100000, Math.ceil(total/200000)*200000];
  const uniq = Array.from(new Set(suggestions)).filter(v=>v>=total).slice(0,4);
  openModal(`
    <div class="p-6">
      <div class="flex items-center justify-between"><h3 class="text-lg font-bold text-slate-800">Cash Payment</h3><button onclick="closeModal()" class="text-slate-400 hover:text-slate-700 text-xl transition-colors">x</button></div>
      <div class="mt-4 bg-gradient-to-br from-sky-50 to-cyan-50 rounded-2xl p-5 text-center border border-sky-100"><div class="text-xs text-sky-600 uppercase tracking-wide font-semibold">Total Bill</div><div class="text-4xl font-extrabold text-slate-900 mt-1">${idr(total)}</div></div>
      <label class="block mt-5 text-xs font-semibold text-slate-600 uppercase tracking-wide">Amount Received</label>
      <input id="cash-amt" type="number" inputmode="numeric" class="mt-1.5 w-full border-2 border-slate-200 rounded-xl px-4 py-3.5 text-lg font-mono outline-none focus:border-sky-400 focus:bg-sky-50/30 transition-all bg-slate-50" placeholder="0"/>
      <div class="grid grid-cols-4 gap-2 mt-3">${uniq.map(v=>`<button data-cash="${v}" class="border-2 border-slate-200 rounded-xl py-2.5 text-xs font-semibold hover:border-sky-300 hover:bg-sky-50 transition-all btn-press">${v===total?'Exact Amount':idr(v)}</button>`).join('')}</div>
      <div id="cash-change" class="mt-3 text-center text-sm text-slate-500">Enter amount received.</div>
      <button id="cash-confirm" disabled class="mt-5 w-full bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-700 hover:to-cyan-700 disabled:opacity-40 text-white font-semibold rounded-xl py-3.5 btn-press shadow-[0_4px_12px_rgba(14,165,233,.3)] transition-all">Confirm & Print Receipt</button>
    </div>`);
  const amt=document.getElementById('cash-amt'); const chg=document.getElementById('cash-change'); const btn=document.getElementById('cash-confirm');
  const upd=()=>{ const v=+amt.value||0; if(v<=0){ chg.innerHTML='Enter amount received.'; chg.className='mt-3 text-center text-sm text-slate-500'; btn.disabled=true; return; }
    if(v<total){ chg.innerHTML='<span class="text-rose-600 font-semibold">Short by '+idr(total-v)+'</span>'; chg.className='mt-3 text-center text-sm'; btn.disabled=true; }
    else { chg.innerHTML='Change: <b class="text-emerald-700 text-lg">'+idr(v-total)+'</b>'; chg.className='mt-3 text-center text-sm'; btn.disabled=false; } };
  amt.addEventListener('input',upd);
  document.querySelectorAll('[data-cash]').forEach(b=>b.addEventListener('click',()=>{ amt.value=b.dataset.cash; upd(); }));
  btn.addEventListener('click',()=>{ const v=+amt.value; completeTransaction({ method:'CASH', cash:v, change:v-total }); });
  setTimeout(()=>amt.focus(),50);
}

function openQRISModal(total){
  const ref='QRIS-'+Math.floor(100000+Math.random()*900000);
  const payload = `00020101021126580013ID.CO.QRIS.WWW0118936009140000000000215${ref}0303UMI5204549953033605802ID5909Kasirku6007JAKARTA61051011062070503***6304`;
  let done = false;
  let timer = null;

  openModal(`
    <div class="p-6 text-center">
      <div class="flex items-center justify-between"><h3 class="text-lg font-bold text-slate-800">QRIS Payment</h3><button onclick="closeModal()" class="text-slate-400 hover:text-slate-700 text-xl transition-colors">x</button></div>
      <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700 mb-3 leading-relaxed">
        <b>Instructions:</b><br/>
        1. Customer scans the QR code on screen<br/>
        2. Confirm the amount in e-wallet/m-banking app<br/>
        3. After payment is received on merchant phone, click <b>"Confirm"</b> below
      </div>
      <div class="mt-3 inline-block bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-2xl border border-emerald-100 shadow-sm"><canvas id="qris-canvas" class="mx-auto"></canvas></div>
      <div class="mt-3 text-3xl font-extrabold text-slate-900">${idr(total)}</div>
      <div class="text-xs text-slate-400 mt-1.5 bg-slate-50 inline-block px-3 py-1 rounded-full">Ref: ${ref} · Merchant: Kasirku</div>
      <div id="qris-status" class="mt-4 flex items-center justify-center gap-2 text-sm text-slate-600 bg-slate-100 rounded-xl p-3">
        <span class="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span> Waiting for cashier confirmation...
      </div>
      <div class="grid grid-cols-2 gap-2 mt-4">
        <button id="qris-confirm" class="bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl py-3 btn-press shadow-[0_2px_8px_rgba(16,185,129,.25)] transition-all">Confirm Payment</button>
        <button id="qris-sim" class="border-2 border-dashed border-slate-300 text-slate-500 rounded-xl py-3 text-sm hover:border-brand-300 hover:text-brand-600 transition-all btn-press">Demo</button>
      </div>
      <button onclick="closeModal()" class="mt-2 text-xs text-slate-400 hover:text-rose-600 w-full py-1 transition-colors">Close</button>
    </div>`, 'max-w-sm');

  const canvas=document.getElementById('qris-canvas');
  if (typeof QRCode !== 'undefined') {
    QRCode.toCanvas(canvas, payload + total, { width:200, margin:1, color:{dark:'#064e3b',light:'#ffffff'} }, ()=>{});
  }

  function finish(simulated) {
    if(done) return; done = true;
    if(timer) clearTimeout(timer);
    const status = document.getElementById('qris-status');
    if(status) status.innerHTML = '<span class="text-emerald-600 font-bold text-lg">Payment Confirmed</span> ' + (simulated ? '<span class="text-xs text-slate-400">(demo)</span>' : '');
    document.getElementById('qris-confirm').disabled = true;
    document.getElementById('qris-sim').disabled = true;
    setTimeout(() => completeTransaction({ method:'QRIS', qrisRef:ref }), 500);
  }

  document.getElementById('qris-confirm').addEventListener('click', () => finish(false));
  document.getElementById('qris-sim').addEventListener('click', () => finish(true));
}

function completeTransaction(info){
  const sid = state.store==='ALL' ? state.invStore : state.store;
  const total = state.cart.reduce((a,b)=>a+b.line,0);
  const t = {
    id:'T'+DB.seq.txn, receiptNo:fmtTxnNo(), storeId:sid, cashier:state.user.name,
    date:new Date(), items:state.cart.map(c=>({...c})), total,
    paymentMethod:info.method, cash:info.cash||null, change:info.change||0, qrisRef:info.qrisRef||null, status:'PAID'
  };
  t.items.forEach(it=>decStock(it.pid, sid, it.qty));
  DB.transactions.push(t);
  state.cart=[];
  closeModal();
  toast('Transaction '+t.receiptNo+' successful','success');
  audit('TRANSACTION', 'Transaction '+t.receiptNo+' '+t.paymentMethod+' '+idr(t.total));
  API.postTransaction(t);
  showReceipt(t);
  renderPage();
}
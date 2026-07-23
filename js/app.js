function render(){
  const app = document.getElementById('app');
  if(!state.user){ app.innerHTML = loginView(); bindLogin(); return; }
  app.innerHTML = shellView(); bindShell(); renderPage();
}

function loginView(){
  const userCards = DB.users.map((u,i)=>`
    <button data-user="${u.id}" class="login-user text-left border-2 rounded-xl p-3 hover:border-brand-400 hover:bg-brand-50 transition-all duration-200 card-hover ${state._selUser===u.id?'border-brand-500 bg-brand-50 ring-2 ring-brand-200 ring-offset-2':''} slide-up stagger-${Math.min(i+1,5)}">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-emerald-600 text-white flex items-center justify-center text-lg shadow-sm">${ROLE_ICON[u.role]}</div>
        <div class="min-w-0">
          <div class="font-semibold text-slate-800 truncate">${esc(u.name)}</div>
          <div class="text-xs text-slate-500">@${esc(u.username)} · ${esc(u.role)}</div>
        </div>
      </div>
      <div class="text-[11px] text-slate-500 mt-2 leading-snug">${esc(ROLE_DESC[u.role])}</div>
    </button>`).join('');
  return `
  <div class="min-h-screen grid lg:grid-cols-2">
    <div class="relative bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white p-10 grid-bg flex flex-col justify-between overflow-hidden">
      <div class="absolute top-0 right-0 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div class="relative z-10 flex items-center gap-3 fade-in">
        <div class="w-12 h-12 rounded-xl bg-white/90 flex items-center justify-center text-emerald-700 font-extrabold text-xl shadow-lg">K</div>
        <div><div class="font-extrabold text-xl tracking-tight">Kasirku</div><div class="text-emerald-100/80 text-xs">POS & Inventory Management</div></div>
      </div>
      <div class="relative z-10 my-10">
        <h1 class="text-4xl font-extrabold leading-tight slide-up">Multi-Branch POS &<br/>Warehouse System</h1>
        <p class="text-emerald-50/90 mt-4 max-w-md slide-up stagger-1">Fast checkout with barcode scanning, Cash & QRIS payment, real-time synced inventory across all stores.</p>
        <div class="mt-8 grid grid-cols-2 gap-3 max-w-md slide-up stagger-2">
          ${['Scan Barcode < 1s','Cash & QRIS','Sinkron Real-time','Bon & Invoice','Laporan Harian','Multi-Toko'].map(f=>`<div class="bg-white/10 rounded-lg px-3 py-2 text-sm backdrop-blur hover:bg-white/20 transition-colors">${f}</div>`).join('')}
        </div>
      </div>
      <div class="relative z-10 text-emerald-100/60 text-xs">v1.0 · Joshua Setiawan · ${dstr()}</div>
    </div>
    <div class="bg-white p-8 lg:p-12 flex items-center relative overflow-hidden">
      <div class="absolute bottom-0 right-0 w-64 h-64 bg-brand-50 rounded-full blur-3xl"></div>
      <div class="w-full max-w-md mx-auto relative z-10">
        <h2 class="text-2xl font-bold text-slate-800 fade-in">Sign In</h2>
        <p class="text-slate-500 text-sm mt-1 fade-in stagger-1">Select a demo account to try modules based on your role.</p>
        <div class="mt-5 fade-in stagger-2">
          <label class="text-xs font-semibold text-slate-600 uppercase tracking-wide">Select User</label>
          <div class="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">${userCards}</div>
        </div>
        <div class="mt-4 fade-in stagger-3">
          <label class="text-xs font-semibold text-slate-600 uppercase tracking-wide">Password</label>
          <input id="login-pass" type="password" value="demo" class="mt-1 w-full border-2 border-slate-200 rounded-xl px-3 py-2.5 focus:border-brand-400 focus:ring-0 outline-none transition-all bg-slate-50 focus:bg-white" placeholder="Password"/>
        </div>
        <div id="login-store-hint" class="mt-3 text-xs text-slate-500 fade-in stagger-4"></div>
        <button id="login-btn" class="mt-5 w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl py-3 transition-all duration-200 btn-press shadow-[0_4px_12px_rgba(16,185,129,.3)] hover:shadow-[0_6px_20px_rgba(16,185,129,.35)] disabled:opacity-50 fade-in stagger-4">Sign In</button>
        <div class="mt-4 flex gap-2 fade-in stagger-5">
          <button id="restore-btn" class="flex-1 border-2 border-dashed border-slate-200 text-slate-500 rounded-xl py-2 text-sm hover:bg-slate-50 hover:border-brand-300 transition-all">Restore Backup</button>
          <input id="restore-input" type="file" accept=".json" class="hidden"/>
        </div>
        <div class="mt-4 text-[11px] text-slate-400 bg-slate-50 rounded-xl p-3 border border-slate-100 fade-in stagger-5">
          <b class="text-slate-500">Sample barcodes for scanning:</b><br/>
          HemoHIM <code class="font-mono bg-white px-1 rounded">8991002001017</code> · Vitamin C <code class="font-mono bg-white px-1 rounded">8991002001024</code> · Skincare Set <code class="font-mono bg-white px-1 rounded">8991002001093</code>
        </div>
      </div>
    </div>
  </div>`;
}

function bindLogin(){
  state._selUser = state._selUser || null;
  const updateHint = ()=>{
    const u = DB.users.find(x=>x.id===state._selUser);
    const h=document.getElementById('login-store-hint');
    if(!u){ h.textContent='Select a user above to continue.'; return; }
    const sn = u.store==='ALL' ? 'All Stores (can switch)' : storeById(u.store).name;
    h.innerHTML = `Assigned store: <b class="text-slate-700">${esc(sn)}</b>`;
  };
  updateHint();
  document.querySelectorAll('.login-user').forEach(b=>{
    b.addEventListener('click',()=>{ state._selUser=b.dataset.user; render(); });
  });
  document.getElementById('login-btn').addEventListener('click',()=>{
    if(!state._selUser){ toast('Select a user first','warn'); return; }
    const u = DB.users.find(x=>x.id===state._selUser);
    state.user = u;
    persistUser(u);
    if(u.role==='Admin'||u.role==='Manajer Regional'){ state.store='ALL'; state.invStore='ST01'; }
    else { state.store=u.store||'ST01'; state.invStore=u.store||'ST01'; }
    state.page = u.role==='Kasir' ? 'pos' : (u.role==='Gudang' ? 'inventory' : 'dashboard');
    state.cart = [];
    toast('Welcome, '+u.name,'success');
    audit('LOGIN', u.name+' ('+u.role+') logged in');
    render();
  });
  const ri=document.getElementById('restore-input');
  document.getElementById('restore-btn').addEventListener('click',()=>ri.click());
  ri.addEventListener('change',e=>{ if(e.target.files[0]) importBackup(e.target.files[0]); });
}

function persistUser(u){
  try { localStorage.setItem('kasirku_user', JSON.stringify(u)); } catch(e){}
}
function clearPersistedUser(){
  try { localStorage.removeItem('kasirku_user'); } catch(e){}
}

function shellView(){
  const u = state.user;
  const navItems = NAV.filter(n=>n.roles.includes(u.role)).map(n=>`
    <button data-nav="${n.id}" class="nav-item w-full flex items-center gap-3 px-4 py-2.5 text-slate-300 hover:bg-white/5 hover:text-white border-l-2 border-transparent transition ${state.page===n.id?'active':''}">
      ${iconSVG(n.icon,'w-5 h-5')}<span class="text-sm font-medium">${n.label}</span>
    </button>`).join('');
  const storeSelect = canAllStores() ? `
    <select id="store-select" class="bg-white border rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-brand-300">
      <option value="ALL" ${state.store==='ALL'?'selected':''}>All Stores</option>
      ${DB.stores.map(s=>`<option value="${s.id}" ${state.store===s.id?'selected':''}>${esc(shortStore(s.id))}</option>`).join('')}
    </select>` : `<span class="hidden sm:inline-flex items-center gap-1.5 bg-white border rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700">${esc(shortStore(state.store))}</span>`;
  const title = (NAV.find(n=>n.id===state.page)||{}).label || 'Dashboard';
  return `
  <div class="flex h-screen overflow-hidden bg-slate-100">
    <aside id="sidebar" class="${state.sidebarOpen?'translate-x-0':'-translate-x-full'} lg:translate-x-0 fixed lg:static z-40 h-full w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 ease-out">
      <div class="p-4 flex items-center gap-3 border-b border-white/10 shrink-0">
        <div class="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-emerald-400 font-extrabold text-sm">
          K
        </div>
        <div><div class="font-extrabold tracking-tight">Kasirku</div><div class="text-[10px] text-emerald-300/70 -mt-0.5">Multi-Store System</div></div>
      </div>
      <nav class="flex-1 py-3 overflow-y-auto">${navItems}</nav>
      <div class="p-3 border-t border-white/10 text-[11px] text-slate-500">Kasirku v1.0<br/>by Joshua Setiawan · ${dstr()}</div>
    </aside>
    ${state.sidebarOpen?'<div id="sidebar-overlay" class="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 lg:hidden fade-in"></div>':''}
    <div class="flex-1 flex flex-col min-w-0">
      <header class="h-16 bg-white/80 glass border-b border-slate-200/60 flex items-center gap-3 px-4 lg:px-6 shrink-0">
        <button id="menu-btn" class="lg:hidden text-slate-500 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-100 transition-all">${iconSVG('menu')}</button>
        <h1 class="text-lg font-bold text-slate-800">${esc(title)}</h1>
        <div class="ml-auto flex items-center gap-3">
          ${storeSelect}
          <span class="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50/80 px-2.5 py-1.5 rounded-full border border-emerald-200/50"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-subtle"></span>Online</span>
          <div class="flex items-center gap-2 pl-3 border-l border-slate-200">
            <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-400 to-emerald-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">${esc(u.name.charAt(0))}</div>
            <div class="hidden sm:block leading-tight">
              <div class="text-sm font-semibold text-slate-800">${esc(u.name)}</div>
              <div class="text-[11px] text-slate-500">${esc(u.role)}</div>
            </div>
          </div>
          <button id="logout-btn" class="text-slate-400 hover:text-rose-500 p-2 rounded-xl hover:bg-rose-50 transition-all" title="Logout">${iconSVG('logout')}</button>
        </div>
      </header>
      <main id="page" class="flex-1 overflow-y-auto p-4 lg:p-6"></main>
    </div>
  </div>`;
}

function bindShell(){
  document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>{ state.page=b.dataset.nav; state.sidebarOpen=false; render(); }));
  const ss=document.getElementById('store-select'); if(ss) ss.addEventListener('change',e=>{ state.store=e.target.value; renderPage(); });
  document.getElementById('logout-btn').addEventListener('click',()=>{ state.user=null; state._selUser=null; clearPersistedUser(); render(); });
  const mb=document.getElementById('menu-btn'); if(mb) mb.addEventListener('click',()=>{ state.sidebarOpen=!state.sidebarOpen; render(); });
  const ov=document.getElementById('sidebar-overlay'); if(ov) ov.addEventListener('click',()=>{ state.sidebarOpen=false; render(); });
}

function renderPage(){
  clearCharts();
  if(state.page !== 'pos') stopCamera();
  const p=document.getElementById('page'); if(!p) return;
  switch(state.page){
    case 'dashboard': p.innerHTML=dashboardView(); bindDashboard(); break;
    case 'pos': p.innerHTML=posView(); bindPOS(); break;
    case 'inventory': p.innerHTML=inventoryView(); bindInventory(); break;
    case 'reports': p.innerHTML=reportsView(); bindReports(); break;
    case 'riwayat': p.innerHTML=riwayatView(); bindRiwayat(); break;
    case 'users': p.innerHTML=usersView(); bindUsers(); break;
    default: p.innerHTML=dashboardView(); bindDashboard();
  }
  p.classList.remove('fade-in'); void p.offsetWidth; p.classList.add('fade-in');
}

// INIT
(async () => {
  const lsOk = loadFromLocal();
  if (!lsOk || !DB.stores.length) {
    DB.stores = DEFAULT_STORES;
    DB.products = DEFAULT_PRODUCTS;
    DB.users = DEFAULT_USERS;
  }
  try {
    await API.loadAll();
    console.log('Data loaded from server (Supabase)');
  } catch(e){
    console.log('Server unavailable, using local data');
  }
  try {
    const saved = localStorage.getItem('kasirku_user');
    if (saved) {
      const u = JSON.parse(saved);
      if (DB.users.find(x => x.id === u.id)) {
        state.user = u;
        if(u.role==='Admin'||u.role==='Manajer Regional'){ state.store='ALL'; state.invStore='ST01'; }
        else { state.store=u.store||'ST01'; state.invStore=u.store||'ST01'; }
        state.page = u.role==='Kasir' ? 'pos' : (u.role==='Gudang' ? 'inventory' : 'dashboard');
      }
    }
  } catch(e){}
  render();
})();
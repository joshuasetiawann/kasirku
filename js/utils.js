function dstr(d){ d=d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function tstr(d){ d=d||new Date(); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
function dtstr(d){ d=d||new Date(); return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()+' '+tstr(d); }
function idr(n){ return 'Rp '+Math.round(n||0).toLocaleString('id-ID'); }
function padL(s,w){ s=String(s); while(s.length<w) s=' '+s; return s; }
function padR(s,w){ s=String(s); while(s.length<w) s=s+' '; return s; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function storeById(id){ return DB.stores.find(s=>s.id===id); }
function prodById(id){ return DB.products.find(p=>p.id===id); }
function shortStore(id){ const s=storeById(id); return s? s.name.replace('Atomy ','') : id; }
function getStock(pid, sid){ const m=DB.inventory[sid]; return m&&m[pid]?m[pid]:{qty:0,reorder:10}; }
function setStock(pid,sid,qty){ if(!DB.inventory[sid]) DB.inventory[sid]={}; const cur=DB.inventory[sid][pid]||{reorder:10}; DB.inventory[sid][pid]={...cur,qty}; }
function decStock(pid,sid,q){ const s=getStock(pid,sid); setStock(pid,sid,Math.max(0,s.qty-q)); }
function incStock(pid,sid,q){ const s=getStock(pid,sid); setStock(pid,sid,s.qty+q); }
function scopeStores(){ return state.store==='ALL'?DB.stores.map(s=>s.id):[state.store]; }
function canAllStores(){ return state.user&&(state.user.role==='Admin'||state.user.role==='Manajer Regional'); }
function hasPerm(id){ const n=NAV.find(x=>x.id===id); return n&&n.roles.includes(state.user.role); }
function stockStatus(qty,reorder){ return qty<=0?'OUT':(qty<=reorder?'LOW':'OK'); }
function sid2name(id){ return shortStore(id); }
function workingStore(){ return state.store==='ALL'?state.invStore:state.store; }
function todayTxns(stores){ const t=dstr(); return DB.transactions.filter(x=>dstr(x.date)===t&&stores.includes(x.storeId)&&x.status!=='VOIDED'); }

function audit(action, detail){
  DB.auditLog.push({ time:new Date(), user:state.user?.name||'system', action, detail });
}

function saveToLocal(){
  try {
    const data = { inventory:DB.inventory, transactions:DB.transactions, movements:DB.movements, auditLog:DB.auditLog, seq:DB.seq };
    localStorage.setItem('atomy_pos_data', JSON.stringify(data));
  } catch(e){}
}

function fixDates(arr, fields){
  arr.forEach(x=>{ fields.forEach(f=>{ if(x[f] && typeof x[f]==='string') x[f]=new Date(x[f]); }); });
}

function loadFromLocal(){
  try {
    const raw = localStorage.getItem('atomy_pos_data');
    if(!raw || raw === '{}'){ localStorage.removeItem('atomy_pos_data'); return false; }
    const data = JSON.parse(raw);
    if(!data.transactions?.length && !data.movements?.length && !Object.keys(data.inventory||{}).length){
      localStorage.removeItem('atomy_pos_data'); return false;
    }
    Object.assign(DB.inventory, data.inventory||{});
    fixDates(data.transactions||[], ['date']); DB.transactions.push(...(data.transactions||[]));
    fixDates(data.movements||[], ['date','receivedAt']); DB.movements.push(...(data.movements||[]));
    DB.auditLog.push(...(data.auditLog||[]));
    if(data.seq) Object.assign(DB.seq, data.seq);
    return true;
  } catch(e){ localStorage.removeItem('atomy_pos_data'); return false; }
}

function exportBackup(){
  const data = { exportDate:new Date(), stores:DB.stores, products:DB.products, inventory:DB.inventory, users:DB.users, transactions:DB.transactions, movements:DB.movements, auditLog:DB.auditLog, seq:DB.seq };
  const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
  const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='atomy_backup_'+dstr()+'.json'; a.click();
  toast('Backup database berhasil diunduh','success');
  audit('EXPORT_BACKUP', 'Database diekspor');
}

function importBackup(file){
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if(!data.stores||!data.products) throw 'Invalid backup';
      DB.inventory = data.inventory;
      DB.transactions = data.transactions||[];
      DB.movements = data.movements||[];
      DB.auditLog = data.auditLog||[];
      DB.seq = data.seq||{txn:1000,bon:0,inv:1};
      toast('Backup dipulihkan: '+data.transactions.length+' transaksi','success');
      render();
    } catch(err){ toast('Gagal memulihkan backup: format tidak valid','error'); }
  };
  reader.readAsText(file);
}
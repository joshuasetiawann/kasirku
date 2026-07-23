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
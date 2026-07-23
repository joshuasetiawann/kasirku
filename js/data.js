const CAT_ICON = {
  'Suplemen':'<span class="inline-flex items-center justify-center w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 text-xs font-bold">S</span>',
  'Skincare':'<span class="inline-flex items-center justify-center w-6 h-6 rounded-md bg-rose-100 text-rose-700 text-xs font-bold">K</span>',
  'FMCG':'<span class="inline-flex items-center justify-center w-6 h-6 rounded-md bg-sky-100 text-sky-700 text-xs font-bold">F</span>'
};
const CAT_COLOR = { 'Suplemen':'emerald', 'Skincare':'rose', 'FMCG':'sky' };

const ROLE_DESC = {
  'Kasir':'Process sales, print receipts, view own history',
  'Gudang':'Stock in, transfers, stock adjustments',
  'Manajer Toko':'Full store access + daily reports',
  'Manajer Regional':'Monitor all branches & reports',
  'Admin':'System settings & user management',
};
const ROLE_ICON = {
  'Kasir':'<span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold">KS</span>',
  'Gudang':'<span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-sky-100 text-sky-700 text-xs font-bold">GD</span>',
  'Manajer Toko':'<span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 text-amber-700 text-xs font-bold">MT</span>',
  'Manajer Regional':'<span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 text-purple-700 text-xs font-bold">MR</span>',
  'Admin':'<span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">AD</span>'
};

const DB = { stores:[], products:[], inventory:{}, users:[], transactions:[], movements:[], auditLog:[], seq:{ txn:1000, bon:0, inv:1 } };
const DEFAULT_STORES = [];
const DEFAULT_PRODUCTS = [];
const DEFAULT_USERS = [
  { id:'U1', username:'admin', name:'Admin', role:'Admin', store:'ALL' },
];

const NAV = [
  { id:'dashboard', label:'Dashboard', icon:'grid', roles:['Kasir','Gudang','Manajer Toko','Manajer Regional','Admin'] },
  { id:'pos',       label:'POS', icon:'cart', roles:['Kasir','Manajer Toko','Admin'] },
  { id:'inventory', label:'Inventory', icon:'box',  roles:['Gudang','Manajer Toko','Manajer Regional','Admin'] },
  { id:'reports',   label:'Reports',   icon:'chart',roles:['Manajer Toko','Manajer Regional','Admin'] },
  { id:'riwayat',   label:'History',   icon:'list', roles:['Kasir','Manajer Toko','Manajer Regional','Admin'] },
  { id:'users',     label:'Users',  icon:'users',roles:['Admin'] },
];

const state = {
  user: null, store: 'ST01', invStore: 'ST01',
  page: 'dashboard', invTab: 'stok', repTab: 'penjualan',
  cart: [], posCat: 'All', posSearch: '', sidebarOpen: false,
};

const LOGO = null;

function fmtTxnNo(){ DB.seq.txn++; return 'TXN'+String(DB.seq.txn).padStart(6,'0'); }
function fmtBonNo(){ DB.seq.bon++; return 'BON-'+dstr()+'-'+String(DB.seq.bon).padStart(3,'0'); }
function fmtInvNo(){ DB.seq.inv++; return 'IN-'+dstr().replace(/-/g,'')+'-'+String(DB.seq.inv).padStart(3,'0'); }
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
const DEFAULT_STORES = [
  { id:'ST01', name:'Atomy Jakarta - Store 1', location:'Jl. Sudirman No.12, Jakarta', phone:'021-555-0101' },
  { id:'ST02', name:'Atomy Bandung - Store 2', location:'Jl. Asia Afrika No.88, Bandung', phone:'022-555-0202' },
  { id:'ST03', name:'Atomy Surabaya - Store 3', location:'Jl. Tunjungan No.45, Surabaya', phone:'031-555-0303' },
];
const DEFAULT_PRODUCTS = [
  { id:'P01', sku:'AT-001', barcode:'8991002001017', name:'HemoHIM (3-Box Set)', category:'Suplemen', price:450000, cost:315000, supplier:'Atomy HQ Korea', unit:'set' },
  { id:'P02', sku:'AT-002', barcode:'8991002001024', name:'Vitamin C 1000mg (60 tabs)', category:'Suplemen', price:150000, cost:95000, supplier:'Atomy HQ Korea', unit:'box' },
  { id:'P03', sku:'AT-003', barcode:'8991002001031', name:'Calcium & Magnesium', category:'Suplemen', price:185000, cost:120000, supplier:'Atomy HQ Korea', unit:'box' },
  { id:'P04', sku:'AT-004', barcode:'8991002001048', name:'Omega-3 Gold', category:'Suplemen', price:210000, cost:140000, supplier:'Atomy HQ Korea', unit:'box' },
  { id:'P05', sku:'AT-005', barcode:'8991002001055', name:'Probiotics Powder', category:'Suplemen', price:265000, cost:180000, supplier:'Atomy HQ Korea', unit:'box' },
  { id:'P06', sku:'AT-006', barcode:'8991002001062', name:'Collagen Peptide', category:'Suplemen', price:320000, cost:210000, supplier:'Atomy HQ Korea', unit:'box' },
  { id:'P07', sku:'AT-007', barcode:'8991002001079', name:'Toothpaste 3-Pack', category:'FMCG', price:65000, cost:38000, supplier:'Atomy HQ Korea', unit:'pack' },
  { id:'P08', sku:'AT-008', barcode:'8991002001086', name:'Shampoo 500ml', category:'FMCG', price:95000, cost:55000, supplier:'Atomy HQ Korea', unit:'bottle' },
  { id:'P09', sku:'AT-009', barcode:'8991002001093', name:'Famous 6 Skincare Set', category:'Skincare', price:1250000, cost:850000, supplier:'Atomy HQ Korea', unit:'set' },
  { id:'P10', sku:'AT-010', barcode:'8991002001109', name:'Sunscreen SPF50', category:'Skincare', price:180000, cost:115000, supplier:'Atomy HQ Korea', unit:'tube' },
  { id:'P11', sku:'AT-011', barcode:'8991002001116', name:'Absolute Night Care', category:'Skincare', price:950000, cost:640000, supplier:'Atomy HQ Korea', unit:'set' },
  { id:'P12', sku:'AT-012', barcode:'8991002001123', name:'Body Wash & Lotion Set', category:'FMCG', price:120000, cost:70000, supplier:'Atomy HQ Korea', unit:'set' },
];
const DEFAULT_USERS = [
  { id:'U1', username:'budi', name:'Budi Santoso', role:'Kasir', store:'ST01' },
  { id:'U2', username:'rina', name:'Rina Wijaya', role:'Kasir', store:'ST02' },
  { id:'U3', username:'dewi', name:'Dewi Lestari', role:'Kasir', store:'ST03' },
  { id:'U4', username:'andi', name:'Andi Prasetyo', role:'Gudang', store:'ST01' },
  { id:'U5', username:'sari', name:'Sari Rahayu', role:'Manajer Toko', store:'ST01' },
  { id:'U6', username:'regional', name:'Hendra Gunawan', role:'Manajer Regional', store:'ALL' },
  { id:'U7', username:'admin', name:'Administrator', role:'Admin', store:'ALL' },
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
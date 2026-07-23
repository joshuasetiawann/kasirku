const fs = require('fs');
const path = require('path');
const supabase = require('./supabase');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');
let localDb = null;

function ensureDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function loadLocal() {
  if (localDb) return localDb;
  ensureDir();
  if (fs.existsSync(DB_PATH)) {
    try { localDb = JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); } catch (e) { localDb = null; }
  }
  if (!localDb) {
    localDb = { stores: [], products: [], users: [], inventory: {}, transactions: [], movements: [], auditLog: [] };
  }
  return localDb;
}

function saveLocal() {
  ensureDir();
  fs.writeFileSync(DB_PATH, JSON.stringify(localDb, null, 2));
}

async function query(table, filter = {}) {
  const db = loadLocal();
  let rows = db[table] || [];
  for (const [k, v] of Object.entries(filter)) rows = rows.filter(r => r[k] === v);
  return rows;
}

async function queryById(table, id) {
  const db = loadLocal();
  return (db[table] || []).find(r => r.id === id) || null;
}

async function insert(table, row) {
  const db = loadLocal();
  if (!db[table]) db[table] = [];
  db[table].push({ ...row });
  saveLocal();
  return row;
}

async function upsert(table, rows, key = 'id') {
  const db = loadLocal();
  if (!db[table]) db[table] = [];
  for (const row of rows) {
    const idx = db[table].findIndex(r => r[key] === row[key]);
    if (idx >= 0) db[table][idx] = { ...db[table][idx], ...row };
    else db[table].push({ ...row });
  }
  saveLocal();
  return rows;
}

async function update(table, id, changes) {
  const db = loadLocal();
  const idx = (db[table] || []).findIndex(r => r.id === id);
  if (idx < 0) return null;
  db[table][idx] = { ...db[table][idx], ...changes };
  saveLocal();
  return db[table][idx];
}

async function del(table, id) {
  const db = loadLocal();
  if (!db[table]) return false;
  const idx = db[table].findIndex(r => r.id === id);
  if (idx < 0) return false;
  db[table].splice(idx, 1);
  saveLocal();
  return true;
}

module.exports = { loadLocal, saveLocal, query, queryById, insert, upsert, update, del };
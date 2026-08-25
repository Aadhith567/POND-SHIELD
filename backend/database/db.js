/**
 * POND-SHIELD data layer
 * -----------------------
 * Prototype storage engine. Reads/writes a single JSON file on disk so the
 * whole app runs locally with zero external database installation.
 *
 * WHY NOT A REAL SQLITE FILE?
 * The prototype intentionally keeps persistence dependency-free (no native
 * modules to compile) so `npm install && npm run dev` works on any machine.
 * Every read/write goes through the table-based API below (get/insert/
 * update/remove), which mirrors how a SQL layer (e.g. better-sqlite3 /
 * Postgres) would be used. Swapping the engine later means re-implementing
 * this same interface (getAll/getById/insert/update/remove) backed by real
 * SQL queries -- nothing above this file (routes/controllers/services)
 * needs to change.
 */

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'pondshield.json');
const SEED_FILE = path.join(__dirname, 'seed.json');

function loadRaw() {
  if (!fs.existsSync(DB_FILE)) {
    const seed = fs.existsSync(SEED_FILE)
      ? JSON.parse(fs.readFileSync(SEED_FILE, 'utf-8'))
      : {};
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function saveRaw(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

let cache = loadRaw();

function persist() {
  saveRaw(cache);
}

function table(name) {
  if (!cache[name]) cache[name] = [];
  return {
    getAll: (filterFn) => {
      const rows = cache[name];
      return filterFn ? rows.filter(filterFn) : [...rows];
    },
    getById: (id, idField = 'id') => cache[name].find((r) => r[idField] === id),
    insert: (row) => {
      cache[name].push(row);
      persist();
      return row;
    },
    update: (id, patch, idField = 'id') => {
      const idx = cache[name].findIndex((r) => r[idField] === id);
      if (idx === -1) return null;
      cache[name][idx] = { ...cache[name][idx], ...patch };
      persist();
      return cache[name][idx];
    },
    remove: (id, idField = 'id') => {
      const before = cache[name].length;
      cache[name] = cache[name].filter((r) => r[idField] !== id);
      persist();
      return cache[name].length < before;
    },
    replaceAll: (rows) => {
      cache[name] = rows;
      persist();
    },
  };
}

function resetDatabase(seedData) {
  cache = seedData;
  persist();
}

module.exports = { table, resetDatabase, DB_FILE };

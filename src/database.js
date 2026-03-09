/**
 * =============================================================================
 * BANCO DE DADOS — SQLite via sql.js
 * Sem instalação de servidor. Arquivo .db criado automaticamente.
 * Tabelas conforme especificação do desafio:
 *   Order: orderId, value, creationDate
 *   Items: orderId, productId, quantity, price
 * =============================================================================
 */
const fs   = require('fs');
const path = require('path');

async function createDatabase(dbPath) {
  const initSqlJs = require('sql.js');
  const SQL       = await initSqlJs();
  const resolved  = path.resolve(dbPath);

  // Carrega banco existente ou cria novo
  const db = fs.existsSync(resolved)
    ? new SQL.Database(fs.readFileSync(resolved))
    : new SQL.Database();

  // Persiste o estado em memória para o disco após cada escrita
  function save() {
    fs.writeFileSync(resolved, Buffer.from(db.export()));
  }

  // Helpers internos
  function run(sql, params = []) {
    db.run(sql, params);
    save();
  }

  function get(sql, params = []) {
    const stmt   = db.prepare(sql);
    const result = stmt.getAsObject(params);
    stmt.free();
    return Object.keys(result).length === 0 ? null : result;
  }

  function all(sql, params = []) {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
  }

  // Cria tabelas conforme especificação do desafio
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      username     TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      orderId      TEXT PRIMARY KEY,
      value        REAL NOT NULL,
      creationDate TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS items (
      orderId   TEXT    NOT NULL,
      productId INTEGER NOT NULL,
      quantity  INTEGER NOT NULL,
      price     REAL    NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders(orderId)
    );
  `);
  save();

  return { run, get, all };
}

module.exports = createDatabase;

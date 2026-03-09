/**
 * Módulo de configuração do banco de dados SQLite (via sql.js).
 * O banco é armazenado como arquivo .db no disco e carregado em memória.
 * Não requer instalação de servidor — funciona direto após npm install.
 */
const path = require('path');
const fs   = require('fs');

/**
 * Inicializa o banco de dados SQLite.
 * Cria as tabelas conforme especificado no desafio se ainda não existirem.
 * @param {string} dbPath - Caminho do arquivo .db no disco
 * @returns {{ db, persist }} instância do banco e função de persistência
 */
async function createDb(dbPath) {
  const initSqlJs = require('sql.js');
  const resolved  = path.resolve(dbPath);
  const SQL       = await initSqlJs();

  // Carrega banco existente do disco ou cria um novo
  const db = fs.existsSync(resolved)
    ? new SQL.Database(fs.readFileSync(resolved))
    : new SQL.Database();

  /**
   * Persiste o estado atual do banco em memória para o arquivo no disco.
   * Deve ser chamada após toda operação de escrita (INSERT, UPDATE, DELETE).
   */
  function persist() {
    fs.writeFileSync(resolved, Buffer.from(db.export()));
  }

  // Criação das tabelas conforme estrutura definida no desafio
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      username     TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL
    );

    -- Tabela: Order
    CREATE TABLE IF NOT EXISTS orders (
      orderId      TEXT PRIMARY KEY,
      value        REAL NOT NULL,
      creationDate TEXT NOT NULL
    );

    -- Tabela: Items (sem PK autoincrement — somente as colunas do desafio)
    CREATE TABLE IF NOT EXISTS items (
      orderId   TEXT NOT NULL,
      productId INTEGER NOT NULL,
      quantity  INTEGER NOT NULL,
      price     REAL NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders(orderId)
    );
  `);

  persist();
  return { db, persist };
}

module.exports = createDb;

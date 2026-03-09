const IUserRepository = require('../../domain/auth/IUserRepository');
const User            = require('../../domain/auth/User');

class SQLiteUserRepository extends IUserRepository {
  constructor(db, persist) {
    super();
    this.db      = db;
    this.persist = persist;
  }

  _run(sql, params = []) {
    this.db.run(sql, params);
    this.persist();
  }

  // Usa exec() que retorna [{columns, values}] — API mais confiável do sql.js
  _queryOne(sql, params = []) {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    if (!stmt.step()) {
      stmt.free();
      return null; // nenhuma linha encontrada
    }
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }

  _queryAll(sql, params = []) {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
  }

  async save(user) {
    this._run(
      'INSERT INTO users (username, passwordHash) VALUES (?, ?)',
      [user.username, user.passwordHash]
    );
  }

  async findByUsername(username) {
    const row = this._queryOne(
      'SELECT id, username, passwordHash FROM users WHERE username = ?',
      [username]
    );
    if (!row) return null;
    return new User({ id: row.id, username: row.username, passwordHash: row.passwordHash });
  }

  async findAll() {
    return this._queryAll('SELECT id, username, passwordHash FROM users');
  }
}

module.exports = SQLiteUserRepository;

/**
 * Repositório de pedidos — SQLite via sql.js.
 */
const IOrderRepository = require('../../domain/order/IOrderRepository');
const Order            = require('../../domain/order/Order');

class SQLiteOrderRepository extends IOrderRepository {
  constructor(db, persist) {
    super();
    this.db      = db;
    this.persist = persist;
  }

  _run(sql, params = []) {
    this.db.run(sql, params);
    this.persist();
  }

  _queryOne(sql, params = []) {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    if (!stmt.step()) { stmt.free(); return null; }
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

  async save(order) {
    const o = order.toJSON();
    this._run(
      'INSERT INTO orders (orderId, value, creationDate) VALUES (?, ?, ?)',
      [o.orderId, o.value, o.creationDate]
    );
    o.items.forEach(i =>
      this._run(
        'INSERT INTO items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)',
        [o.orderId, i.productId, i.quantity, i.price]
      )
    );
  }

  async findById(orderId) {
    const row = this._queryOne('SELECT * FROM orders WHERE orderId = ?', [orderId]);
    if (!row) return null;
    const items = this._queryAll(
      'SELECT productId, quantity, price FROM items WHERE orderId = ?',
      [orderId]
    );
    return new Order({ ...row, items });
  }

  /**
   * Retorna pedidos paginados + total de registros.
   * @param {{ limit: number, offset: number }}
   * @returns {{ data: object[], total: number }}
   */
  async findAll({ limit = 10, offset = 0 } = {}) {
    // Total de registros para calcular totalPages no use case
    const countRow = this._queryOne('SELECT COUNT(*) as total FROM orders');
    const total    = countRow ? countRow.total : 0;

    const rows = this._queryAll(
      'SELECT * FROM orders LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const data = rows.map(row => {
      const items = this._queryAll(
        'SELECT productId, quantity, price FROM items WHERE orderId = ?',
        [row.orderId]
      );
      return new Order({ ...row, items }).toJSON();
    });

    return { data, total };
  }

  async update(order) {
    const o = order.toJSON();
    this._run(
      'UPDATE orders SET value = ?, creationDate = ? WHERE orderId = ?',
      [o.value, o.creationDate, o.orderId]
    );
    this._run('DELETE FROM items WHERE orderId = ?', [o.orderId]);
    o.items.forEach(i =>
      this._run(
        'INSERT INTO items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)',
        [o.orderId, i.productId, i.quantity, i.price]
      )
    );
  }

  async delete(orderId) {
    this._run('DELETE FROM items WHERE orderId = ?', [orderId]);
    this._run('DELETE FROM orders WHERE orderId = ?', [orderId]);
  }

  async exists(orderId) {
    const row = this._queryOne('SELECT orderId FROM orders WHERE orderId = ?', [orderId]);
    return row !== null;
  }
}

module.exports = SQLiteOrderRepository;

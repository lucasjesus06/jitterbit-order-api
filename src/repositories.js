/**
 * =============================================================================
 * REPOSITÓRIOS — acesso ao banco de dados
 * Isolam a lógica de persistência do restante da aplicação.
 * =============================================================================
 */

class OrderRepository {
  constructor(db) { this.db = db; }

  save({ orderId, value, creationDate, items }) {
    this.db.run(
      'INSERT INTO orders (orderId, value, creationDate) VALUES (?, ?, ?)',
      [orderId, value, creationDate]
    );
    items.forEach(i =>
      this.db.run(
        'INSERT INTO items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, i.productId, i.quantity, i.price]
      )
    );
  }

  findById(orderId) {
    const order = this.db.get('SELECT * FROM orders WHERE orderId = ?', [orderId]);
    if (!order) return null;
    order.items = this.db.all(
      'SELECT productId, quantity, price FROM items WHERE orderId = ?',
      [orderId]
    );
    return order;
  }

  findAll() {
    return this.db.all('SELECT * FROM orders').map(order => {
      order.items = this.db.all(
        'SELECT productId, quantity, price FROM items WHERE orderId = ?',
        [order.orderId]
      );
      return order;
    });
  }

  update({ orderId, value, creationDate, items }) {
    this.db.run(
      'UPDATE orders SET value = ?, creationDate = ? WHERE orderId = ?',
      [value, creationDate, orderId]
    );
    this.db.run('DELETE FROM items WHERE orderId = ?', [orderId]);
    items.forEach(i =>
      this.db.run(
        'INSERT INTO items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, i.productId, i.quantity, i.price]
      )
    );
  }

  delete(orderId) {
    this.db.run('DELETE FROM items  WHERE orderId = ?', [orderId]);
    this.db.run('DELETE FROM orders WHERE orderId = ?', [orderId]);
  }

  exists(orderId) {
    return !!this.db.get('SELECT orderId FROM orders WHERE orderId = ?', [orderId]);
  }
}

class UserRepository {
  constructor(db) { this.db = db; }

  save(username, passwordHash) {
    this.db.run(
      'INSERT INTO users (username, passwordHash) VALUES (?, ?)',
      [username, passwordHash]
    );
  }

  findByUsername(username) {
    return this.db.get('SELECT * FROM users WHERE username = ?', [username]);
  }

  findAll() {
    return this.db.all('SELECT id, username, passwordHash FROM users');
  }
}

module.exports = { OrderRepository, UserRepository };

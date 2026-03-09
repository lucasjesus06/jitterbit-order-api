/**
 * Repositório de usuários em memória para testes.
 */
class MockUserRepository {
  constructor() { this.users = new Map(); }

  async save(user)                  { this.users.set(user.username, user); }
  async findByUsername(username)    { return this.users.get(username) || null; }
  async findAll()                   { return Array.from(this.users.values()); }
}

module.exports = MockUserRepository;

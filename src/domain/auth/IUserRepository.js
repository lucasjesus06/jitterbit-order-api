class IUserRepository {
  async save(user)               { throw new Error('Not implemented'); }
  async findByUsername(username) { throw new Error('Not implemented'); }
}

module.exports = IUserRepository;

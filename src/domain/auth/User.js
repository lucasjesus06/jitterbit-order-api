const AppError = require('../shared/AppError');

class User {
  constructor({ id, username, passwordHash }) {
    if (!username)      throw new AppError('username é obrigatório.');
    if (!passwordHash)  throw new AppError('passwordHash é obrigatório.');
    this.id           = id;
    this.username     = username;
    this.passwordHash = passwordHash;
  }
}

module.exports = User;

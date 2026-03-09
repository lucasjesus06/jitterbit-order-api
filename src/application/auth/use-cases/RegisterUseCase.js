const bcrypt   = require('bcryptjs');
const User     = require('../../../domain/auth/User');
const AppError = require('../../../domain/shared/AppError');

class RegisterUseCase {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async execute({ username, password }) {
    if (!username || !password)
      throw new AppError('username e password são obrigatórios.');

    const existing = await this.userRepository.findByUsername(username);
    if (existing) throw new AppError('Usuário já existe.', 409);

    const passwordHash = await bcrypt.hash(password, 10);
    await this.userRepository.save(new User({ username, passwordHash }));
    return { mensagem: 'Usuário criado com sucesso.' };
  }
}

module.exports = RegisterUseCase;

/**
 * Use Case: Login de Usuário
 * Valida as credenciais e retorna um token JWT assinado.
 */
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const AppError = require('../../../domain/shared/AppError');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../../../infrastructure/config');

class LoginUseCase {
  /** @param {IUserRepository} userRepository */
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  /**
   * @param {{ username: string, password: string }} param0
   * @returns {{ token: string }} Token JWT
   * @throws {AppError} 401 com mensagem genérica para não revelar qual campo está errado
   */
  async execute({ username, password }) {
    if (!username || !password)
      throw new AppError('username e password são obrigatórios.');

    const user = await this.userRepository.findByUsername(username);

    // Mensagem genérica intencional — não revela se o usuário existe ou não
    if (!user) throw new AppError('Credenciais inválidas.', 401);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError('Credenciais inválidas.', 401);

    // Payload mínimo: sub (id do usuário) + username
    const token = jwt.sign(
      { sub: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return { token };
  }
}

module.exports = LoginUseCase;

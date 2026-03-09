/**
 * Classe de erro de aplicação.
 * Permite diferenciar erros esperados (validação, negócio)
 * de erros inesperados (500) no middleware de tratamento de erros.
 */
class AppError extends Error {
  /**
   * @param {string} message    - Mensagem descritiva do erro
   * @param {number} statusCode - Código HTTP a ser retornado (padrão: 400)
   */
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name       = 'AppError';
  }
}

module.exports = AppError;

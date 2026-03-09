/**
 * Middleware global de tratamento de erros.
 *
 * Centraliza o tratamento de TODAS as exceções da aplicação:
 *   - AppError        → erros esperados de negócio/validação (4xx)
 *   - SyntaxError     → body JSON malformado enviado pelo cliente (400)
 *   - Qualquer outro  → erro inesperado de servidor (500)
 *
 * Deve ser registrado como ÚLTIMO middleware no Express.
 */
const AppError = require('../../../domain/shared/AppError');

function errorHandler(err, req, res, next) {

  // JSON malformado — ex: body com vírgula sobrando
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }

  // Erros esperados: validação, regras de negócio, autenticação, not found, conflict
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ erro: err.message });
  }

  // Erros de JWT (caso o jsonwebtoken lance diretamente sem passar pelo authMiddleware)
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }

  // Erros inesperados — loga no servidor, retorna mensagem genérica ao cliente
  console.error('[Erro inesperado]', err);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = errorHandler;

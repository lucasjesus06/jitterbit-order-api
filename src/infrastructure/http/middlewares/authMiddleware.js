/**
 * Middleware de autenticação JWT.
 * Extrai e valida o token Bearer do header Authorization.
 * Injeta o payload decodificado em req.user para uso nos controllers.
 */
const jwt        = require('jsonwebtoken');
const AppError   = require('../../../domain/shared/AppError');
const { JWT_SECRET } = require('../../config');

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Token não fornecido.', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    next(new AppError('Token inválido ou expirado.', 401));
  }
}

module.exports = authMiddleware;

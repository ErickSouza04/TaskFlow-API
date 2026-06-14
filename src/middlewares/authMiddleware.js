// Middleware de autenticação: valida o token JWT enviado no header
// Authorization (formato "Bearer <token>") e injeta req.userId para as rotas
// protegidas. Sem token válido, a requisição é barrada com 401.
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const JWT_SECRET = process.env.JWT_SECRET || 'change-me';

function authMiddleware(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Token não fornecido', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.sub;
    return next();
  } catch (error) {
    return next(new AppError('Token inválido ou expirado', 401));
  }
}

module.exports = authMiddleware;

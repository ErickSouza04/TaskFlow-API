// Controllers de autenticação: recebem a requisição, validam a entrada,
// delegam a regra de negócio para o service e devolvem a resposta HTTP.
// Erros lançados são repassados ao middleware central via next(error).
const authService = require('../services/authService');
const { validateRegister, validateLogin } = require('../utils/validators');

async function register(req, res, next) {
  try {
    validateRegister(req.body);
    const { user, token } = await authService.register(req.body);
    return res.status(201).json({ user, token });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    validateLogin(req.body);
    const { user, token } = await authService.login(req.body);
    return res.status(200).json({ user, token });
  } catch (error) {
    return next(error);
  }
}

// req.userId é preenchido pelo middleware de autenticação.
async function me(req, res, next) {
  try {
    const user = await authService.getProfile(req.userId);
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login, me };

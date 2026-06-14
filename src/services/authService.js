// Regras de negócio relacionadas a autenticação e usuários.
// Toda a interação com o banco fica concentrada aqui (queries SQL com pg).
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const AppError = require('../utils/AppError');

const JWT_SECRET = process.env.JWT_SECRET || 'change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

// Gera o token JWT a partir do id do usuário.
function generateToken(userId) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Cadastra um novo usuário, garantindo e-mail único e senha criptografada.
async function register({ name, email, password }) {
  const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rowCount > 0) {
    throw new AppError('E-mail já cadastrado', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await db.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at`,
    [name, email, passwordHash]
  );

  const user = result.rows[0];
  const token = generateToken(user.id);

  return { user, token };
}

// Valida credenciais e retorna o usuário (sem senha) junto de um token.
async function login({ email, password }) {
  const result = await db.query(
    'SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1',
    [email]
  );

  const user = result.rows[0];
  if (!user) {
    throw new AppError('Credenciais inválidas', 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    throw new AppError('Credenciais inválidas', 401);
  }

  const token = generateToken(user.id);

  // Nunca expomos o hash da senha na resposta.
  delete user.password_hash;

  return { user, token };
}

// Busca os dados do usuário autenticado (rota /auth/me).
async function getProfile(userId) {
  const result = await db.query(
    'SELECT id, name, email, created_at FROM users WHERE id = $1',
    [userId]
  );

  const user = result.rows[0];
  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  return user;
}

module.exports = { register, login, getProfile };

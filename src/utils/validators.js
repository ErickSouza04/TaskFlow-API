// Funções de validação básicas, sem dependências externas.
const AppError = require('./AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// Valida o corpo do cadastro de usuário.
function validateRegister({ name, email, password }) {
  if (!isNonEmptyString(name)) {
    throw new AppError('O campo "name" é obrigatório', 400);
  }
  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email)) {
    throw new AppError('Informe um "email" válido', 400);
  }
  if (!isNonEmptyString(password) || password.length < 6) {
    throw new AppError('A senha deve ter pelo menos 6 caracteres', 400);
  }
}

// Valida o corpo do login.
function validateLogin({ email, password }) {
  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    throw new AppError('Informe "email" e "password"', 400);
  }
}

// Valida o corpo de criação/atualização de tarefa.
// Em criação o título é obrigatório; em atualização (isUpdate) ele é opcional.
function validateTask(data, { isUpdate = false } = {}) {
  const { title, status, priority, due_date } = data;

  if (!isUpdate && !isNonEmptyString(title)) {
    throw new AppError('O campo "title" é obrigatório', 400);
  }
  if (isUpdate && title !== undefined && !isNonEmptyString(title)) {
    throw new AppError('O campo "title" não pode ser vazio', 400);
  }
  if (status !== undefined && !['pending', 'in_progress', 'done'].includes(status)) {
    throw new AppError('status deve ser: pending, in_progress ou done', 400);
  }
  if (priority !== undefined && !['low', 'medium', 'high'].includes(priority)) {
    throw new AppError('priority deve ser: low, medium ou high', 400);
  }
  if (due_date !== undefined && due_date !== null && Number.isNaN(Date.parse(due_date))) {
    throw new AppError('due_date deve ser uma data válida (YYYY-MM-DD)', 400);
  }
}

module.exports = { validateRegister, validateLogin, validateTask };

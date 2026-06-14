// Regras de negócio das tarefas. Todas as queries recebem o user_id para
// garantir o isolamento de dados: um usuário só enxerga/altera as próprias tarefas.
const db = require('../config/database');
const AppError = require('../utils/AppError');

const VALID_STATUS = ['pending', 'in_progress', 'done'];
const VALID_PRIORITY = ['low', 'medium', 'high'];

// Cria uma tarefa vinculada ao usuário autenticado.
async function createTask(userId, data) {
  const { title, description = null, status = 'pending', priority = 'medium', due_date = null } = data;

  const result = await db.query(
    `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, title, description, status, priority, due_date]
  );

  return result.rows[0];
}

// Lista as tarefas do usuário, da mais recente para a mais antiga.
async function listTasks(userId) {
  const result = await db.query(
    'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );

  return result.rows;
}

// Busca uma tarefa específica do usuário (404 se não for dele ou não existir).
async function getTaskById(userId, taskId) {
  const result = await db.query(
    'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
    [taskId, userId]
  );

  const task = result.rows[0];
  if (!task) {
    throw new AppError('Tarefa não encontrada', 404);
  }

  return task;
}

// Atualiza uma tarefa do usuário. Aceita atualização parcial (PUT/PATCH-like):
// apenas os campos enviados são alterados; os demais permanecem como estão.
async function updateTask(userId, taskId, data) {
  // Garante que a tarefa existe e pertence ao usuário antes de atualizar.
  const current = await getTaskById(userId, taskId);

  const updated = {
    title: data.title ?? current.title,
    description: data.description ?? current.description,
    status: data.status ?? current.status,
    priority: data.priority ?? current.priority,
    due_date: data.due_date ?? current.due_date,
  };

  const result = await db.query(
    `UPDATE tasks
     SET title = $1, description = $2, status = $3, priority = $4,
         due_date = $5, updated_at = NOW()
     WHERE id = $6 AND user_id = $7
     RETURNING *`,
    [updated.title, updated.description, updated.status, updated.priority, updated.due_date, taskId, userId]
  );

  return result.rows[0];
}

// Remove uma tarefa do usuário (404 se não for dele ou não existir).
async function deleteTask(userId, taskId) {
  const result = await db.query(
    'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
    [taskId, userId]
  );

  if (result.rowCount === 0) {
    throw new AppError('Tarefa não encontrada', 404);
  }
}

module.exports = {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask,
  VALID_STATUS,
  VALID_PRIORITY,
};

// Controllers de tarefas. Todas as ações usam req.userId (injetado pelo
// middleware de autenticação) para garantir o isolamento por usuário.
const taskService = require('../services/taskService');
const { validateTask } = require('../utils/validators');

async function create(req, res, next) {
  try {
    validateTask(req.body);
    const task = await taskService.createTask(req.userId, req.body);
    return res.status(201).json({ task });
  } catch (error) {
    return next(error);
  }
}

async function list(req, res, next) {
  try {
    const tasks = await taskService.listTasks(req.userId);
    return res.status(200).json({ tasks });
  } catch (error) {
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.userId, req.params.id);
    return res.status(200).json({ task });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    validateTask(req.body, { isUpdate: true });
    const task = await taskService.updateTask(req.userId, req.params.id, req.body);
    return res.status(200).json({ task });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    await taskService.deleteTask(req.userId, req.params.id);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

module.exports = { create, list, getById, update, remove };

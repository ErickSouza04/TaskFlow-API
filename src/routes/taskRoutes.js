// Rotas de tarefas. Todas exigem autenticação, por isso o middleware é
// aplicado a todo o router antes da definição das rotas.
const { Router } = require('express');
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = Router();

router.use(authMiddleware);

router.post('/', taskController.create);
router.get('/', taskController.list);
router.get('/:id', taskController.getById);
router.put('/:id', taskController.update);
router.delete('/:id', taskController.remove);

module.exports = router;

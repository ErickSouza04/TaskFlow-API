// Configuração da aplicação Express (middlewares, rotas e tratamento de erros).
// O server.js é quem efetivamente sobe o servidor; separar facilita testes.
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const errorHandler = require('./middlewares/errorHandler');
const AppError = require('./utils/AppError');

const app = express();

// Middlewares globais
app.use(cors());
app.use(express.json());

// Healthcheck simples
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Rotas da API
app.use('/auth', authRoutes);
app.use('/tasks', taskRoutes);

// Rota não encontrada -> 404 tratado pelo handler central
app.use((req, _res, next) => {
  next(new AppError(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404));
});

// Tratamento centralizado de erros (sempre por último)
app.use(errorHandler);

module.exports = app;

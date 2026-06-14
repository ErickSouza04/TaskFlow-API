// Tratamento centralizado de erros. Toda chamada a next(error) cai aqui.
// Erros de aplicação (AppError) viram respostas com o status correto;
// erros inesperados viram 500 sem vazar detalhes internos ao cliente.
const AppError = require('../utils/AppError');

// eslint-disable-next-line no-unused-vars (Express identifica o handler pelos 4 args)
function errorHandler(error, _req, res, _next) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ error: error.message });
  }

  // Erro não previsto: loga no servidor e responde de forma genérica.
  console.error('Unexpected error:', error);
  return res.status(500).json({ error: 'Erro interno do servidor' });
}

module.exports = errorHandler;

// Erro de aplicação com status HTTP associado.
// Permite que controllers/services lancem erros "esperados" (ex.: 400, 404)
// que o middleware central de erros sabe traduzir para a resposta correta.
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // diferencia erros tratados de bugs inesperados
  }
}

module.exports = AppError;

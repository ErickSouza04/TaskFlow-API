// Ponto de entrada: carrega variáveis de ambiente, garante que o schema do
// banco exista (migrations) e sobe o servidor HTTP.
require('dotenv').config();

const app = require('./app');
const { runMigrations } = require('./database/migrate');

const PORT = process.env.PORT || 3000;

// Sobe a aplicação somente APÓS as migrations rodarem com sucesso.
// Assim a API nunca aceita requisições antes das tabelas existirem.
async function start() {
  try {
    await runMigrations();

    app.listen(PORT, () => {
      console.log(`🚀 TaskFlow API rodando em http://localhost:${PORT}`);
    });
  } catch (err) {
    // Falha nas migrations é fatal: melhor abortar o boot (fail-fast) do que
    // ficar de pé respondendo erros de "relation does not exist".
    console.error('❌ Falha ao iniciar a aplicação (migrations):', err);
    process.exit(1);
  }
}

start();

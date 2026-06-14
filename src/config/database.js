// Configuração da conexão com o PostgreSQL usando um pool de conexões do pg.
// Um pool reutiliza conexões abertas, evitando o custo de abrir/fechar uma
// conexão a cada query.
const { Pool } = require('pg');

// Quando DATABASE_URL existe (ex.: ambientes de produção/cloud), usamos ela.
// Caso contrário, montamos a conexão a partir das variáveis individuais.
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'taskflow',
    });

// Wrapper simples para executar queries em qualquer lugar da aplicação.
module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};

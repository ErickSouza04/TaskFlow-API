// Bootstrap/migrations executado no startup da aplicação.
//
// Por quê isto existe?
// O arquivo database/schema.sql só é aplicado automaticamente em ambiente
// local via docker-compose (volume montado em /docker-entrypoint-initdb.d).
// Em um Postgres gerenciado (ex.: Render) esse hook NUNCA roda, então as
// tabelas não são criadas e a API quebra com:
//   relation "users" does not exist (código 42P01)
//
// Aqui aplicamos o mesmo schema.sql programaticamente, de forma idempotente
// (CREATE ... IF NOT EXISTS), garantindo que extensão, tabelas e índices
// existam antes da API começar a aceitar requisições.
const fs = require('fs');
const path = require('path');
const db = require('../config/database');

// schema.sql é a ÚNICA fonte de verdade do schema. Lemos em runtime para não
// duplicar SQL entre o docker-compose e o bootstrap da aplicação.
const SCHEMA_PATH = path.join(__dirname, '..', '..', 'database', 'schema.sql');

/**
 * Aplica o schema do banco de forma idempotente.
 * Envolvemos tudo em uma transação: ou o schema é aplicado por completo,
 * ou nada é alterado (evita estado parcial em caso de falha).
 */
async function runMigrations() {
  const sql = fs.readFileSync(SCHEMA_PATH, 'utf8');

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('✅ Migrations aplicadas: extensão, tabelas e índices verificados.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { runMigrations };

const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5433),
  database: process.env.DB_NAME || 'turnos_db',
  user: process.env.DB_USER || 'turnos_user',
  password: process.env.DB_PASSWORD || 'turnos_pass'
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
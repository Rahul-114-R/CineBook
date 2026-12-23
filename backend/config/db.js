require('dotenv').config();
const mysql = require('mysql2');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cinebook',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  multipleStatements: true,
  ssl: process.env.DB_HOST && process.env.DB_HOST !== 'localhost'
    ? {}
    : undefined,
};

// Application database pool.
const pool = mysql.createPool(dbConfig);
const promisePool = pool.promise();

// Connection used specifically by the MySQL session store.
const sessionConnection = mysql.createPool({
  ...dbConfig,
  connectionLimit: 2,
});

async function ping() {
  const [rows] = await promisePool.query('SELECT 1 AS ok');
  return rows[0];
}

module.exports = { pool, promisePool, sessionConnection, ping };

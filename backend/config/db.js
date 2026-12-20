require('dotenv').config();
const mysql = require('mysql2');

// Application database pool (mysql2, promise API).
const pool = mysql.createPool({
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
});

const promisePool = pool.promise();

// Connection used specifically by the MySQL session store.
const sessionConnection = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cinebook',
  waitForConnections: true,
  connectionLimit: 2,
  queueLimit: 0,
});

async function ping() {
  const [rows] = await promisePool.query('SELECT 1 AS ok');
  return rows[0];
}

module.exports = { pool, promisePool, sessionConnection, ping };
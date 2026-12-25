
require('dotenv').config();
const mysql = require('mysql2');

const dbHost = process.env.DB_HOST || 'localhost';

const isRemoteDatabaseHost =
  !['localhost', '127.0.0.1', '::1'].includes(dbHost);

const dbConfig = {
  host: dbHost,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cinebook',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  multipleStatements: true,
  ssl: isRemoteDatabaseHost ? {} : undefined,
};

const pool = mysql.createPool(dbConfig);
const promisePool = pool.promise();

const sessionConnection = mysql.createPool({
  ...dbConfig,
  connectionLimit: 2,
});

async function ping() {
  const [rows] = await promisePool.query('SELECT 1 AS ok');
  return rows[0];
}

module.exports = { pool, promisePool, sessionConnection, ping };

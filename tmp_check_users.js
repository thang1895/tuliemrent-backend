const { Pool } = require('pg');
require('dotenv').config({ path: 'c:\\Users\\godof\\.gemini\\antigravity\\scratch\\booking-backend\\.env' });

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function getUsers() {
  try {
    const res = await pool.query('SELECT id, username, email FROM users');
    console.log("Current users in database:");
    console.table(res.rows);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    pool.end();
  }
}

getUsers();

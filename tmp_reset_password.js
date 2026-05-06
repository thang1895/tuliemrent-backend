const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: 'c:\\Users\\godof\\.gemini\\antigravity\\scratch\\booking-backend\\.env' });

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function resetPassword() {
  try {
    const password_hash = await bcrypt.hash("123456", 10);
    const res = await pool.query(
      "UPDATE users SET password_hash = $1 WHERE email = 'thangnguyenngoc222@gmail.com' RETURNING *",
      [password_hash]
    );
    console.log("Password reset successfully for:", res.rows[0].email);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    pool.end();
  }
}

resetPassword();

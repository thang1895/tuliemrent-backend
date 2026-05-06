const db = require('./config/db');

async function check() {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        house_id INTEGER REFERENCES houses(id),
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        guests INTEGER NOT NULL DEFAULT 1,
        total_price DECIMAL NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Bookings table created successfully.");
  } catch (e) {
    console.error(e);
  } finally {
    process.exit();
  }
}
check();

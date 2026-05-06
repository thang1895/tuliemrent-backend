const db = require('./config/db');

async function migrate() {
  try {
    console.log('Adding status column to reviews table...');
    // Add status column with default value 'approved' for existing ones so they don't disappear,
    // but future ones can be 'pending'.
    await db.query(`
      ALTER TABLE reviews 
      ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'pending';
    `);
    
    // Set existing reviews to 'approved' so they don't suddenly vanish
    await db.query(`
      UPDATE reviews SET status = 'approved' WHERE status = 'pending';
    `);
    
    // Change default to pending for future inserts
    await db.query(`
      ALTER TABLE reviews ALTER COLUMN status SET DEFAULT 'pending';
    `);

    console.log('Migration successful');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed', err);
    process.exit(1);
  }
}

migrate();

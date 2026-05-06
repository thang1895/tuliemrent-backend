const db = require('./config/db');

async function getDbSchema() {
  try {
    // Get all tables
    const tablesRes = await db.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    for (let row of tablesRes.rows) {
      const table = row.table_name;
      console.log(`\n--- TABLE: ${table} ---`);
      
      const colsRes = await db.query(`
        SELECT column_name, data_type, character_maximum_length, is_nullable
        FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = $1
        ORDER BY ordinal_position
      `, [table]);
      
      console.table(colsRes.rows);
    }

    // Get foreign keys
    console.log(`\n--- FOREIGN KEYS ---`);
    const fkRes = await db.query(`
      SELECT
        tc.table_name, kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM
        information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
          AND tc.table_schema = ccu.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public';
    `);
    console.table(fkRes.rows);

  } catch (error) {
    console.error("Error fetching schema:", error);
  } finally {
    process.exit(0);
  }
}

getDbSchema();

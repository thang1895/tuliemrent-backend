const { Pool } = require('pg');
const db = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'tuliemrent', // assuming the DB is tuliemrent, let me check config/db.js first... wait
  password: 'admin', // standard for this project based on earlier context? Let me fetch config/db.js to be sure.
  port: 5432,
});

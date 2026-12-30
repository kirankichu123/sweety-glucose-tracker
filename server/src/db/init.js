const fs = require('fs');
const path = require('path');
const pool = require('./pool');

async function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
}

if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('Database schema initialized successfully.');
    })
    .catch((err) => {
      console.error('Failed to initialize database schema:', err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = { initDatabase };

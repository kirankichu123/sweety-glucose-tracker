const pg = require('pg');
const config = require('../config/env');

// Return PostgreSQL DATE (OID 1082) columns as raw 'YYYY-MM-DD' strings
// instead of JS Date objects so dates never shift across timezones.
pg.types.setTypeParser(1082, (val) => val);

const pool = new pg.Pool({
  connectionString: config.databaseUrl,
});

module.exports = pool;

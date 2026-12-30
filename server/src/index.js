const app = require('./app');
const config = require('./config/env');

if (!config.databaseUrl) {
  console.error('Missing DATABASE_URL environment variable.');
  process.exit(1);
}

if (!config.jwtSecret) {
  console.error('Missing JWT_SECRET environment variable.');
  process.exit(1);
}

app.listen(config.port, () => {
  console.log(`Sweety API listening on http://localhost:${config.port}`);
});

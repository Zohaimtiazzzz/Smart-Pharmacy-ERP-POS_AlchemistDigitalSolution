const config = require('./config');
const app = require('./app');
const { pool } = require('./db');

const server = app.listen(config.port, () => console.log(`MEDNEX API listening on port ${config.port} (${config.env})`));

function shutdown() {
  server.close(() => pool.end().then(() => process.exit(0)));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

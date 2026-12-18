'use strict';

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const REQUIRED_VARS = [
  'APP_POSTGRES_SERVER',
  'APP_POSTGRES_PORT',
  'APP_POSTGRES_USER',
  'APP_POSTGRES_PASSWORD',
  'APP_POSTGRES_DB',
];

const COLUMNS_SQL =
  "SELECT column_name, data_type, is_nullable, ordinal_position FROM information_schema.columns WHERE table_name = 'user' ORDER BY ordinal_position";
const USERS_SQL =
  'SELECT id, email, is_system_admin, created_at FROM "user" ORDER BY created_at LIMIT 20';
const COUNT_SQL = 'SELECT count(*) AS total_users FROM "user"';

/**
 * Reads and validates the database configuration from an environment object.
 * Only the names of missing variables are ever reported, never values.
 * @param {Record<string, string | undefined>} env Environment variables.
 * @returns {{host: string, port: number, user: string, password: string, database: string}}
 * @throws {Error} If any variable is missing or the port is not a valid integer.
 */
function readConfig(env) {
  const missing = REQUIRED_VARS.filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  const port = parseInt(env.APP_POSTGRES_PORT, 10);
  if (Number.isNaN(port)) {
    throw new Error('APP_POSTGRES_PORT must be an integer');
  }
  return {
    host: env.APP_POSTGRES_SERVER,
    port,
    user: env.APP_POSTGRES_USER,
    password: env.APP_POSTGRES_PASSWORD,
    database: env.APP_POSTGRES_DB,
  };
}

/**
 * Runs the three fixed queries and builds the report object.
 * @param {import('pg').Client} client A connected pg client.
 * @returns {Promise<{columns: object[], users: object[], total_users: number}>}
 */
async function buildReport(client) {
  const columns = await client.query(COLUMNS_SQL);
  const users = await client.query(USERS_SQL);
  const count = await client.query(COUNT_SQL);
  return {
    columns: columns.rows,
    users: users.rows,
    total_users: Number(count.rows[0].total_users),
  };
}

/**
 * Connects to the database, writes db-user-report.json and always closes the client.
 * @returns {Promise<void>}
 */
async function main() {
  const config = readConfig(process.env);
  const client = new Client(config);
  await client.connect();
  try {
    const report = await buildReport(client);
    const outPath = path.join(__dirname, '..', 'db-user-report.json');
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n');
    console.log(`Report written to ${outPath}`);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  });
}

module.exports = { readConfig };

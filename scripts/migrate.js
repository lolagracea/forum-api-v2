import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const isTestEnvironment = process.argv[2] === 'test';
const suffix = isTestEnvironment ? '_TEST' : '';
const databaseEnvironment = {
  PGHOST: process.env[`PGHOST${suffix}`],
  PGPORT: process.env[`PGPORT${suffix}`],
  PGUSER: process.env[`PGUSER${suffix}`],
  PGPASSWORD: process.env[`PGPASSWORD${suffix}`],
  PGDATABASE: process.env[`PGDATABASE${suffix}`],
};

const missingVariables = Object.entries(databaseEnvironment)
  .filter(([, value]) => !value)
  .map(([name]) => (isTestEnvironment ? `${name}_TEST` : name));

if (missingVariables.length) {
  throw new Error(`Missing database environment variables: ${missingVariables.join(', ')}`);
}

const cliPath = fileURLToPath(
  new URL('../node_modules/node-pg-migrate/bin/node-pg-migrate.js', import.meta.url),
);
const migrationArguments = process.argv.slice(isTestEnvironment ? 3 : 2);

const result = spawnSync(
  process.execPath,
  [cliPath, ...(migrationArguments.length ? migrationArguments : ['up'])],
  {
    env: { ...process.env, ...databaseEnvironment },
    stdio: 'inherit',
  },
);

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

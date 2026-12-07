import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const isTestEnvironment = process.argv[2] === 'test';

// Local development uses PG* variables; deployment platforms (e.g.
// delcom-deployment) inject DB_* variables. DB_* takes precedence when present.
const databaseEnvironment = isTestEnvironment
  ? {
    PGHOST: process.env.PGHOST_TEST,
    PGPORT: process.env.PGPORT_TEST,
    PGUSER: process.env.PGUSER_TEST,
    PGPASSWORD: process.env.PGPASSWORD_TEST,
    PGDATABASE: process.env.PGDATABASE_TEST,
  }
  : {
    PGHOST: process.env.DB_HOST || process.env.PGHOST,
    PGPORT: process.env.DB_PORT || process.env.PGPORT,
    PGUSER: process.env.DB_USERNAME || process.env.PGUSER,
    PGPASSWORD: process.env.DB_PASSWORD || process.env.PGPASSWORD,
    PGDATABASE: process.env.DB_DATABASE || process.env.PGDATABASE,
  };

const missingVariables = Object.entries(databaseEnvironment)
  .filter(([, value]) => !value)
  .map(([name]) => (isTestEnvironment ? `${name}_TEST` : name));

if (missingVariables.length) {
  throw new Error(
    `Missing database environment variables: ${missingVariables.join(', ')}`,
  );
}

const cliPath = fileURLToPath(
  new URL(
    '../node_modules/node-pg-migrate/bin/node-pg-migrate.js',
    import.meta.url,
  ),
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

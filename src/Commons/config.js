/* istanbul ignore file */
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

if (process.env.NODE_ENV === 'test') {
  dotenv.config({ path: path.resolve(process.cwd(), '.test.env') });
}

const isTestEnvironment = process.env.NODE_ENV === 'test';

const config = {
  app: {
    host: process.env.NODE_ENV !== 'production' ? 'localhost' : '0.0.0.0',
    port: process.env.PORT,
    debug: process.env.NODE_ENV === 'development' ? { request: ['error'] } : {},
  },
  database: {
    host: isTestEnvironment ? process.env.PGHOST_TEST : process.env.PGHOST,
    port: isTestEnvironment ? process.env.PGPORT_TEST : process.env.PGPORT,
    user: isTestEnvironment ? process.env.PGUSER_TEST : process.env.PGUSER,
    password: isTestEnvironment ? process.env.PGPASSWORD_TEST : process.env.PGPASSWORD,
    database: isTestEnvironment ? process.env.PGDATABASE_TEST : process.env.PGDATABASE,
  },
  auth: {
    jwtStrategy: 'forumapi',
    accessTokenKey: process.env.ACCESS_TOKEN_KEY,
    refreshTokenKey: process.env.REFRESH_TOKEN_KEY,
    accessTokenAge: process.env.ACCESS_TOKEN_AGE,
  },
};

export default config;

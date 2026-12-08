/* istanbul ignore file */
import dotenv from "dotenv";
import path from "path";

dotenv.config();

if (process.env.NODE_ENV === "test") {
  dotenv.config({ path: path.resolve(process.cwd(), ".test.env") });
}

const isTestEnvironment = process.env.NODE_ENV === "test";

// Deployment platforms (e.g. delcom-deployment) inject DB_* variables, while
// local development uses the PG* variables. DB_* takes precedence when present.
const database = isTestEnvironment
  ? {
    host: process.env.PGHOST_TEST,
    port: process.env.PGPORT_TEST,
    user: process.env.PGUSER_TEST,
    password: process.env.PGPASSWORD_TEST,
    database: process.env.PGDATABASE_TEST,
  }
  : {
    host: process.env.DB_HOST || process.env.PGHOST,
    port: process.env.DB_PORT || process.env.PGPORT,
    user: process.env.DB_USERNAME || process.env.PGUSER,
    password: process.env.DB_PASSWORD || process.env.PGPASSWORD,
    database: process.env.DB_DATABASE || process.env.PGDATABASE,
  };

const config = {
  app: {
    host: process.env.NODE_ENV !== "production" ? "localhost" : "0.0.0.0",
    port: process.env.PORT,
    debug: process.env.NODE_ENV === "development" ? { request: ["error"] } : {},
  },
  database,
  auth: {
    jwtStrategy: "forumapi",
    accessTokenKey: process.env.ACCESS_TOKEN_KEY,
    refreshTokenKey: process.env.REFRESH_TOKEN_KEY,
    accessTokenAge: process.env.ACCESS_TOKEN_AGE,
  },
};

export default config;

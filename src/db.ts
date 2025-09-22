import { Pool } from "pg";

const {
  DB_HOST = "db",
  DB_PORT = "5432",
  DB_NAME = "products_db",
  DB_USER = "app_user",
  DB_PASSWORD = "supersecret",
} = process.env;

export const pool = new Pool({
  host: DB_HOST,
  port: Number(DB_PORT),
  database: DB_NAME,
  user: DB_USER,
  password: DB_PASSWORD,
  max: 10,               // connection pool size
  idleTimeoutMillis: 30_000
});

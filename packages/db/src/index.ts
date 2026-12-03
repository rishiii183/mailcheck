import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema.js';

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL || 'postgresql://mailcheck:mailcheck_dev@127.0.0.1:5432/mailcheck';

export const pool = new Pool({ connectionString });
export const db = drizzle(pool, { schema });
export * from './schema.js';

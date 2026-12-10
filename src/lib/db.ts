import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __veniPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __veniSchemaReady: Promise<void> | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getPool(): Pool {
  if (!globalThis.__veniPgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not configured");
    }
    globalThis.__veniPgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalThis.__veniPgPool;
}

export async function ensureSchema(): Promise<void> {
  if (!globalThis.__veniSchemaReady) {
    const pool = getPool();
    globalThis.__veniSchemaReady = (async () => {
      await pool.query(`
        CREATE SEQUENCE IF NOT EXISTS order_code_seq START WITH 1043;

        CREATE TABLE IF NOT EXISTS orders (
          code TEXT PRIMARY KEY,
          status TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          payload JSONB NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);

        CREATE TABLE IF NOT EXISTS processed_deliveries (
          delivery_id TEXT PRIMARY KEY,
          processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS waitlist (
          id SERIAL PRIMARY KEY,
          slug TEXT NOT NULL,
          email TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_waitlist_slug_email ON waitlist (slug, email);

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT,
          cpf TEXT,
          whatsapp TEXT,
          address JSONB,
          google_sub TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS auth_codes (
          id SERIAL PRIMARY KEY,
          email TEXT NOT NULL,
          code_hash TEXT NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL,
          attempts INT NOT NULL DEFAULT 0,
          used_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_auth_codes_email ON auth_codes (email, created_at DESC);

        CREATE TABLE IF NOT EXISTS sessions (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      globalThis.__veniSchemaReady = undefined;
      throw err;
    });
  }
  return globalThis.__veniSchemaReady;
}

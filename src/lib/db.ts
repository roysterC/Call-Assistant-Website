import { Pool } from "pg";

/**
 * The site's own Postgres, used only by the Stamps waitlist (db/waitlist.sql).
 * It is deliberately not the CRM's database: nothing here can touch a salon's
 * live diary.
 */
let pool: Pool | undefined;

export const databaseConfigured = () => Boolean(process.env.DATABASE_URL);

export function db(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 5_000, connectionTimeoutMillis: 5_000 });
    // An idle connection dropping (the database going to sleep) must not take the process down.
    pool.on("error", (error) => console.error("[DB] idle connection lost:", error.message));
  }
  return pool;
}

import { createPostgresDb } from "@/lib/db/postgresDb";
import type { Db } from "@/lib/db/sql";

/** Opens the Supabase database for a script, runs `work`, and always closes the connection. */
export async function withScriptDb<T>(work: (db: Db) => Promise<T>): Promise<T> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL isn't set. Add your Supabase connection string to .env.local.");
  const db = createPostgresDb(url);
  try {
    return await work(db);
  } finally {
    await db.end();
  }
}

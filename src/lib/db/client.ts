import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { createPostgresDb } from "./postgresDb";
import type { Db } from "./sql";

// Kept on globalThis so dev hot-reloads reuse one pool instead of opening new ones.
const globalForDb = globalThis as typeof globalThis & { houseDb?: Db };

/** Shared connection for the app. Schema changes run separately via `npm run db:migrate`. */
export function getDb(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL isn't set. Add your Supabase connection string to .env.local.");
  // On Vercel, closes idle connections before an instance pauses so none go stale and hang a page.
  globalForDb.houseDb ??= createPostgresDb(url, { attachPool: attachDatabasePool });
  return globalForDb.houseDb;
}

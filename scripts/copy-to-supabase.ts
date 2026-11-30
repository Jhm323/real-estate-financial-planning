import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { migrate } from "@/lib/db/migrations";
import { copyFromSqlite } from "./lib/copyFromSqlite";
import { loadEnv } from "./loadEnv";
import { withScriptDb } from "./scriptDb";

loadEnv();

const SQLITE_PATH = process.argv[2] ?? path.join(process.cwd(), "data", "house-planning.db");

async function main() {
  if (!fs.existsSync(SQLITE_PATH)) throw new Error(`No local database at ${SQLITE_PATH}.`);
  const sqlite = new Database(SQLITE_PATH, { readonly: true, fileMustExist: true });
  try {
    const counts = await withScriptDb(async (db) => {
      await migrate(db);
      return copyFromSqlite(sqlite, db);
    });
    console.log("Copied to Supabase:");
    Object.entries(counts).forEach(([table, count]) => console.log(`  ${table.padEnd(18)} ${count}`));
    console.log("\nYour local file is unchanged; keep it as a backup.");
  } finally {
    sqlite.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

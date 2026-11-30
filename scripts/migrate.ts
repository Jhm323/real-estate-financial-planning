import { migrate } from "@/lib/db/migrations";
import { loadEnv } from "./loadEnv";
import { withScriptDb } from "./scriptDb";

loadEnv();

withScriptDb(async (db) => {
  const applied = await migrate(db);
  console.log(applied === 0 ? "Database is up to date." : `Applied ${applied} migration(s).`);
}).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

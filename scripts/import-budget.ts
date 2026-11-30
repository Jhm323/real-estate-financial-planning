import fs from "node:fs";
import { importBudget } from "@/lib/budget/importBudget";
import { loadEnv } from "./loadEnv";
import { withScriptDb } from "./scriptDb";

loadEnv();

async function main() {
  const args = process.argv.slice(2);
  const file = args.find((arg) => !arg.startsWith("--"));
  if (!file) throw new Error("Usage: npm run budget:import -- <file.json> [--replace]");

  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const counts = await withScriptDb((db) => importBudget(db, data, { replace: args.includes("--replace") }));
  console.log(`Imported ${counts.incomes} income sources and ${counts.items} budget items.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

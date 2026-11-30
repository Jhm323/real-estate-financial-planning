import { performance } from "node:perf_hooks";
import { listBudgetItems, listIncomes } from "@/lib/db/budgetRepo";
import { listEdits } from "@/lib/db/listingEditsRepo";
import { listMarks } from "@/lib/db/listingNotesRepo";
import { listListings } from "@/lib/db/listingsRepo";
import { listLocations } from "@/lib/db/locationsRepo";
import { getBudgetSettings, getFinancialProfile, getSearchCriteria, getSectionOrder } from "@/lib/db/settingsRepo";
import type { Db } from "@/lib/db/sql";
import { loadEnv } from "./loadEnv";
import { withScriptDb } from "./scriptDb";

loadEnv();

async function timed(label: string, work: () => Promise<unknown>): Promise<void> {
  const start = performance.now();
  await work();
  console.log(`  ${label.padEnd(28)} ${Math.round(performance.now() - start)} ms`);
}

// The same reads the two pages make, in parallel like the pages do.
const listingsPageReads = (db: Db) =>
  Promise.all([getFinancialProfile(db), getSearchCriteria(db), listMarks(db), listLocations(db), listEdits(db), listListings(db)]);

const financesPageReads = (db: Db) =>
  Promise.all([listIncomes(db), listBudgetItems(db), getBudgetSettings(db), getFinancialProfile(db), getSectionOrder(db)]);

/** Shows where database time goes: first connection vs. the pages' queries on a warm connection. */
withScriptDb(async (db) => {
  console.log("Database timing:");
  await timed("first query (connecting)", () => db.query("SELECT 1"));
  await timed("simple query (warm)", () => db.query("SELECT 1"));
  // Several rounds, because the hang this guards against only showed up on later rounds.
  for (let round = 1; round <= 3; round++) {
    await timed(`listings page reads #${round}`, () => listingsPageReads(db));
    await timed(`finances page reads #${round}`, () => financesPageReads(db));
  }
  await timed("both pages at once", () => Promise.all([listingsPageReads(db), financesPageReads(db)]));
}).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

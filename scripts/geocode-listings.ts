import { runGeocodeStep } from "./geocodeStep";
import { loadEnv } from "./loadEnv";
import { withScriptDb } from "./scriptDb";

loadEnv();

withScriptDb((db) => runGeocodeStep(db, process.argv.includes("--retry"))).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

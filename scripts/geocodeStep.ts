import type { Db } from "@/lib/db/sql";
import { censusGeocoder } from "@/lib/geo/censusGeocoder";
import { geocodeListings } from "@/lib/geo/geocodeListings";

/** Places homes on the map. Shared by listings:sync and listings:geocode. */
export async function runGeocodeStep(db: Db, retryNotFound = false): Promise<void> {
  console.log("\nPlacing homes on the map…");
  const { found, notFound, failed } = await geocodeListings(db, censusGeocoder(), {
    retryNotFound,
    onProgress: (done, total) => {
      if (done % 10 === 0 || done === total) console.log(`  ${done} of ${total} looked up`);
    },
  });
  if (found + notFound + failed === 0) {
    console.log("All homes already placed.");
    return;
  }
  console.log(`Placed ${found}. No match for ${notFound}. ${failed} failed and will be retried next run.`);
}

import { describe, expect, it, vi } from "vitest";
import { listingsNeedingLocation, listLocations } from "@/lib/db/locationsRepo";
import { recordSighting } from "@/lib/db/listingsRepo";
import { makeTestDb } from "@/lib/db/testDb";
import { geocodeListings, oneLineAddress } from "./geocodeListings";

async function seed() {
  const db = await makeTestDb();
  for (const address of ["10 Oak St", "20 Nowhere Rd", "30 Flaky Ln"]) {
    await recordSighting(db, {
      source: "redfin",
      sourceRef: address,
      seenAt: "2026-11-01",
      address,
      city: "Salisbury",
      state: "NC",
      zip: "28146",
    });
  }
  return db;
}

const geocoder = vi.fn(async (address: string) => {
  if (address.startsWith("10 Oak")) return { lat: 35.67, lng: -80.47 };
  if (address.startsWith("30 Flaky")) throw new Error("timeout");
  return undefined;
});

const addresses = async (pending: Promise<{ address: string }[]>) => (await pending).map((l) => l.address).sort();

describe("geocodeListings", () => {
  it("saves matches, remembers misses and retries errors next time", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const db = await seed();

    expect(await geocodeListings(db, geocoder)).toEqual({ found: 1, notFound: 1, failed: 1 });
    expect((await listLocations(db)).get("10 oak st 28146")).toEqual({ lat: 35.67, lng: -80.47 });

    expect(await addresses(listingsNeedingLocation(db))).toEqual(["30 Flaky Ln"]);
    expect(await addresses(listingsNeedingLocation(db, { retryNotFound: true }))).toEqual([
      "20 Nowhere Rd",
      "30 Flaky Ln",
    ]);
  });

  it("builds a one-line address", async () => {
    const db = await seed();
    const [listing] = await listingsNeedingLocation(db);
    expect(oneLineAddress(listing)).toMatch(/^\d+ .+, Salisbury, NC 28146$/);
  });
});

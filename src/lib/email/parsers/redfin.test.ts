import { describe, expect, it } from "vitest";
import type { RawEmail } from "../types";
import { loadFixture } from "./fixtures/load";
import { redfinParser } from "./redfin";

const email: RawEmail = {
  id: "msg-redfin",
  from: "listings@redfin.com",
  subject: "Price decrease to $239K on 100 Sample Farm Rd",
  receivedAt: "2026-11-20T17:13:10Z",
  text: loadFixture("redfin-alert.txt"),
  html: loadFixture("redfin-alert.html"),
};

describe("redfinParser", () => {
  const sightings = redfinParser.parse(email);

  it("finds every home block and skips footers", () => {
    expect(sightings.map((s) => s.address)).toEqual([
      "100 Sample Farm Rd",
      "200 Example Downs Ln",
      "300 Test Hill Dr",
    ]);
  });

  it("reads facts, price and a clean listing URL", () => {
    expect(sightings[0]).toMatchObject({
      source: "redfin",
      sourceRef: "msg-redfin",
      seenAt: "2026-11-20T17:13:10Z",
      city: "Salisbury",
      state: "NC",
      zip: "28146",
      beds: 3,
      baths: 2,
      sqft: 1647,
      price: 239_000,
      status: "active",
      url: "https://www.redfin.com/NC/Salisbury/100-Sample-Farm-Rd-28146/home/1001",
    });
  });

  it("maps status labels and handles missing sq ft", () => {
    expect(sightings[1]).toMatchObject({ status: "pending", sqft: 2802, baths: 2.5 });
    expect(sightings[2]).toMatchObject({ beds: 1, baths: 1.5, sqft: undefined, price: 209_500 });
  });

  it("matches HTML photos to homes by listing id", () => {
    expect(sightings.map((s) => s.photoUrl)).toEqual([
      "https://www.redfin.com/stingray/do/api-get-listing-hero-shot/c82413f64d409d9124cb98a5b44e3df1/111/heroshot_ghost_town_mapv2.jpg?size=160&zoom=11",
      undefined,
      "https://www.redfin.com/stingray/do/api-get-listing-hero-shot/333/heroshot_ghost_town_map_mkting.jpg",
    ]);
  });

  it("only claims Redfin listing alerts with a text part", () => {
    expect(redfinParser.matches(email)).toBe(true);
    expect(redfinParser.matches({ ...email, from: "redmail@redfin.com" })).toBe(false);
    expect(redfinParser.matches({ ...email, text: undefined })).toBe(false);
  });
});

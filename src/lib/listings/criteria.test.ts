import { describe, expect, it } from "vitest";
import { makeProfile } from "@/lib/finance/testProfile";
import { evaluateListing, searchCriteriaSchema } from "./criteria";
import { listingFromSighting } from "./merge";

const listing = listingFromSighting({
  source: "zillow",
  sourceRef: "msg-1",
  seenAt: "2026-11-01T00:00:00Z",
  address: "1 Elm St",
  city: "Louisville",
  price: 350_000,
  beds: 3,
  baths: 2,
  hoaMonthly: 0,
});

const profile = makeProfile();
const criteria = (input: object) => searchCriteriaSchema.parse(input);

describe("evaluateListing", () => {
  it("fits when every check passes", () => {
    const verdict = evaluateListing(listing, criteria({ minBeds: 3, cities: ["Louisville"] }), profile);
    expect(verdict).toEqual({ fits: true, reasons: [] });
  });

  it("explains each failure", () => {
    const verdict = evaluateListing(listing, criteria({ minBeds: 4, cities: ["Lexington"] }), profile);
    expect(verdict.fits).toBe(false);
    expect(verdict.reasons).toEqual(["Beds 3 is under 4", "Louisville isn't on the city list"]);
  });

  it("flags a payment over the lender limit", () => {
    const pricey = { ...listing, price: 900_000 };
    expect(evaluateListing(pricey, criteria({}), profile).reasons).toContain("Payment over lender limit");
  });

  it("flags a cash shortfall separately from the payment", () => {
    const tightCash = makeProfile({ cashAvailable: 20_000 });
    expect(evaluateListing(listing, criteria({}), tightCash).reasons).toEqual(["Not enough cash to close"]);
  });

  it("skips the cash check until cash is entered", () => {
    expect(evaluateListing(listing, criteria({}), makeProfile({ cashAvailable: 0 })).fits).toBe(true);
  });

  it("skips the budget check until income is entered", () => {
    const pricey = { ...listing, price: 900_000 };
    const noIncome = makeProfile({ annualIncome: 0 });
    expect(evaluateListing(pricey, criteria({}), noIncome).reasons).not.toContain("Payment over lender limit");
  });

  it("passes when the listing is missing a field", () => {
    const noBeds = { ...listing, beds: undefined };
    expect(evaluateListing(noBeds, criteria({ minBeds: 4 }), profile).fits).toBe(true);
  });

  it("rejects sold listings", () => {
    const sold = { ...listing, status: "sold" as const };
    expect(evaluateListing(sold, criteria({}), profile).reasons).toContain("Listing is sold");
  });
});

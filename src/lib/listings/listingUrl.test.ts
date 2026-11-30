import { describe, expect, it } from "vitest";
import { parseListingUrl, splitStreetAndCity } from "./listingUrl";

describe("parseListingUrl", () => {
  it("reads Redfin links", () => {
    expect(parseListingUrl("https://www.redfin.com/NC/Salisbury/3130-Faith-Rd-28146/home/44255877?utm_source=x")).toEqual({
      url: "https://www.redfin.com/NC/Salisbury/3130-Faith-Rd-28146/home/44255877",
      source: "redfin",
      address: "3130 Faith Rd",
      city: "Salisbury",
      state: "NC",
      zip: "28146",
    });
  });

  it("reads Redfin links with multi-word cities", () => {
    expect(parseListingUrl("https://www.redfin.com/NC/Mount-Pleasant/550-Halifax-St-28124/home/1")).toMatchObject({
      address: "550 Halifax St",
      city: "Mount Pleasant",
    });
  });

  it("reads Zillow links", () => {
    expect(parseListingUrl("https://www.zillow.com/homedetails/516-Wood-Duck-Point-Rd-Monroe-NC-28112/123_zpid/")).toMatchObject({
      source: "zillow",
      address: "516 Wood Duck Point Rd",
      city: "Monroe",
      state: "NC",
      zip: "28112",
    });
  });

  it("reads Realtor.com links", () => {
    expect(
      parseListingUrl("https://www.realtor.com/realestateandhomes-detail/114-Tanglewood-Rd_Kannapolis_NC_28081_M12345-67890"),
    ).toMatchObject({ source: "realtor-com", address: "114 Tanglewood Rd", city: "Kannapolis", state: "NC", zip: "28081" });
  });

  it("reads Homes.com links, which have no zip", () => {
    const parsed = parseListingUrl("https://www.homes.com/property/10140-crayton-dr-charlotte-nc/abc123/");
    expect(parsed).toMatchObject({ source: "homes-com", address: "10140 Crayton Dr", city: "Charlotte", state: "NC" });
    expect(parsed?.zip).toBeUndefined();
  });

  it("keeps any other site's link for manual entry", () => {
    expect(parseListingUrl("https://agent.example-brokerage.com/listing/123")).toEqual({
      url: "https://agent.example-brokerage.com/listing/123",
      source: "manual",
    });
  });

  it("rejects things that aren't web links", () => {
    expect(parseListingUrl("not a url")).toBeUndefined();
    expect(parseListingUrl("javascript:alert(1)")).toBeUndefined();
  });
});

describe("splitStreetAndCity", () => {
  it("keeps route numbers with the street", () => {
    expect(splitStreetAndCity(["7971", "Highway", "162", "Hollywood"])).toEqual({
      address: "7971 Highway 162",
      city: "Hollywood",
    });
  });

  it("falls back to a one-word city when there's no suffix", () => {
    expect(splitStreetAndCity(["12", "Broadway", "Concord"])).toEqual({ address: "12 Broadway", city: "Concord" });
  });
});

import { describe, expect, it } from "vitest";
import { parseOutlookParams } from "./outlookParams";

describe("parseOutlookParams", () => {
  it("reads home and price", () => {
    expect(parseOutlookParams({ home: "1 elm st 28146", price: "350000" })).toEqual({
      home: "1 elm st 28146",
      price: 350_000,
    });
  });

  it("ignores a blank or invalid price", () => {
    expect(parseOutlookParams({ home: "x", price: "" })).toEqual({ home: "x" });
    expect(parseOutlookParams({ home: "x", price: "-5" })).toEqual({ home: "x" });
    expect(parseOutlookParams({ home: "x", price: "abc" })).toEqual({ home: "x" });
  });

  it("returns nothing without a home", () => {
    expect(parseOutlookParams({})).toEqual({});
    expect(parseOutlookParams({ home: ["a", "b"] })).toEqual({ home: "a" });
  });
});

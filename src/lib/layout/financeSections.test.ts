import { describe, expect, it } from "vitest";
import { DEFAULT_SECTION_ORDER, navSections, normalizeSectionOrder } from "./financeSections";

describe("normalizeSectionOrder", () => {
  it("keeps a valid order as-is", () => {
    const reversed = [...DEFAULT_SECTION_ORDER].reverse();
    expect(normalizeSectionOrder(reversed)).toEqual(reversed);
  });

  it("drops unknown, repeated and pinned keys, then appends missing ones", () => {
    expect(normalizeSectionOrder(["bills", "bogus", "bills", "outlook", "overview"])).toEqual([
      "bills",
      "overview",
      "buckets",
      "income",
      "spending",
      "deductions",
      "goals",
      "mortgage",
    ]);
  });

  it("falls back to the default for junk", () => {
    expect(normalizeSectionOrder("nope")).toEqual(DEFAULT_SECTION_ORDER);
    expect(normalizeSectionOrder(undefined)).toEqual(DEFAULT_SECTION_ORDER);
  });
});

describe("navSections", () => {
  it("follows the given order with short labels", () => {
    expect(navSections(["mortgage", "overview"], false)).toEqual([
      { id: "mortgage", label: "Mortgage" },
      { id: "overview", label: "Overview" },
    ]);
  });

  it("pins the outlook first when a home is selected", () => {
    expect(navSections(DEFAULT_SECTION_ORDER, true)[0]).toEqual({ id: "outlook", label: "Outlook" });
  });
});

import { describe, expect, it } from "vitest";
import { statusFromLabel } from "./status";

describe("statusFromLabel", () => {
  it.each([
    ["Contingent", "pending"],
    ["Pending", "pending"],
    ["Sold", "sold"],
    ["Off Market", "off-market"],
    ["Price Drop", "active"],
    ["New Listing", "active"],
    ["Back on Market", "active"],
  ])("%s → %s", (label, status) => {
    expect(statusFromLabel(label)).toBe(status);
  });
});

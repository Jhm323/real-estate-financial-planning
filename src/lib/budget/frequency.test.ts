import { describe, expect, it } from "vitest";
import { describeFrequency, toMonthly } from "./frequency";

describe("toMonthly", () => {
  it("leaves monthly amounts alone", () => {
    expect(toMonthly(100, 1, "month")).toBe(100);
  });

  it("spreads yearly, quarterly and semiannual amounts", () => {
    expect(toMonthly(300, 1, "year")).toBe(25);
    expect(toMonthly(30, 3, "month")).toBe(10);
    expect(toMonthly(240, 6, "month")).toBe(40);
  });

  it("handles every-N-weeks amounts", () => {
    // $100 every 16 weeks = 3.25 times a year.
    expect(toMonthly(100, 16, "week")).toBeCloseTo(27.08, 2);
  });
});

describe("describeFrequency", () => {
  it("reads naturally", () => {
    expect(describeFrequency(1, "month")).toBe("monthly");
    expect(describeFrequency(16, "week")).toBe("every 16 weeks");
  });
});

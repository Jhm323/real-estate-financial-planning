import { describe, expect, it } from "vitest";
import { stateCode } from "./usStates";

describe("stateCode", () => {
  it("accepts names and codes in any case", () => {
    expect(stateCode("North Carolina")).toBe("NC");
    expect(stateCode(" south  carolina ")).toBe("SC");
    expect(stateCode("nc")).toBe("NC");
  });

  it("rejects anything else", () => {
    expect(stateCode("Narnia")).toBeUndefined();
  });
});

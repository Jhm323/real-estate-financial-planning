import { describe, expect, it } from "vitest";
import { addressKey } from "./address";

describe("addressKey", () => {
  it("matches spelled-out and abbreviated suffixes", () => {
    expect(addressKey("123 North Main Street", "40202")).toBe(
      addressKey("123 N. Main St", "40202"),
    );
  });

  it("matches unit spellings", () => {
    const expected = "45 oak ave unit-4b 40202";
    expect(addressKey("45 Oak Avenue Apt 4B", "40202")).toBe(expected);
    expect(addressKey("45 Oak Ave #4B", "40202-1234")).toBe(expected);
    expect(addressKey("45 Oak Ave, Unit 4b", "40202")).toBe(expected);
  });

  it("keeps different zips apart", () => {
    expect(addressKey("1 Elm St", "40202")).not.toBe(addressKey("1 Elm St", "40203"));
  });

  it("works without a zip", () => {
    expect(addressKey("1 Elm Street")).toBe("1 elm st");
  });
});

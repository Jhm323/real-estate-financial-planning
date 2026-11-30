import { describe, expect, it } from "vitest";
import { isAllowedEmail, safeNextPath } from "./config";

describe("isAllowedEmail", () => {
  const list = " Alex@Example.com, sam@example.com ";

  it("matches case- and space-insensitively", () => {
    expect(isAllowedEmail("alex@example.com", list)).toBe(true);
    expect(isAllowedEmail("SAM@example.com ", list)).toBe(true);
  });

  it("rejects everyone else, and everyone when the list is unset", () => {
    expect(isAllowedEmail("intruder@example.com", list)).toBe(false);
    expect(isAllowedEmail("alex@example.com", undefined)).toBe(false);
    expect(isAllowedEmail(undefined, list)).toBe(false);
  });
});

describe("safeNextPath", () => {
  it("keeps same-site paths", () => {
    expect(safeNextPath("/finances?home=x")).toBe("/finances?home=x");
  });

  it("refuses anything that could leave the site", () => {
    for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "", undefined, 42]) {
      expect(safeNextPath(bad)).toBe("/");
    }
  });
});

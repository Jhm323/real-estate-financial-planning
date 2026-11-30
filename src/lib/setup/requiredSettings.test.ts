import { describe, expect, it } from "vitest";
import { missingSettings, REQUIRED_SETTINGS } from "./requiredSettings";

const complete = Object.fromEntries(REQUIRED_SETTINGS.map((setting) => [setting.name, "set"]));

describe("missingSettings", () => {
  it("is empty when everything is set", () => {
    expect(missingSettings(complete)).toEqual([]);
  });

  it("lists unset and blank settings by name", () => {
    const names = missingSettings({ ...complete, DATABASE_URL: undefined, ALLOWED_EMAILS: "  " }).map((s) => s.name);
    expect(names).toEqual(["DATABASE_URL", "ALLOWED_EMAILS"]);
  });
});

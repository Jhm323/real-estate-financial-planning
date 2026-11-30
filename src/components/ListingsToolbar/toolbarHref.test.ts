import { describe, expect, it } from "vitest";
import { toolbarHref } from "./toolbarHref";

describe("toolbarHref", () => {
  it("omits defaults", () => {
    expect(toolbarHref({ sort: "newest", heartedOnly: false, showMap: true })).toBe("/");
  });

  it("encodes every active option", () => {
    expect(toolbarHref({ sort: "price-asc", city: "mount pleasant", heartedOnly: true, showMap: true })).toBe(
      "/?sort=price-asc&city=mount+pleasant&hearted=1",
    );
  });
});

describe("toolbarHref map toggle", () => {
  it("adds map=0 only when the map is hidden", () => {
    expect(toolbarHref({ sort: "newest", heartedOnly: false, showMap: false })).toBe("/?map=0");
  });

  it("keeps the Deleted tab in the link", () => {
    expect(toolbarHref({ sort: "newest", heartedOnly: false, showMap: true, showDeleted: true })).toBe("/?view=deleted");
  });
});

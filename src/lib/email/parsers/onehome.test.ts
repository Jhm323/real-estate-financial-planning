import { describe, expect, it } from "vitest";
import type { RawEmail } from "../types";
import { loadFixture } from "./fixtures/load";
import { onehomeParser } from "./onehome";

// Two real alerts merged into one email, with personal tokens replaced.
const email: RawEmail = {
  id: "msg-onehome",
  from: "cml@canopylistings.com",
  subject: "Charlotte Property Search",
  receivedAt: "2026-11-30T12:00:20Z",
  html: loadFixture("onehome-alert.html"),
};

const welcome: RawEmail = {
  ...email,
  id: "msg-welcome",
  html: '<a href="https://portal.onehome.com/en-US/properties?token=TEST">View Properties</a>',
};

describe("onehomeParser", () => {
  it("recognizes OneHome emails", () => {
    expect(onehomeParser.matches(email)).toBe(true);
    expect(onehomeParser.matches({ ...email, html: "<p>Hello</p>" })).toBe(false);
  });

  it("pulls every listing with its details, link, photo and status", () => {
    expect(onehomeParser.parse(email)).toEqual([
      {
        source: "agent-email",
        sourceRef: "msg-onehome",
        seenAt: "2026-11-30T12:00:20Z",
        address: "4401 Strangford Avenue",
        city: "Charlotte",
        state: "NC",
        zip: "28215",
        price: 405_000,
        beds: 4,
        baths: 2,
        sqft: 1593,
        status: "active",
        url: "https://portal.onehome.com/en-US/listing?token=TEST-322348307&SMS=0",
        photoUrl: expect.stringContaining("GetMedia.ashx?Key=322348307"),
      },
      expect.objectContaining({
        address: "6516 Woodfield Drive",
        price: 375_000,
        beds: 4,
        baths: 3,
        sqft: 1884,
        url: expect.stringContaining("TEST-323050712"),
      }),
    ]);
  });

  it("finds nothing in the saved-search welcome email", () => {
    expect(onehomeParser.parse(welcome)).toEqual([]);
  });
});

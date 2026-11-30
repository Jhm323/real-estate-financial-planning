import { describe, expect, it } from "vitest";
import type { RawEmail } from "../types";
import { loadFixture } from "./fixtures/load";
import { kvcoreParser } from "./kvcore";

const email: RawEmail = {
  id: "msg-kvcore",
  from: "agent@example-brokerage.com",
  subject: "114 Sample Road and 1 more - Property Alert",
  receivedAt: "2026-11-17T03:28:00Z",
  html: loadFixture("kvcore-alert.html"),
};

describe("kvcoreParser", () => {
  const sightings = kvcoreParser.parse(email);

  it("pulls each listing with its own link", () => {
    expect(sightings).toEqual([
      {
        source: "agent-email",
        sourceRef: "msg-kvcore",
        seenAt: "2026-11-17T03:28:00Z",
        address: "114 Sample Road",
        city: "Kannapolis",
        state: "NC",
        zip: "28081",
        price: 435_000,
        beds: 3,
        baths: 2.5,
        sqft: 3147,
        url: "https://links.mail.insiderealestate.com/?ref=LISTING1",
        photoUrl: "https://photos.example.net/listingphotos44/1-1.jpg",
      },
      expect.objectContaining({
        address: "550 Example Street",
        city: "Mount Pleasant",
        price: 599_000,
        sqft: undefined,
        url: "https://links.mail.insiderealestate.com/?ref=LISTING2",
        // No photo in its card: must not borrow the previous listing's or the agent's.
        photoUrl: undefined,
      }),
    ]);
  });

  it("ignores the brokerage's office address in the footer", () => {
    expect(sightings.some((s) => s.city === "Anytown")).toBe(false);
  });

  it("recognizes the platform from any agent's address", () => {
    expect(kvcoreParser.matches(email)).toBe(true);
    expect(kvcoreParser.matches({ ...email, html: "<p>hi</p>" })).toBe(false);
  });
});

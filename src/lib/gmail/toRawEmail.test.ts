import { describe, expect, it } from "vitest";
import { bareAddress, toRawEmail } from "./toRawEmail";

const encode = (text: string) => Buffer.from(text).toString("base64url");

describe("toRawEmail", () => {
  it("pulls headers and both bodies out of nested multipart", () => {
    const email = toRawEmail({
      id: "abc",
      internalDate: "1795194790000",
      payload: {
        mimeType: "multipart/mixed",
        headers: [
          { name: "From", value: "Redfin <Listings@Redfin.com>" },
          { name: "Subject", value: "Price decrease" },
        ],
        parts: [
          {
            mimeType: "multipart/alternative",
            parts: [
              { mimeType: "text/plain", body: { data: encode("Price: $1") } },
              { mimeType: "text/html", body: { data: encode("<p>Price: $1</p>") } },
            ],
          },
        ],
      },
    });

    expect(email).toEqual({
      id: "abc",
      from: "listings@redfin.com",
      subject: "Price decrease",
      receivedAt: "2026-11-20T17:13:10.000Z",
      text: "Price: $1",
      html: "<p>Price: $1</p>",
    });
  });

  it("handles single-part HTML-only messages", () => {
    const email = toRawEmail({
      id: "x",
      internalDate: "0",
      payload: { mimeType: "text/html", headers: [], body: { data: encode("<b>hi</b>") } },
    });
    expect(email.html).toBe("<b>hi</b>");
    expect(email.text).toBeUndefined();
  });

  it("rejects messages without an id", () => {
    expect(() => toRawEmail({})).toThrow("no id");
  });
});

describe("bareAddress", () => {
  it("handles plain and display-name forms", () => {
    expect(bareAddress("pat@example.com")).toBe("pat@example.com");
    expect(bareAddress('"Pat Agent" <Pat@Example.com>')).toBe("pat@example.com");
  });
});

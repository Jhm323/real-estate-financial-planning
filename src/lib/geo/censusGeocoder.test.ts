import { describe, expect, it, vi } from "vitest";
import { censusGeocoder, parseCensusResponse } from "./censusGeocoder";

const match = { result: { addressMatches: [{ coordinates: { x: -80.8652876, y: 35.2124359 } }] } };

describe("parseCensusResponse", () => {
  it("reads x as longitude and y as latitude", () => {
    expect(parseCensusResponse(match)).toEqual({ lat: 35.2124359, lng: -80.8652876 });
  });

  it("returns undefined when nothing matched", () => {
    expect(parseCensusResponse({ result: { addressMatches: [] } })).toBeUndefined();
  });

  it("rejects an unexpected shape", () => {
    expect(() => parseCensusResponse({ error: "nope" })).toThrow();
  });
});

describe("censusGeocoder", () => {
  it("sends the address as a query parameter", async () => {
    const fetchImpl = vi.fn(async () => Response.json(match));
    const result = await censusGeocoder(fetchImpl as unknown as typeof fetch)("10 Oak St, Salisbury, NC 28146");

    const url = new URL(String((fetchImpl.mock.calls[0] as unknown[])[0]));
    expect(url.searchParams.get("address")).toBe("10 Oak St, Salisbury, NC 28146");
    expect(url.searchParams.get("format")).toBe("json");
    expect(result).toEqual({ lat: 35.2124359, lng: -80.8652876 });
  });

  it("fails loudly on an HTTP error", async () => {
    const fetchImpl = vi.fn(async () => new Response("down", { status: 503 }));
    await expect(censusGeocoder(fetchImpl as unknown as typeof fetch)("x")).rejects.toThrow("HTTP 503");
  });
});

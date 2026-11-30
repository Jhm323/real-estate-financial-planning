// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import type { MapPin } from "@/lib/map/mapPins";
import { buildPopup } from "./buildPopup";

const pin: MapPin = {
  key: "k",
  lat: 35,
  lng: -80,
  tone: "fits",
  address: '<img src=x onerror="alert(1)">',
  price: 325_000,
  photoUrl: "https://img.example/1.jpg",
  cardHref: "#listing-k",
  outlookHref: "/finances?home=k",
};

describe("buildPopup", () => {
  it("shows photo, price, address and links", () => {
    const popup = buildPopup(pin);
    expect(popup.querySelector("img")?.getAttribute("src")).toBe("https://img.example/1.jpg");
    expect(popup.querySelector(".map-popup__price")?.textContent).toBe("$325,000");
    expect([...popup.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(["#listing-k", "/finances?home=k"]);
  });

  it("treats the address as text, not HTML", () => {
    const popup = buildPopup(pin);
    expect(popup.querySelectorAll("img")).toHaveLength(1);
    expect(popup.querySelector(".map-popup__address")?.textContent).toBe(pin.address);
  });

  it("drops non-https photo URLs", () => {
    expect(buildPopup({ ...pin, photoUrl: "javascript:alert(1)" }).querySelector("img")).toBeNull();
  });
});

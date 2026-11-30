// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ListingPhoto } from "./ListingPhoto";

afterEach(cleanup);

describe("ListingPhoto", () => {
  it("offers to add a photo when there is none", () => {
    render(<ListingPhoto address="1 Elm St" editHref="/edit?home=x" />);
    expect(screen.getByText("No photo")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Add a photo" }).getAttribute("href")).toBe("/edit?home=x");
  });

  it("swaps a broken photo for the add-photo prompt", () => {
    render(<ListingPhoto url="https://broken.example/p.jpg" address="1 Elm St" editHref="/edit?home=x" />);
    fireEvent.error(screen.getByAltText("Photo of 1 Elm St"));
    expect(screen.getByText("Photo didn't load")).toBeTruthy();
  });
});

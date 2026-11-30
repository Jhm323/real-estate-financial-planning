// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListingsToolbar } from "./ListingsToolbar";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

afterEach(() => {
  cleanup();
  replace.mockReset();
});

const props = { cities: ["Charlotte", "Salisbury"], shown: 57, total: 57 };

describe("ListingsToolbar", () => {
  it("changes the sort in the URL", () => {
    render(<ListingsToolbar {...props} query={{ sort: "newest", heartedOnly: false, showMap: true }} />);
    act(() => fireEvent.change(screen.getByLabelText("Sort"), { target: { value: "price-asc" } }));
    expect(replace).toHaveBeenCalledWith("/?sort=price-asc", { scroll: false });
  });

  it("keeps the sort when filtering by city and hearts", () => {
    render(<ListingsToolbar {...props} query={{ sort: "price-asc", heartedOnly: false, showMap: true }} />);
    act(() => fireEvent.change(screen.getByLabelText("City"), { target: { value: "salisbury" } }));
    expect(replace).toHaveBeenLastCalledWith("/?sort=price-asc&city=salisbury", { scroll: false });
    act(() => fireEvent.click(screen.getByLabelText("♥ Hearted only")));
    expect(replace).toHaveBeenLastCalledWith("/?sort=price-asc&hearted=1", { scroll: false });
  });

  it("shows a filtered count and clears filters", () => {
    render(<ListingsToolbar {...props} shown={4} query={{ sort: "newest", city: "salisbury", heartedOnly: true, showMap: true }} />);
    expect(screen.getByText("4 of 57 homes")).toBeTruthy();
    act(() => fireEvent.click(screen.getByRole("button", { name: "Clear filters" })));
    expect(replace).toHaveBeenCalledWith("/", { scroll: false });
  });
});

// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FavoriteButton } from "./FavoriteButton";

const setFavoriteAction = vi.fn();
vi.mock("@/app/actions", () => ({
  setFavoriteAction: (key: unknown, favorite: unknown) => setFavoriteAction(key, favorite),
}));

beforeEach(() => {
  setFavoriteAction.mockReset();
  setFavoriteAction.mockImplementation(async () => undefined);
});
afterEach(cleanup);

describe("FavoriteButton", () => {
  it("saves the new state when clicked", async () => {
    render(<FavoriteButton addressKey="1 elm st" address="1 Elm St" favorite={false} />);
    const button = screen.getByRole("button", { name: "Heart 1 Elm St" });
    expect(button.getAttribute("aria-pressed")).toBe("false");

    await act(async () => fireEvent.click(button));
    expect(setFavoriteAction).toHaveBeenCalledWith("1 elm st", true);
  });

  it("falls back to the saved state and flags the failure when saving fails", async () => {
    setFavoriteAction.mockImplementation(async () => {
      throw new Error("db down");
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<FavoriteButton addressKey="1 elm st" address="1 Elm St" favorite={false} />);

    await act(async () => fireEvent.click(screen.getByRole("button")));
    const button = screen.getByRole("button");
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.getAttribute("title")).toMatch(/Couldn't save/);
  });
});

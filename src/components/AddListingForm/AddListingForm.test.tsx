// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AddListingForm } from "./AddListingForm";

const addListingAction = vi.fn();
vi.mock("@/app/add/actions", () => ({
  addListingAction: (state: unknown, formData: FormData) => addListingAction(state, formData),
}));

afterEach(() => {
  cleanup();
  addListingAction.mockReset();
});

const prefill = {
  url: "https://www.redfin.com/NC/Salisbury/3130-Faith-Rd-28146/home/1",
  source: "redfin" as const,
  address: "3130 Faith Rd",
  city: "Salisbury",
  state: "NC",
  zip: "28146",
};

describe("AddListingForm", () => {
  it("prefills what the link revealed", () => {
    render(<AddListingForm prefill={prefill} />);
    expect((screen.getByLabelText(/Street address/) as HTMLInputElement).value).toBe("3130 Faith Rd");
    expect((screen.getByLabelText(/Zip/) as HTMLInputElement).value).toBe("28146");
  });

  it("shows the server's field errors next to the fields", async () => {
    addListingAction.mockImplementation(async () => ({ errors: { price: "Too high" } }));
    render(<AddListingForm prefill={prefill} />);

    await act(async () => fireEvent.submit(screen.getByRole("button", { name: "Add listing" }).closest("form")!));

    const price = screen.getByLabelText(/Price/);
    expect(price.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Too high")).toBeTruthy();
    const sent = addListingAction.mock.calls[0][1] as FormData;
    expect(sent.get("source")).toBe("redfin");
    expect(sent.get("url")).toBe(prefill.url);
  });
});

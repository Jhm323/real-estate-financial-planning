// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SECTION_ORDER, type SortableSectionKey } from "@/lib/layout/financeSections";
import { DragHandle } from "./DragHandle";
import { SortableSections } from "./SortableSections";

const saveSectionOrderAction = vi.fn();
vi.mock("@/app/finances/actions", () => ({
  saveSectionOrderAction: (order: unknown) => saveSectionOrderAction(order),
}));

const sections = Object.fromEntries(
  DEFAULT_SECTION_ORDER.map((key) => [
    key,
    <section key={key} data-testid="section" data-key={key}>
      <DragHandle section={key} title={key} />
    </section>,
  ]),
) as Record<SortableSectionKey, React.ReactNode>;

const renderedOrder = () => screen.getAllByTestId("section").map((el) => el.dataset.key);
const navOrder = () => screen.getAllByRole("link").map((el) => el.getAttribute("href"));
const handle = (key: string) => document.querySelector<HTMLElement>(`[data-drag-handle="${key}"]`)!;
const itemOf = (key: string) => handle(key).closest<HTMLElement>(".sortable-sections__item")!;

function dataTransfer() {
  const data = new Map<string, string>();
  return { setData: (k: string, v: string) => data.set(k, v), getData: (k: string) => data.get(k), effectAllowed: "" };
}

beforeEach(() => {
  saveSectionOrderAction.mockReset();
  saveSectionOrderAction.mockImplementation(async () => undefined);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("SortableSections", () => {
  it("moves a section with the arrow keys, updates the nav and saves", async () => {
    render(<SortableSections initialOrder={DEFAULT_SECTION_ORDER} sections={sections} />);
    await act(async () => fireEvent.keyDown(handle("buckets"), { key: "ArrowUp" }));

    expect(renderedOrder().slice(0, 2)).toEqual(["buckets", "overview"]);
    expect(navOrder().slice(0, 2)).toEqual(["#buckets", "#overview"]);
    expect(saveSectionOrderAction).toHaveBeenCalledWith(["buckets", "overview", ...DEFAULT_SECTION_ORDER.slice(2)]);
  });

  it("only makes a section draggable while its handle is pressed", () => {
    render(<SortableSections initialOrder={DEFAULT_SECTION_ORDER} sections={sections} />);
    expect(itemOf("bills").draggable).toBe(false);
    fireEvent.pointerDown(handle("bills"));
    expect(itemOf("bills").draggable).toBe(true);
    act(() => window.dispatchEvent(new Event("pointerup")));
    expect(itemOf("bills").draggable).toBe(false);
  });

  it("drops a dragged section onto another's position", async () => {
    render(<SortableSections initialOrder={DEFAULT_SECTION_ORDER} sections={sections} />);
    const transfer = dataTransfer();

    fireEvent.pointerDown(handle("mortgage"));
    fireEvent.dragStart(itemOf("mortgage"), { dataTransfer: transfer });
    fireEvent.dragOver(itemOf("overview"), { dataTransfer: transfer });
    await act(async () => fireEvent.drop(itemOf("overview"), { dataTransfer: transfer }));

    expect(renderedOrder()[0]).toBe("mortgage");
    expect(navOrder()[0]).toBe("#mortgage");
  });

  it("puts the order back and explains when saving fails", async () => {
    saveSectionOrderAction.mockImplementation(async () => {
      throw new Error("db down");
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<SortableSections initialOrder={DEFAULT_SECTION_ORDER} sections={sections} />);

    await act(async () => fireEvent.keyDown(handle("overview"), { key: "ArrowDown" }));

    expect(renderedOrder()).toEqual(DEFAULT_SECTION_ORDER);
    expect(screen.getByRole("alert").textContent).toMatch(/Couldn't save/);
  });

  it("keeps the outlook pinned first", () => {
    render(
      <SortableSections
        initialOrder={DEFAULT_SECTION_ORDER}
        sections={sections}
        outlook={<section data-testid="outlook">outlook</section>}
      />,
    );
    expect(navOrder()[0]).toBe("#outlook");
  });
});

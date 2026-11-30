"use client";

import { useEffect, useState, type DragEvent, type ReactNode } from "react";
import { SectionNav } from "@/components/SectionNav/SectionNav";
import { navSections, type SortableSectionKey } from "@/lib/layout/financeSections";
import { SortableContext } from "./SortableContext";
import { useSectionOrder } from "./useSectionOrder";
import "./SortableSections.css";

interface SortableSectionsProps {
  initialOrder: SortableSectionKey[];
  sections: Record<SortableSectionKey, ReactNode>;
  /** Pinned above the sortable sections when a home is selected. */
  outlook?: ReactNode;
}

function focusHandle(key: SortableSectionKey) {
  // Moving a node in the DOM drops focus; put it back so arrow keys keep working.
  requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-drag-handle="${key}"]`)?.focus());
}

export function SortableSections({ initialOrder, sections, outlook }: SortableSectionsProps) {
  const { order, error, announcement, move, moveBy } = useSectionOrder(initialOrder);
  const [armed, arm] = useState<SortableSectionKey | null>(null);
  const [dragging, setDragging] = useState<SortableSectionKey | null>(null);
  const [over, setOver] = useState<SortableSectionKey | null>(null);

  // A press on the handle that ends anywhere without a drag must disarm, or that
  // section would stay draggable and its text fields unselectable.
  useEffect(() => {
    if (!armed) return;
    const disarm = () => arm(null);
    window.addEventListener("pointerup", disarm, { once: true });
    return () => window.removeEventListener("pointerup", disarm);
  }, [armed]);

  const api = {
    armed,
    arm,
    moveBy: (key: SortableSectionKey, delta: number) => {
      void moveBy(key, delta);
      focusHandle(key);
    },
  };

  function endDrag() {
    setDragging(null);
    setOver(null);
    arm(null);
  }

  function dropOn(target: SortableSectionKey, event: DragEvent) {
    event.preventDefault();
    if (dragging && dragging !== target) void move(dragging, order.indexOf(target));
    endDrag();
  }

  function itemClass(key: SortableSectionKey) {
    const modifiers = [key === dragging && "sortable-sections__item--dragging", key === over && key !== dragging && "sortable-sections__item--over"];
    return ["sortable-sections__item", ...modifiers].filter(Boolean).join(" ");
  }

  return (
    <SortableContext.Provider value={api}>
      <SectionNav sections={navSections(order, Boolean(outlook))} />
      {error && <p className="sortable-sections__error" role="alert">{error}</p>}
      <p className="sortable-sections__status" aria-live="polite">{announcement}</p>

      {outlook}
      {order.map((key) => (
        <div
          key={key}
          className={itemClass(key)}
          draggable={armed === key}
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", key);
            setDragging(key);
          }}
          onDragOver={(event) => {
            if (!dragging) return;
            event.preventDefault();
            setOver(key);
          }}
          onDrop={(event) => dropOn(key, event)}
          onDragEnd={endDrag}
        >
          {sections[key]}
        </div>
      ))}
    </SortableContext.Provider>
  );
}

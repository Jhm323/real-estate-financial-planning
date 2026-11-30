"use client";

import type { KeyboardEvent } from "react";
import type { SortableSectionKey } from "@/lib/layout/financeSections";
import { useSortable } from "./SortableContext";
import "./SortableSections.css";

const KEY_DELTAS: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 };

interface DragHandleProps {
  section: SortableSectionKey;
  title: string;
}

export function DragHandle({ section, title }: DragHandleProps) {
  const { arm, moveBy } = useSortable();

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const delta = KEY_DELTAS[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    moveBy(section, delta);
  }

  return (
    <button
      type="button"
      className="drag-handle"
      data-drag-handle={section}
      aria-label={`Move ${title}. Drag, or press the up and down arrow keys.`}
      title="Drag to reorder"
      onPointerDown={() => arm(section)}
      onPointerUp={() => arm(null)}
      // Inside <summary>, a click would also open or close the section.
      onClick={(event) => event.preventDefault()}
      onKeyDown={onKeyDown}
    >
      ⋮⋮
    </button>
  );
}

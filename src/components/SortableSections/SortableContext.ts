"use client";

import { createContext, useContext } from "react";
import type { SortableSectionKey } from "@/lib/layout/financeSections";

export interface SortableApi {
  /** The section whose handle is pressed; only it is draggable, so text fields stay selectable. */
  armed: SortableSectionKey | null;
  arm: (key: SortableSectionKey | null) => void;
  moveBy: (key: SortableSectionKey, delta: number) => void;
}

export const SortableContext = createContext<SortableApi | null>(null);

export function useSortable(): SortableApi {
  const api = useContext(SortableContext);
  if (!api) throw new Error("DragHandle must be rendered inside SortableSections");
  return api;
}

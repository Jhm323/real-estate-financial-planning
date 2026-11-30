"use client";

import { useState } from "react";
import { saveSectionOrderAction } from "@/app/finances/actions";
import { FINANCE_SECTIONS, type SortableSectionKey } from "@/lib/layout/financeSections";
import { moveItem } from "@/lib/sortable/moveItem";

const SAVE_ERROR = "Couldn't save the new order. It's been put back; try again.";

/** Section order with optimistic saves: reorder now, roll back if the save fails. */
export function useSectionOrder(initialOrder: SortableSectionKey[]) {
  const [order, setOrder] = useState(initialOrder);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  async function move(key: SortableSectionKey, toIndex: number) {
    const fromIndex = order.indexOf(key);
    const next = moveItem(order, fromIndex, toIndex);
    if (next.every((item, index) => item === order[index])) return;

    const previous = order;
    setOrder(next);
    setError(null);
    setAnnouncement(`${FINANCE_SECTIONS[key].title} moved to position ${next.indexOf(key) + 1} of ${next.length}.`);
    try {
      await saveSectionOrderAction(next);
    } catch (cause) {
      console.error("Saving section order failed", cause);
      setOrder(previous);
      setError(SAVE_ERROR);
    }
  }

  const moveBy = (key: SortableSectionKey, delta: number) => move(key, order.indexOf(key) + delta);

  return { order, error, announcement, move, moveBy };
}

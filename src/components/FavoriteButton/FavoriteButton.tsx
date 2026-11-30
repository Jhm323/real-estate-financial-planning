"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setFavoriteAction } from "@/app/actions";
import "./FavoriteButton.css";

interface FavoriteButtonProps {
  addressKey: string;
  address: string;
  favorite: boolean;
}

/** Heart toggle that flips instantly and rolls back if the save fails. */
export function FavoriteButton({ addressKey, address, favorite }: FavoriteButtonProps) {
  const [shown, setShown] = useOptimistic(favorite);
  const [, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function toggle() {
    const next = !shown;
    setFailed(false);
    startTransition(async () => {
      setShown(next);
      try {
        await setFavoriteAction(addressKey, next);
      } catch (cause) {
        console.error("Saving heart failed", cause);
        setFailed(true);
      }
    });
  }

  const className = shown ? "favorite-button favorite-button--on" : "favorite-button";
  const label = shown ? `Remove heart from ${address}` : `Heart ${address}`;

  return (
    <button
      type="button"
      className={className}
      aria-pressed={shown}
      aria-label={label}
      title={failed ? "Couldn't save. Try again." : label}
      onClick={toggle}
    >
      {shown ? "♥" : "♡"}
    </button>
  );
}

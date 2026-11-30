"use client";

import { useState, useTransition } from "react";
import { setDeletedAction } from "@/app/actions";
import "./DeleteListingButton.css";

interface DeleteListingButtonProps {
  addressKey: string;
  address: string;
  deleted: boolean;
}

/** "Delete" hides a listing in the Deleted tab; "Restore" brings it back. Nothing is erased. */
export function DeleteListingButton({ addressKey, address, deleted }: DeleteListingButtonProps) {
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function toggle() {
    setFailed(false);
    startTransition(async () => {
      try {
        await setDeletedAction(addressKey, !deleted);
      } catch (cause) {
        console.error("Saving delete failed", cause);
        setFailed(true);
      }
    });
  }

  const label = deleted ? "Restore" : "Delete";
  return (
    <button
      type="button"
      className={deleted ? "delete-button delete-button--restore" : "delete-button"}
      disabled={pending}
      aria-label={`${label} ${address}`}
      title={failed ? "Couldn't save. Try again." : undefined}
      onClick={toggle}
    >
      {pending ? `${label}…` : failed ? `${label} (retry)` : label}
    </button>
  );
}

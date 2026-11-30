"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "./ListingCard.css";

interface ListingPhotoProps {
  url?: string;
  address: string;
  /** Where to add a photo when there's none or it fails to load. */
  editHref?: string;
}

function PhotoPlaceholder({ message, editHref }: { message: string; editHref?: string }) {
  return (
    <div className="listing-card__photo listing-card__photo--empty">
      <span>{message}</span>
      {editHref && (
        <Link className="listing-card__add-photo" href={editHref}>
          Add a photo
        </Link>
      )}
    </div>
  );
}

export function ListingPhoto({ url, address, editHref }: ListingPhotoProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [failedUrl, setFailedUrl] = useState<string>();

  // An image that failed before React hydrated never fires onError, so check once on mount.
  useEffect(() => {
    const image = imageRef.current;
    if (url && image?.complete && image.naturalWidth === 0) setFailedUrl(url);
  }, [url]);

  if (!url) return <PhotoPlaceholder message="No photo" editHref={editHref} />;
  if (failedUrl === url) return <PhotoPlaceholder message="Photo didn't load" editHref={editHref} />;

  return (
    // Photos come from whichever CDN each email used, so next/image's fixed host list doesn't fit.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imageRef}
      className="listing-card__photo"
      src={url}
      alt={`Photo of ${address}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedUrl(url)}
    />
  );
}

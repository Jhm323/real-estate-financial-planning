"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import { pinBounds, type MapPin } from "@/lib/map/mapPins";
import { buildPopup } from "./buildPopup";
import "maplibre-gl/dist/maplibre-gl.css";
import "./ListingsMap.css";

// Free vector tiles, no API key. https://openfreemap.org
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
// Served from /public; see scripts/copy-maplibre-worker.mjs for why.
const WORKER_URL = "/vendor/maplibre-gl-worker.mjs";
const FIT_PADDING = 48;
const MAX_FIT_ZOOM = 13;

interface ListingsMapProps {
  pins: MapPin[];
}

function markerElement(pin: MapPin): HTMLElement {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = `map-pin map-pin--${pin.tone}`;
  dot.setAttribute("aria-label", pin.address);
  return dot;
}

export function ListingsMap({ pins }: ListingsMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Create the map once. maplibre-gl needs the browser, so it's loaded here, not at import time.
  useEffect(() => {
    let cancelled = false;
    void import("maplibre-gl").then((maplibregl) => {
      if (cancelled || !containerRef.current) return;
      maplibregl.setWorkerUrl(WORKER_URL);
      const map = new maplibregl.Map({ container: containerRef.current, style: STYLE_URL, center: [-80.84, 35.23], zoom: 8 });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      map.on("load", () => setReady(true));
      map.on("error", (event: { error: unknown }) => {
        console.error("Map error", event.error);
        if (!map.loaded()) setFailed(true);
      });
      mapRef.current = map;
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Redraw pins and refit whenever the filtered list changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    let markers: Marker[] = [];
    let stale = false;

    void import("maplibre-gl").then((maplibregl) => {
      if (stale) return; // Filters changed before the module loaded; a newer run will draw.
      markers = pins.map((pin) =>
        new maplibregl.Marker({ element: markerElement(pin) })
          .setLngLat([pin.lng, pin.lat])
          .setPopup(new maplibregl.Popup({ offset: 12, maxWidth: "240px" }).setDOMContent(buildPopup(pin)))
          .addTo(map),
      );
      const bounds = pinBounds(pins);
      if (bounds) map.fitBounds(bounds, { padding: FIT_PADDING, maxZoom: MAX_FIT_ZOOM, duration: 0 });
    });
    return () => {
      stale = true;
      markers.forEach((marker) => marker.remove());
    };
  }, [pins, ready]);

  return (
    <div className="listings-map">
      <div ref={containerRef} className="listings-map__canvas" role="region" aria-label="Map of listings" />
      {failed && <p className="listings-map__error">The map couldn&apos;t load. Check your internet connection.</p>}
      <ul className="listings-map__legend" aria-label="Pin colors">
        <li className="listings-map__legend-item"><span className="map-pin map-pin--hearted" /> Hearted</li>
        <li className="listings-map__legend-item"><span className="map-pin map-pin--fits" /> Fits</li>
        <li className="listings-map__legend-item"><span className="map-pin map-pin--misses" /> Doesn&apos;t fit</li>
      </ul>
    </div>
  );
}

import type { MapPin } from "@/lib/map/mapPins";
import { formatUsd } from "@/lib/format/currency";

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function link(className: string, text: string, href: string) {
  const anchor = element("a", className, text);
  anchor.href = href;
  return anchor;
}

const isHttps = (url: string | undefined): url is string => Boolean(url?.startsWith("https://"));

/**
 * Popup content built with DOM APIs, never innerHTML: addresses and photo URLs
 * come from emails, so they're treated as untrusted text.
 */
export function buildPopup(pin: MapPin): HTMLElement {
  const root = element("div", "map-popup");
  if (isHttps(pin.photoUrl)) {
    const photo = element("img", "map-popup__photo");
    photo.src = pin.photoUrl;
    photo.alt = "";
    photo.referrerPolicy = "no-referrer";
    root.append(photo);
  }
  if (pin.price !== undefined) root.append(element("p", "map-popup__price", formatUsd(pin.price)));
  root.append(element("p", "map-popup__address", pin.address));

  const links = element("div", "map-popup__links");
  links.append(link("map-popup__link", "Show card", pin.cardHref), link("map-popup__link", "Financial outlook", pin.outlookHref));
  root.append(links);
  return root;
}

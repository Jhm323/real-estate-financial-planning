import { convert } from "html-to-text";

/** Flattens email HTML to text, keeping links as "label [url]" and images as "[img:url]". */
export function htmlToText(html: string): string {
  return convert(html, {
    wordwrap: false,
    selectors: [
      { selector: "img", options: { linkBrackets: ["[img:", "]"] } },
      // Email layouts are nested tables; without this, adjacent cells run
      // together ("$435,0003 bds") and numbers become ambiguous.
      ...["table", "tr", "td", "th"].map((selector) => ({ selector, format: "block" })),
      { selector: "a", options: { linkBrackets: ["[", "]"], hideLinkHrefIfSameAsText: true } },
    ],
  });
}

/** Collapses all whitespace so patterns can span table cells and line breaks. */
export const squish = (text: string) => text.replace(/\s+/g, " ").trim();

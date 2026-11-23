import type { CSSProperties } from "react";

/** Spread onto an element to reveal it on scroll, optionally after a delay (ms). See globals.css. */
export function reveal(delay = 0) {
  return { "data-reveal": "", style: { "--reveal-delay": `${delay}ms` } as CSSProperties };
}

/** Same motion for above-the-fold content, played on load by CSS (no JavaScript needed). */
export function enter(delay = 0) {
  return { "data-enter": "", style: { "--reveal-delay": `${delay}ms` } as CSSProperties };
}

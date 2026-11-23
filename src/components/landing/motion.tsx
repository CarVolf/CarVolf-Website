import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Small motion pieces for the landing page. The CSS lives in globals.css → "Page motion";
 * every effect is off under prefers-reduced-motion.
 */

/** Index for CSS stagger delays (calc(var(--i) * …)). */
export function idx(i: number) {
  return { "--i": i } as CSSProperties;
}

/** Button label that rolls up on hover. Screen readers hear the label once. */
export function RollLabel({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

/** Letter-by-letter shimmer; the full text is still read as one string. */
export function ShimmerText({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="shimmer" aria-hidden>
        {[...children].map((ch, i) => (
          <span key={i} style={idx(i)}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </span>
    </>
  );
}

/** An endless strip of items; two copies scroll so the loop is seamless. Pauses on hover. */
export function Marquee({ items, label }: { items: ReactNode[]; label: string }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 gap-3 pr-3">
      {items.map((item, i) => (
        <li key={i} className="shrink-0">
          {item}
        </li>
      ))}
    </ul>
  );
  return (
    <div
      role="region"
      aria-label={label}
      className={cn(
        "marquee overflow-hidden",
        "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]",
      )}
    >
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type FeatureTab = { id: string; label: string };

/*
 * A sticky row of links to each feature band, pinned under the header while the features are on
 * screen. The band crossing the middle of the screen is marked as current. Without JavaScript the
 * links still jump to their bands (ScrollStart smooths the scroll and keeps the URL clean).
 * On phones the row scrolls sideways and keeps the current tab in view.
 */
export function FeatureTabs({ tabs }: { tabs: readonly FeatureTab[] }) {
  const [active, setActive] = useState<string | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bands = tabs.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -54% 0px" }, // a thin line across the middle of the screen
    );
    bands.forEach((band) => io.observe(band));
    return () => io.disconnect();
  }, [tabs]);

  // Keep the current tab visible in the sideways-scrolling row, without moving the page.
  useEffect(() => {
    const row = rowRef.current;
    const tab = active ? row?.querySelector<HTMLElement>(`[data-tab="${active}"]`) : null;
    if (!row || !tab) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Feature areas" className="sticky top-[80px] z-20 px-2 sm:top-[92px] sm:px-5">
      <div ref={rowRef} className="glass snap-row mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1 shadow-elevation-flyout">
        {tabs.map((t) => {
          const current = active === t.id;
          return (
            <a
              key={t.id}
              href={`#${t.id}`}
              data-tab={t.id}
              aria-current={current ? "true" : undefined}
              className={cn(
                "inline-flex h-9 shrink-0 items-center rounded-full px-4 txt-compact-small-plus whitespace-nowrap transition-colors duration-[180ms] ease-standard",
                current ? "bg-white text-(--gh-grey-900)" : "text-white/75 hover:bg-white/10 hover:text-white",
              )}
            >
              {t.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

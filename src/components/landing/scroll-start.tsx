"use client";

import { useEffect } from "react";

/**
 * Refreshing the page always starts at the top of the home page.
 *
 * - The browser's scroll restoration is turned off, so a reload doesn't jump back to where the
 *   visitor was. On a reload, any #section left in the address bar is cleared too.
 * - Menu and button links to sections (href="#pricing" and so on) scroll to the section without
 *   adding #pricing to the address, so there is nothing to jump to on the next refresh. A link
 *   someone shares with a #section still opens at that section on a fresh visit.
 */
export function ScrollStart() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === "reload") {
      if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href^='#']");
      if (!(link instanceof HTMLAnchorElement)) return;
      const id = decodeURIComponent(link.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      event.preventDefault();
      link.closest("details[open]")?.removeAttribute("open"); // close the mobile menu
      target.scrollIntoView(); // CSS sets smooth scrolling, the header offset and reduced motion
      // Move keyboard focus with the scroll (as the default jump would), without a second scroll.
      if (!target.matches("a, button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

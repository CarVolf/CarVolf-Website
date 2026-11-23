"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const noop = () => () => {};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Animates a number from `from` to `to` whenever `to` changes, returning the current value.
 * Starts at `to` (server render and first paint are the real figure) unless `startFrom` is
 * given, in which case it counts up once `active` becomes true.
 */
export function useCountUp(to: number, { duration = 600, active = true, startFrom }: { duration?: number; active?: boolean; startFrom?: number } = {}) {
  const [value, setValue] = useState(to);
  const current = useRef(startFrom ?? to);
  const started = useRef(startFrom === undefined);

  useEffect(() => {
    if (!active) return;
    const from = started.current ? current.current : (startFrom ?? to);
    started.current = true;
    if (from === to || prefersReducedMotion()) {
      current.current = to;
      // Sync from an external clock (rAF) only; no animation needed.
      const id = requestAnimationFrame(() => setValue(to));
      return () => cancelAnimationFrame(id);
    }
    let frame = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - t0) / duration, 1);
      const v = from + (to - from) * easeOut(t);
      current.current = v;
      setValue(v);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, active, duration, startFrom]);

  return value;
}

/**
 * A figure that counts up from zero the first time it scrolls into view (or after `delay`
 * ms when it is above the fold). The server renders the final figure, so it reads correctly
 * without JavaScript and for screen readers.
 */
export function CountUp({
  value,
  format,
  delay = 0,
  duration = 1100,
}: {
  value: number;
  format: "inr" | "int";
  delay?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          timer = window.setTimeout(() => setActive(true), delay);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [delay]);

  const shown = useCountUp(value, { duration, active, startFrom: 0 });
  // Server and reduced motion show the real figure; otherwise hold at zero until the count starts.
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const still = !hydrated || prefersReducedMotion();
  const display = still ? value : active ? shown : 0;
  const n = Math.round(display);
  const text = format === "inr" ? `₹${n.toLocaleString("en-IN")}` : n.toLocaleString("en-IN");
  return (
    <span ref={ref} suppressHydrationWarning>
      {text}
    </span>
  );
}

"use client";

import { useEffect, useRef } from "react";

/*
 * Looping garage footage behind the hero headline. Source and license: README → "Hero video".
 *
 * The markup ships with preload="none" and no autoplay, so the static HTML shows only the poster
 * and the video never holds up first paint. After hydration the clip starts only when all of these hold:
 *  - the visitor hasn't asked for reduced motion,
 *  - the screen is at least 640px wide (phones keep the poster to save data and battery),
 *  - Save-Data isn't on.
 * It pauses while the hero is off screen, and stops again if reduced motion is switched on.
 */
const PLAY_QUERY = "(prefers-reduced-motion: no-preference) and (min-width: 640px)";

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;

    const mq = window.matchMedia(PLAY_QUERY);
    let onScreen = true;

    function sync() {
      if (!video) return;
      if (mq.matches && onScreen) {
        video.muted = true; // React doesn't reflect `muted` to the attribute; autoplay needs it set
        if (video.preload !== "auto") video.preload = "auto";
        video.play().catch(() => {}); // blocked autoplay just leaves the poster
      } else if (!video.paused) {
        video.pause();
      }
    }

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(video);
    mq.addEventListener("change", sync);
    sync();
    return () => {
      io.disconnect();
      mq.removeEventListener("change", sync);
    };
  }, []);

  return (
    <video
      ref={ref}
      aria-hidden
      tabIndex={-1}
      className="absolute inset-0 size-full object-cover"
      poster="/media/hero-garage-poster.jpg"
      preload="none"
      muted
      loop
      playsInline
      disablePictureInPicture
      disableRemotePlayback
    >
      {/* MP4 (H.264) only: every current browser plays it, and it's encoded without ffmpeg (README → Hero video). */}
      <source src="/media/hero-garage.mp4" type="video/mp4" />
    </video>
  );
}

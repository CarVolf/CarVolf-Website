"use client";

import { useEffect, useRef } from "react";

/*
 * Looping garage footage behind the hero headline. Source and license: README → "Hero video".
 *
 * The markup ships with preload="none" and no autoplay, so the static HTML shows only the poster
 * and the video never holds up first paint. After hydration the clip starts only when all of these hold:
 *  - the visitor hasn't asked for reduced motion,
 *  - Save-Data isn't on.
 * Phones play it too: the clip is about 1.4 MB, and iOS Low Power Mode or a data saver still keeps
 * the poster (play() is refused, see below).
 * It pauses while the hero is off screen or the tab is hidden, and stops again if reduced motion is
 * switched on.
 *
 * Browsers also pause a muted background clip on their own: when the tab or window is hidden, in
 * power-saving modes, or when another player takes over. Nothing on the page changes when that
 * happens, so the clip used to stay frozen on one frame until a reload. Now it resumes when the tab
 * comes back (visibilitychange, pageshow) and after any pause it didn't ask for. If the browser
 * refuses autoplay outright, the poster stays until the tab is shown again, and repeated refusals are
 * capped so it never loops play/pause.
 */
const PLAY_QUERY = "(prefers-reduced-motion: no-preference)";
/** Back-to-back resumes allowed after outside pauses, before waiting for the tab to be shown again. */
const MAX_RESUMES = 3;

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;

    const mq = window.matchMedia(PLAY_QUERY);
    let onScreen = true;
    let blocked = false; // the browser refused playback; wait for the tab to be shown again
    let resumes = 0; // resumes since playback last ran normally
    let pausing = false; // a pause we asked for, not one from the browser
    let retry: ReturnType<typeof setTimeout> | undefined;

    const shouldPlay = () => mq.matches && onScreen && document.visibilityState === "visible" && !blocked;

    function sync() {
      if (!video) return;
      clearTimeout(retry);
      if (shouldPlay()) {
        if (!video.paused) return;
        video.muted = true; // React doesn't reflect `muted` to the attribute; autoplay needs it set
        if (video.preload !== "auto") video.preload = "auto";
        video.play().catch((err: unknown) => {
          // NotAllowedError: autoplay or power saving refused it, so keep the poster for now.
          // AbortError and others: a pause or reload interrupted it; the next event retries.
          if (err instanceof DOMException && err.name === "NotAllowedError") blocked = true;
        });
      } else if (!video.paused) {
        pausing = true;
        video.pause();
      }
    }

    // A pause we didn't ask for: try again shortly, a few times at most.
    function onPause() {
      if (pausing) {
        pausing = false;
        return;
      }
      if (!shouldPlay() || resumes >= MAX_RESUMES) return;
      resumes += 1;
      clearTimeout(retry);
      retry = setTimeout(sync, 500);
    }
    // Playback has run on its own for 2 seconds since it last started: outside pauses get a fresh
    // allowance. Wall-clock time, not currentTime, so the loop wrapping to 0 doesn't matter.
    let playingSince = 0;
    function onPlaying() {
      playingSince = performance.now();
    }
    function onTimeUpdate() {
      if (resumes && video && !video.paused && performance.now() - playingSince > 2000) resumes = 0;
    }
    // Tab or window shown again (or restored from the back/forward cache): start over.
    function onShown() {
      if (document.visibilityState !== "visible") return sync();
      blocked = false;
      resumes = 0;
      sync();
    }

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(video);
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", onShown);
    window.addEventListener("pageshow", onShown);
    video.addEventListener("pause", onPause);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("timeupdate", onTimeUpdate);
    sync();
    return () => {
      clearTimeout(retry);
      io.disconnect();
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", onShown);
      window.removeEventListener("pageshow", onShown);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("timeupdate", onTimeUpdate);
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

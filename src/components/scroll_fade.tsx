"use client";

// Tracks how far the first screen has been scrolled and stores it in
// CSS variables on <html>:
//   --hero-fade: 1 = at the top (hero fully visible), 0 = scrolled past.
//                The hero uses it as opacity; the game modes use (1 - it).
//   --scroll-y:  scroll position in px, for the collage depth effect.

import { useEffect } from "react";


const FADE_DISTANCE = 0.6;   // fully faded after scrolling 60% of the screen height


export function ScrollFade() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;

    function update() {
      frame = 0;

      const distance = window.innerHeight * FADE_DISTANCE;
      const fade = Math.min(Math.max(1 - window.scrollY / distance, 0), 1);

      root.style.setProperty("--hero-fade", fade.toFixed(3));
      root.style.setProperty("--scroll-y", String(Math.round(window.scrollY)));
    }

    function on_scroll() {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener("scroll", on_scroll, { passive: true });
    window.addEventListener("resize", on_scroll);

    return () => {
      window.removeEventListener("scroll", on_scroll);
      window.removeEventListener("resize", on_scroll);
      cancelAnimationFrame(frame);
      root.style.removeProperty("--hero-fade");
      root.style.removeProperty("--scroll-y");
    };
  }, []);

  return null;
}

"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// Smooth, weighted scrolling. Turned off for people who prefer reduced motion.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: { offset: -72 },
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    // Let other components pause scrolling (menu, lightbox) and scroll programmatically.
    const stop = () => lenis.stop();
    const start = () => lenis.start();
    const scrollTo = (e: Event) => {
      const target = (e as CustomEvent<string | number>).detail;
      if (typeof target === "number") lenis.scrollTo(target, { duration: 1.8 });
      else lenis.scrollTo(target, { offset: -72 });
    };
    window.addEventListener("dasa:scroll-stop", stop);
    window.addEventListener("dasa:scroll-start", start);
    window.addEventListener("dasa:scroll-to", scrollTo);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("dasa:scroll-stop", stop);
      window.removeEventListener("dasa:scroll-start", start);
      window.removeEventListener("dasa:scroll-to", scrollTo);
      lenis.destroy();
    };
  }, []);

  return null;
}

/** Scroll to a section id, using Lenis when it is running. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (document.documentElement.classList.contains("lenis")) {
    window.dispatchEvent(new CustomEvent("dasa:scroll-to", { detail: `#${id}` }));
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/** Scroll to an exact page position, using Lenis when it is running. */
export function scrollToY(y: number) {
  if (document.documentElement.classList.contains("lenis")) {
    window.dispatchEvent(new CustomEvent("dasa:scroll-to", { detail: y }));
  } else {
    window.scrollTo({ top: y, behavior: "smooth" });
  }
}

export function lockScroll(locked: boolean) {
  document.body.classList.toggle("no-scroll", locked);
  window.dispatchEvent(new Event(locked ? "dasa:scroll-stop" : "dasa:scroll-start"));
}

"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export type Frame = {
  /** Seconds since the section was first drawn, and since the last frame. */
  t: number;
  dt: number;
  /** 0 when the section reaches the top of the screen, 1 when it is about to leave. */
  p: number;
  vw: number;
  vh: number;
  /** Visitor asked for less motion: called once, and again on resize. */
  still: boolean;
};

/** Calls `draw` on every frame while the element is on screen, and not otherwise. */
export function useFrame(ref: React.RefObject<HTMLElement | null>, draw: (f: Frame) => void, rest = 1) {
  const reduce = useReducedMotion();
  const fn = useRef(draw);
  useEffect(() => {
    fn.current = draw;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let last = 0;
    let t = 0;
    const run = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      t += dt;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = reduce ? rest : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      fn.current({ t: reduce ? 0.4 : t, dt, p, vw: document.documentElement.clientWidth, vh, still: Boolean(reduce) });
      if (!reduce) raf = requestAnimationFrame(run);
    };
    const go = () => {
      cancelAnimationFrame(raf);
      last = 0;
      raf = requestAnimationFrame(run);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) go();
      },
      { rootMargin: "80px" }
    );
    io.observe(el);
    if (reduce) window.addEventListener("resize", go);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", go);
    };
  }, [ref, reduce, rest]);
}

/** Size a canvas to its box, clear it, and return a context in CSS pixels. */
export function sheet(cv: HTMLCanvasElement, max = 2) {
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  const k = Math.min(window.devicePixelRatio || 1, max);
  const W = Math.round(w * k);
  const H = Math.round(h * k);
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const c = cv.getContext("2d")!;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c, w, h };
}

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of p between a and b, eased at both ends. */
export const seg = (p: number, a: number, b: number) => {
  const x = clamp((p - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));

/** Where letter i of a word flies in from: below, above, left or right in turn. */
export function from(i: number, n: number): [number, number, number] {
  const k = (i * 5 + n) % 4;
  const side = i < n / 2 ? -1 : 1;
  return k === 0 ? [0, 1, 14] : k === 1 ? [side, 0.15, -8] : k === 2 ? [0, -1, -12] : [side * 0.7, 0.8, 18 * side];
}

/** A round hole with a brushed, uneven edge, as a clip-path. The edge drifts slowly with t. */
export function wash(r: number, x: number, y: number, t = 0, seed = 0, rough = 0.055) {
  const pts: string[] = [];
  const n = 180;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k =
      1 +
      rough * (0.5 * Math.sin(a * 3 + seed + t * 0.5) + 0.32 * Math.sin(a * 7 - seed * 2 + t * 0.3) + 0.16 * Math.sin(a * 13 + seed * 5) + 0.08 * Math.sin(a * 29 + seed));
    pts.push(`${(x + Math.cos(a) * r * k).toFixed(1)}px ${(y + Math.sin(a) * r * k).toFixed(1)}px`);
  }
  return `polygon(${pts.join(",")})`;
}

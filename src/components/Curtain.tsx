"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { drawFigure, type Kind } from "@/lib/folk";
import { visit } from "@/lib/route";
import { clamp, sheet } from "@/lib/useFrame";

const COVER = 430;
const LIFT = 620;
const LINE: Kind[] = ["drummer", "dancer", "piper"];

/** Outline of the brushed hole, as an SVG path. */
function brush(r: number, x: number, y: number) {
  let d = "";
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const k = 1 + 0.03 * Math.sin(a * 3 + 1) + 0.022 * Math.sin(a * 7) + 0.01 * Math.sin(a * 13 + 2);
    d += `${i ? "L" : "M"}${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}`;
  }
  return `${d}Z`;
}

/**
 * Between pages: brick paints outwards from where you clicked, the figures walk
 * across, and the wall opens onto the next page. Plain links keep working
 * without it, and it steps aside for new tabs, downloads and reduced motion.
 */
export default function Curtain() {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    let busy = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const go = (url: URL, x: number, y: number) => {
      busy = true;
      visit.moved = true;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.12;
      const t0 = performance.now();
      let opened = 0;
      let pushed = false;
      let settled = 0;
      el.style.visibility = "visible";
      const step = (now: number) => {
        const t = now - t0;
        const c = clamp(t / COVER);
        if (!opened) el.style.clipPath = `path("${brush(far * (1 - Math.pow(1 - c, 2.4)), x, y)}")`;
        if (cv.current) {
          const s = sheet(cv.current, 1.5);
          const k = clamp((t - 160) / 200);
          s.c.globalAlpha = k;
          LINE.forEach((f, i) =>
            drawFigure(s.c, f, t / 900 + i, { x: s.w / 2 + (1 - i) * 176 + (t - 500) * 0.12, y: s.h - 8, size: 210, color: "#f7ecdd", walk: 1, phase: t / 105 + i })
          );
        }
        if (c >= 1 && !pushed) {
          pushed = true;
          router.push(url.pathname + url.search + url.hash);
        }
        if (pushed && !opened) {
          const there = window.location.pathname === url.pathname && window.location.search === url.search;
          if (there && !settled) settled = now;
          // a short beat for the new page to paint, and never longer than 1.8 s
          if ((settled && now - settled > 150) || t > 1800) {
            opened = now;
            window.dispatchEvent(new Event("scroll")); // let the header read the new page
          }
        }
        if (opened) {
          const o = clamp((now - opened) / LIFT);
          const r = Math.hypot(w, h) * 0.62 * Math.pow(o, 2.1);
          el.style.clipPath = `path(evenodd, "M0 0H${w}V${h}H0Z${brush(r, w / 2, h / 2)}")`;
          if (o >= 1) {
            el.style.visibility = "hidden";
            busy = false;
            return;
          }
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || still.matches) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || !a.href || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href);
      const here = window.location;
      if (url.origin !== here.origin || (url.pathname === here.pathname && url.search === here.search)) return;
      if (url.pathname.startsWith("/admin")) return;
      e.preventDefault();
      e.stopPropagation();
      if (busy) return;
      const r = a.getBoundingClientRect();
      go(url, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
    };
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      cancelAnimationFrame(raf);
    };
  }, [router]);

  return (
    <div ref={box} className="curtain brick" aria-hidden="true">
      <canvas ref={cv} className="painted" />
    </div>
  );
}

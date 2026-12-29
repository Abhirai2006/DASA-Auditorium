"use client";

import { useEffect, useRef } from "react";

/**
 * Small reactions for the whole site, from one listener and one loop:
 *  - data-drift="0.08"  moves a little slower or faster than the page (parallax)
 *  - .btn, .icon-btn    lean towards the pointer
 *  - data-cue="Open"    a dab of paint with that word follows the pointer
 * Nothing runs for visitors who ask for less motion; the pointer parts need a mouse.
 */
export default function Touch() {
  const dab = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let raf = 0;
    let x = -200, y = -200, dx = -200, dy = -200, grow = 0, want = 0;
    let pull: HTMLElement | null = null;
    let last = -1;
    let drift: HTMLElement[] = [];
    const find = () => (drift = [...document.querySelectorAll<HTMLElement>("[data-drift]")]);
    find();
    // pages change without a reload, so look again when the document does
    const mo = new MutationObserver(find);
    mo.observe(document.body, { childList: true, subtree: true });

    const letGo = () => {
      pull?.style.setProperty("--px", "0px");
      pull?.style.setProperty("--py", "0px");
      pull = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      read(e.target as Element);
    };
    const read = (t: Element) => {
      const cue = t.closest?.<HTMLElement>("[data-cue]")?.dataset.cue;
      const label = dab.current?.firstElementChild;
      want = cue && !t.closest("a") ? 1 : 0;
      if (want && label && label.textContent !== cue) label.textContent = cue!;
      const b = t.closest?.<HTMLElement>(".btn, .icon-btn");
      if (b !== pull) letGo();
      if (b) {
        pull = b;
        const r = b.getBoundingClientRect();
        b.style.setProperty("--px", `${((x - r.left - r.width / 2) * 0.18).toFixed(1)}px`);
        b.style.setProperty("--py", `${((y - r.top - r.height / 2) * 0.26).toFixed(1)}px`);
      }
    };
    const onLeave = () => {
      want = 0;
      letGo();
    };

    const loop = () => {
      const sy = window.scrollY;
      if (sy !== last) {
        last = sy;
        // the page moved under a resting pointer: check what is there now
        if (mouse && x >= 0) {
          const under = document.elementFromPoint(x, y);
          if (under) read(under);
        }
        const vh = window.innerHeight;
        for (const el of drift) {
          const r = (el.parentElement ?? el).getBoundingClientRect();
          if (r.bottom < -vh * 0.3 || r.top > vh * 1.3) continue;
          el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * Number(el.dataset.drift)).toFixed(1)}px`;
        }
      }
      if (mouse && dab.current && (want || grow > 0.01)) {
        dx += (x - dx) * 0.22;
        dy += (y - dy) * 0.22;
        grow += (want - grow) * 0.2;
        dab.current.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${grow.toFixed(3)})`;
      } else {
        dx = x;
        dy = y;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    if (mouse) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return (
    <div ref={dab} className="dab" aria-hidden="true">
      <span />
    </div>
  );
}

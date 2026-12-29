"use client";

import { useRef } from "react";
import type { GalleryPhoto } from "@/lib/content";
import { clamp, lerp, outExpo, seg, useFrame, wash } from "@/lib/useFrame";

/** The first gallery photograph gets an entrance: a dab of paint that opens to fill the screen. */
export default function Showcase({ photo, onOpen }: { photo: GalleryPhoto; onOpen: () => void }) {
  const sec = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLButtonElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const a = useRef<HTMLSpanElement>(null);
  const b = useRef<HTMLSpanElement>(null);
  const cap = useRef<HTMLParagraphElement>(null);
  useFrame(
    sec,
    ({ t, vw, vh, p, still }) => {
      if (!view.current || !img.current || !a.current || !b.current || !cap.current || !sec.current) return;
      const arrive = still ? 1 : outExpo(clamp((vh - sec.current.getBoundingClientRect().top) / (vh * 1.05)));
      const k = still ? 1 : seg(p, 0.04, 0.72);
      const wide = vw >= 800;
      const r = lerp(Math.min(vw, vh) * (wide ? 0.24 : 0.32) * arrive, Math.hypot(vw, vh) * 0.62, Math.pow(k, 1.6));
      view.current.style.clipPath = k >= 1 ? "none" : wash(r, vw / 2, vh * 0.52, t, 4.2, 0.06);
      img.current.style.transform = `scale(${lerp(1.35, 1, k)})`;
      // the words make room for the photograph
      a.current.style.transform = `translate3d(${-lerp(0, vw * 0.9, Math.pow(k, 1.3)) - (1 - arrive) * vw * 0.3}px,0,0)`;
      b.current.style.transform = `translate3d(${lerp(0, vw * 0.9, Math.pow(k, 1.3)) + (1 - arrive) * vw * 0.3}px,0,0)`;
      const c = still ? 1 : seg(p, 0.66, 0.82);
      cap.current.style.opacity = String(c);
      cap.current.style.transform = `translate3d(0,${(1 - c) * 30}px,0)`;
    },
    1
  );
  return (
    <div ref={sec} className="show">
      <div className="show__pin">
        <h2 id="gallery-title" className="show__title">
          <span ref={a}>Performances</span> <span ref={b}>and people</span>
        </h2>
        <button ref={view} className="show__view" onClick={onOpen} data-cue="Open" aria-label={`Open photo: ${photo.caption}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
          <img ref={img} src={photo.src} alt="" loading="lazy" decoding="async" />
        </button>
        <p ref={cap} className="show__cap">
          {photo.caption}
        </p>
      </div>
    </div>
  );
}

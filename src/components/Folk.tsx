"use client";

import { useRef } from "react";
import { drawFigure, type Kind } from "@/lib/folk";
import { play, warm } from "@/lib/sound";
import { sheet, useFrame } from "@/lib/useFrame";

/** One painted figure, or a row of them, dancing. Tap one and it jumps and plays. */
export default function Folk({
  kinds, color = "#f6ebdc", gap = "#a0543a", size = 0.8, className = "", speed = 0.6,
}: {
  kinds: Kind[]; color?: string; gap?: string; size?: number; className?: string; speed?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const hop = useRef<{ y: number; v: number }[]>([]);
  useFrame(box, ({ t, dt }) => {
    if (!cv.current) return;
    const { c, w, h } = sheet(cv.current);
    const s = Math.min(h * size, (w / kinds.length) * 1.35);
    const side = Math.min(s * 0.48, w / 2); // room for an outstretched arm at each end
    kinds.forEach((k, i) => {
      const o = (hop.current[i] ??= { y: 0, v: 0 });
      o.v -= 420 * dt;
      o.y = Math.max(0, o.y + o.v * dt);
      if (o.y === 0) o.v = 0;
      drawFigure(c, k, t * speed + i * 0.37, { x: kinds.length > 1 ? side + ((w - side * 2) * i) / (kinds.length - 1) : w / 2, y: h - s * 0.05, size: s, color, gap, hop: o.y, flip: i % 3 === 2 });
    });
  });
  return (
    <div ref={box} className={`folk ${className}`} aria-hidden="true">
      <canvas
        ref={cv}
        onPointerEnter={() => warm(kinds)}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const i = Math.min(kinds.length - 1, Math.floor(((e.clientX - r.left) / r.width) * kinds.length));
          if (hop.current[i]) hop.current[i].v = 130;
          play(kinds[i]);
        }}
      />
    </div>
  );
}

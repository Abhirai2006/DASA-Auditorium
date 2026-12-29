"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "./Header";
import { drawFigure, drawSun, drawTree, type Kind } from "@/lib/folk";
import { play, warm } from "@/lib/sound";
import { clamp, lerp, sheet, useFrame } from "@/lib/useFrame";

const PAINT = "#f7ecdd";
const HIDING: [Kind, number, number][] = [["child", 0.1, 0.5], ["yaksha", 0.86, 0.62], ["drummer", 0.7, 0.36], ["reader", 0.3, 0.3], ["dancer", 0.52, 0.72]];

/** 404: the wall at night. One lost figure follows the pointer with a lamp and finds the others. */
export default function Lost() {
  const sec = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const aim = useRef<{ x: number; y: number } | null>(null);
  const me = useRef({ x: -80, ph: 0, dir: 1, go: 0, lx: 0, ly: 0 });

  useFrame(sec, ({ t, dt, still }) => {
    if (!cv.current || !dark.current) return;
    const { c, w, h } = sheet(cv.current, 1.75);
    const g = h - 58;
    const S = clamp(h * 0.27, 130, 230);
    const m = me.current;
    // with no pointer yet, wander from side to side
    const tx = still ? w * 0.68 : aim.current ? aim.current.x : w * (0.5 + 0.34 * Math.sin(t * 0.32 + 0.6));
    const d = tx - m.x;
    const v = still ? 0 : clamp(d * 1.8, -w * 0.32, w * 0.32) * (Math.abs(d) > 26 ? 1 : 0);
    if (still) m.x = tx;
    m.x += v * dt;
    if (Math.abs(v) > 12) m.dir = Math.sign(v);
    m.go = lerp(m.go, clamp(Math.abs(v) / 90), 0.15);
    m.ph += (Math.abs(v) / (S * 0.13)) * dt;

    drawTree(c, w * 0.17, g, S * 1.7, t, 1, PAINT);
    drawSun(c, w * 0.9, h * 0.24, h * 0.07, t, PAINT);
    HIDING.forEach(([k, x, z], i) => drawFigure(c, k, t * 0.55 + i, { x: w * x, y: g, size: S * (0.55 + z * 0.4), color: PAINT, flip: i % 2 === 1 }));
    drawFigure(c, "lamp", t, { x: m.x, y: g, size: S, color: PAINT, walk: m.go, phase: m.ph, flip: m.dir < 0 });

    // light pools around the lamp, and reaches toward the pointer
    const lx = m.x + m.dir * S * 0.26;
    const ly = g - S * 0.56;
    m.lx = lerp(m.lx || lx, aim.current ? lerp(lx, aim.current.x, 0.35) : lx, 0.12);
    m.ly = lerp(m.ly || ly, aim.current ? lerp(ly, aim.current.y, 0.55) : ly, 0.12);
    dark.current.style.setProperty("--lx", `${m.lx}px`);
    dark.current.style.setProperty("--ly", `${m.ly}px`);
    dark.current.style.setProperty("--lr", `${Math.max(w * 0.2, 230) * (1 + Math.sin(t * 7) * 0.012 + Math.sin(t * 2.3) * 0.02)}px`);
  });

  return (
    <>
      <Header onHome={false} />
      <main
        id="main"
        ref={sec}
        className="lost brick"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          aim.current = { x: e.clientX - r.left, y: e.clientY - r.top };
        }}
        onPointerEnter={() => warm(["lamp"])}
        onPointerDown={() => play("lamp")}
      >
        <div className="painted lost__paint" aria-hidden="true">
          <span className="lost__num">404</span>
          <canvas ref={cv} />
          <div className="wall__band" />
        </div>
        <div ref={dark} className="lost__dark" aria-hidden="true" />
        <div className="container lost__text">
          <h1>This page isn&apos;t on the wall</h1>
          <p>The link may be old, or the page may have moved. Bring the lamp and have a look around.</p>
          <div>
            <Link className="btn btn--paint" href="/">
              Back to the homepage <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="btn btn--line" href="/whats-on/">
              See what&apos;s on
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

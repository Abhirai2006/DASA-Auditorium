"use client";

import { useRef } from "react";
import { drawFigure, drawTree, drawSun } from "@/lib/folk";
import { legacy } from "@/lib/site";
import { clamp, outExpo, sheet, useFrame } from "@/lib/useFrame";
import Pop from "./Pop";
import Reveal from "./Reveal";

const RED = "#97402a";
const GAP = "#f3eee5";

/** One small painted scene for each part of Dr. Sirur's story. */
function scene(c: CanvasRenderingContext2D, i: number, w: number, h: number, t: number) {
  const g = h - 14;
  const o = { color: RED, gap: GAP };
  const s = Math.min(h * 0.6, w * 0.6);
  if (i === 0) {
    drawTree(c, w * 0.68, g, Math.min(h * 0.8, w * 0.74), t, 1, RED);
    drawFigure(c, "doctor", t * 0.5, { x: w * 0.24, y: g, size: s, ...o });
  } else if (i === 1) {
    drawFigure(c, "doctor", t * 0.5, { x: w * 0.34, y: g, size: s, ...o });
    drawFigure(c, "patient", t * 0.5, { x: w * 0.64, y: g, size: s, flip: true, ...o });
  } else if (i === 2) {
    const m = Math.sin(t * Math.PI) * s * 0.07;
    c.fillStyle = RED;
    c.strokeStyle = GAP;
    c.lineWidth = 1.5;
    for (const [x, y] of [[0.42, 0.055], [0.58, 0.055], [0.5, 0.155]]) {
      c.beginPath();
      c.arc(w * x, g - h * y, h * 0.056, 0, 7);
      c.fill();
      for (const r of [0.036, 0.018]) {
        c.beginPath();
        c.arc(w * x, g - h * y, h * r, 0, 7);
        c.stroke();
      }
    }
    c.strokeStyle = RED;
    c.lineWidth = 3;
    c.beginPath();
    const y = g - s * 0.5;
    c.moveTo(w * 0.27 + m, y);
    for (let k = 0; k <= 22; k++) c.lineTo(w * (0.3 + 0.4 * (k / 22)) + m, y + (k % 2 ? 5 : 0));
    c.lineTo(w * 0.73 + m, y);
    c.stroke();
    drawFigure(c, "sawyer", t, { x: w * 0.17, y: g, size: s, ...o });
    drawFigure(c, "sawyer", t + 0.5, { x: w * 0.83, y: g, size: s, flip: true, ...o });
  } else if (i === 3) {
    drawFigure(c, "child", t * 0.4, { x: w * 0.24, y: g, size: s * 0.6, ...o });
    drawFigure(c, "mother", t * 0.5, { x: w * 0.5, y: g, size: s, ...o });
    drawFigure(c, "reader", t * 0.5, { x: w * 0.76, y: g, size: s * 0.72, ...o });
  } else {
    drawSun(c, w * 0.5, h * 0.17, h * 0.12, t, RED);
    drawFigure(c, "drummer", t * 0.6, { x: w * 0.17, y: g, size: s * 0.82, ...o });
    drawFigure(c, "dancer", t * 0.6, { x: w * 0.52, y: g, size: s * 0.88, ...o });
    drawFigure(c, "kolata", t * 0.6, { x: w * 0.83, y: g, size: s * 0.82, ...o });
  }
}

function Panel({ i }: { i: number }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const seen = useRef(-1);
  useFrame(box, ({ t, still }) => {
    if (!cv.current || !box.current) return;
    const r = box.current.getBoundingClientRect();
    if (seen.current < 0 && r.top < window.innerHeight * 0.86) seen.current = t;
    const { c, w, h } = sheet(cv.current);
    const k = still ? 1 : seen.current < 0 ? 0 : outExpo(clamp((t - seen.current - i * 0.12) / 1.5));
    c.save();
    c.beginPath(); // brushed on from the left
    c.rect(0, 0, w * k, h);
    c.clip();
    scene(c, i, w, h, t);
    c.restore();
  });
  return (
    <div ref={box} className="frieze__scene" aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}

export default function Frieze() {
  return (
    <section className="sec legacy3 edge" id="legacy" aria-labelledby="legacy-title">
      <div className="container">
        <div className="head">
          <Pop id="legacy-title" text="Dr. Annajirao Sirur" />
          <Reveal className="head__intro" delay={0.1}>
            <p>
              DASA is named in honour of a physician who made Dharwad his home in 1912. The institution carries his name
              into a new chapter, rooted in the city&apos;s cultural and educational heritage.
            </p>
          </Reveal>
        </div>
      </div>
      <ol className="frieze" tabIndex={0} aria-label="His story, in five scenes">
        {legacy.map((l, i) => (
          <li key={l.title}>
            <Panel i={i} />
            <h3>{/^\d+$/.test(l.year) ? `${l.year}: ${l.title}` : l.title}</h3>
            <p>{l.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

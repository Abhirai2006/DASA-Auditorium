"use client";

import { useRef } from "react";
import { drawFigure, drawTree, type Kind } from "@/lib/folk";
import { spaces } from "@/lib/site";
import { clamp, lerp, sheet, useFrame } from "@/lib/useFrame";
import Booking from "./Booking";
import Pop from "./Pop";

const VIEW: Record<string, { src: string; alt: string; note?: string }> = {
  "main-auditorium": { src: "/building/seats.webp", alt: "Design visualisation of the auditorium, looking from the stage to the raked seats under timber ribs" },
  "rehearsal-room": { src: "/building/rehearsal.webp", alt: "Design visualisation of the rehearsal hall, with dancers, musicians and traditional paintings" },
  "conference-room": { src: "/building/conference.webp", alt: "Design visualisation of the conference room, with a long timber table and bamboo blinds" },
  "exhibition-space": { src: "/building/aisle.webp", alt: "Design visualisation of a side aisle hung with traditional paintings" },
};
const LEAD: Kind[] = ["walker", "drummer", "dancer", "child", "piper"];
const INK = "#f7ecdd";

/** Spaces as a walk through the building: the figures step forward as you scroll. */
export default function Walk() {
  const sec = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const memo = useRef({ x: 0, go: 0, ph: 0, back: false });

  useFrame(
    sec,
    ({ t, dt, p, vw, still }) => {
      if (!track.current || !cv.current) return;
      const pinned = !still && vw >= 960;
      const far = Math.max(0, track.current.scrollWidth - vw);
      const x = pinned ? p * far : 0;
      track.current.style.transform = pinned ? `translate3d(${-x}px,0,0)` : "";
      const m = memo.current;
      const v = dt ? (x - m.x) / dt : 0;
      m.x = x;
      m.go = lerp(m.go, clamp(Math.abs(v) / 260), 0.12);
      // Steps match the ground passing underneath, up to a brisk walk. When you
      // scroll back up they turn round, so they always walk the way they face.
      const size = cv.current.clientHeight * 0.0086;
      m.ph += Math.min((Math.abs(v) * Math.PI) / (22 * size), 10.5) * dt;
      if (Math.abs(v) > 60) m.back = v < 0;
      if (pinned)
        track.current.querySelectorAll<HTMLElement>(".room__view").forEach((v) => {
          const r = v.getBoundingClientRect();
          if (r.right < 0 || r.left > vw) return;
          const side = clamp((r.left + r.width / 2 - vw / 2) / vw, -1, 1);
          const pic = v.firstElementChild as HTMLElement | null;
          if (pic?.tagName === "IMG") pic.style.transform = `translate3d(${side * -7}%,0,0) scale(1.16)`;
        });
      if (band.current) band.current.style.backgroundPositionX = `${-x}px`;
      if (!pinned) return;
      const { c, w, h } = sheet(cv.current, 1.75);
      LEAD.forEach((k, i) =>
        drawFigure(c, k, t * 0.55 + i * 0.3, {
          x: w * lerp(0.27, 0.68, p) + (2 - i) * h * 0.78, y: h - 2, size: h * (k === "child" ? 0.62 : 0.86), color: INK, gap: "#545a48",
          walk: m.go, phase: m.ph + i * 1.3, flip: m.back,
        })
      );
    },
    0
  );

  return (
    <section className="walk plaster edge edge--sage" id="spaces" aria-labelledby="spaces-title">
      <div ref={sec} className="walk__run">
        <div className="walk__pin">
          <ul ref={track} className="walk__track">
            <li className="walk__intro">
              <Pop id="spaces-title" text="Five spaces, one walk" />
            </li>
            {spaces.map((s) => {
              const v = VIEW[s.id];
              return (
                <li key={s.id} className="room">
                  <div className="room__view">
                    {v ? (
                      // eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP
                      <img src={v.src} alt={v.alt} width={1280} height={720} loading="lazy" decoding="async" />
                    ) : (
                      <Night />
                    )}
                  </div>
                  <h3>{s.name}</h3>
                  <div className="room__text">
                    <p>{s.summary}</p>
                    <p className="room__kind">{s.kind}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <canvas ref={cv} className="walk__figures" aria-hidden="true" />
          <div ref={band} className="walk__band" aria-hidden="true" />
        </div>
      </div>
      <div className="container walk__end">
        <p className="walk__note">Pictures are design visualisations by Ar. Santhosh K S, Earth &amp; Ethos. The amphitheatre is a drawing.</p>
        <Booking />
      </div>
    </section>
  );
}

/** The open-air amphitheatre, painted: there is no visual of it yet. */
function Night() {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useFrame(box, ({ t }) => {
    if (!cv.current) return;
    const { c, w, h } = sheet(cv.current, 1.75);
    c.strokeStyle = INK;
    c.fillStyle = INK;
    for (let i = 0; i < 46; i++) {
      c.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.7 + i * 2.1));
      c.beginPath();
      c.arc(((i * 137.5) % 100) * 0.01 * w, ((i * 61.8) % 48) * 0.01 * h, 1 + (i % 3) * 0.7, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    c.beginPath(); // moon
    c.arc(w * 0.82, h * 0.18, h * 0.075, 0, 7);
    c.fill();
    c.fillStyle = "#1c2c33";
    c.beginPath();
    c.arc(w * 0.82 + h * 0.034, h * 0.18 - h * 0.018, h * 0.067, 0, 7);
    c.fill();
    drawTree(c, w * 0.09, h * 0.62, h * 0.46, t, 1, INK);
    // tiers, seen from the back row, with people on them
    const cx = w * 0.5;
    for (let r = 0; r < 4; r++) {
      const ry = h * (0.17 + r * 0.075);
      const rx = w * (0.25 + r * 0.095);
      const y0 = h * 0.58;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(cx, y0, rx, ry, 0, 0.16, Math.PI - 0.16);
      c.stroke();
      const m = 7 + r * 3;
      for (let i = 0; i < m; i++) {
        const a = 0.3 + ((Math.PI - 0.6) * (i + 0.5)) / m;
        const px = cx + Math.cos(a) * rx;
        const py = y0 + Math.sin(a) * ry + Math.sin(t * 1.3 + i * 1.7 + r) * 1.2;
        const s = h * (0.017 + r * 0.004);
        c.fillStyle = INK;
        c.beginPath();
        c.arc(px, py - s * 2.7, s, 0, 7);
        c.fill();
        c.beginPath();
        c.moveTo(px - s * 1.5, py);
        c.lineTo(px + s * 1.5, py);
        c.lineTo(px, py - s * 2.3);
        c.closePath();
        c.fill();
      }
    }
    drawFigure(c, "drummer", t * 0.6, { x: cx - h * 0.2, y: h * 0.64, size: h * 0.29, color: INK, gap: "#1c2c33" });
    drawFigure(c, "yaksha", t * 0.6, { x: cx + h * 0.02, y: h * 0.67, size: h * 0.34, color: INK, gap: "#1c2c33" });
    drawFigure(c, "piper", t * 0.6, { x: cx + h * 0.24, y: h * 0.64, size: h * 0.29, color: INK, gap: "#1c2c33", flip: true });
  });
  return (
    <div ref={box} className="night" role="img" aria-label="Drawing of an evening performance on the open-air stage, with people on curved steps">
      <canvas ref={cv} aria-hidden="true" />
    </div>
  );
}

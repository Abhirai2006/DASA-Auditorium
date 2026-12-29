"use client";

import { useRef } from "react";
import { clamp, useFrame } from "@/lib/useFrame";

const petal = (r1: number, r2: number, w: number) =>
  `M0 ${-r1} C ${w} ${-r1 - (r2 - r1) * 0.35}, ${w * 0.8} ${-r1 - (r2 - r1) * 0.75}, 0 ${-r2} C ${-w * 0.8} ${-r1 - (r2 - r1) * 0.75}, ${-w} ${-r1 - (r2 - r1) * 0.35}, 0 ${-r1}Z`;

/** A floor pattern in the spirit of the one on DASA's façade. It draws itself as it comes into view. */
export default function Rangoli({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useFrame(box, ({ t, vh, still }) => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const k = still ? 1 : clamp((vh * 0.95 - r.top) / (vh * 0.8));
    el.style.setProperty("--k", k.toFixed(4));
    el.style.setProperty("--turn", `${still ? 0 : t * 1.6}deg`);
  });
  const at = (n: number, off = 0) => Array.from({ length: n }, (_, i) => (360 / n) * i + off);
  return (
    <div ref={box} className={`rangoli ${className}`} aria-hidden="true">
      <svg viewBox="-200 -200 400 400">
        <g className="rangoli__turn">
          {at(12).map((a) => <circle key={a} r="5.4" cx="0" cy="-27" transform={`rotate(${a})`} className="rangoli__dot" style={{ "--o": 0.05 } as React.CSSProperties} />)}
          <circle r="11" className="rangoli__dot" style={{ "--o": 0 } as React.CSSProperties} />
        </g>
        <circle r="42" pathLength={1} className="rangoli__line" style={{ "--o": 0.1 } as React.CSSProperties} />
        <circle r="48" pathLength={1} className="rangoli__line" style={{ "--o": 0.14 } as React.CSSProperties} />
        {at(8, 22.5).map((a, i) => <path key={a} d={petal(50, 104, 27)} pathLength={1} transform={`rotate(${a})`} className="rangoli__line" style={{ "--o": 0.2 + i * 0.02 } as React.CSSProperties} />)}
        {at(8, 22.5).map((a) => <circle key={a} r="5" cy="-76" transform={`rotate(${a})`} className="rangoli__dot" style={{ "--o": 0.4 } as React.CSSProperties} />)}
        {at(8).map((a, i) => <path key={a} d={petal(62, 128, 20)} pathLength={1} transform={`rotate(${a})`} className="rangoli__line" style={{ "--o": 0.38 + i * 0.02 } as React.CSSProperties} />)}
        {at(16, 11.25).map((a) => <circle key={a} r="3.6" cy="-128" transform={`rotate(${a})`} className="rangoli__dot" style={{ "--o": 0.62 } as React.CSSProperties} />)}
        {at(4).map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            {[0, 1, 2].map((j) => [-1, 1].map((s) => (
              <path key={`${j}${s}`} d={petal(0, 30 - j * 5, 9 - j * 1.4)} transform={`translate(0 ${-134 - j * 15}) rotate(${s * 44})`} className="rangoli__fill" style={{ "--o": 0.66 + j * 0.06 } as React.CSSProperties} />
            )))}
            <path d={petal(166, 198, 9)} className="rangoli__fill" style={{ "--o": 0.88 } as React.CSSProperties} />
          </g>
        ))}
        {at(4, 45).map((a) => <path key={a} d={petal(118, 152, 10)} transform={`rotate(${a})`} className="rangoli__fill" style={{ "--o": 0.7 } as React.CSSProperties} />)}
      </svg>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { drawFigure, drawSun, type Kind } from "@/lib/folk";
import { play, warm } from "@/lib/sound";
import { visit } from "@/lib/route";
import { clamp, from, lerp, outExpo, seg, sheet, useFrame, wash } from "@/lib/useFrame";

/**
 * The opening. DASA's painted brick wall: the figures dance, then walk into a
 * ring around the sun as you scroll. The sun opens into the auditorium, where
 * DASA's artwork is glowing on the screen.
 */
const TITLE = ["Dr. Annajirao Sirur", "Auditorium"];
const WIDE: Kind[] = ["child", "kolata", "dancer", "drummer", "piper", "yaksha", "dancer", "sitar", "actor", "kolata", "drummer", "walker"];
const NARROW: Kind[] = ["kolata", "piper", "dancer", "drummer", "yaksha", "dancer", "sitar", "kolata", "walker"];
const TAU = Math.PI * 2;
const PAINT = "#f7ecdd";
// Puts a 1200 x 520 canvas onto the screen above the stage in the 1280 x 721 visual.
const SCREEN = "matrix3d(0.051197, -0.0767015, 0, -0.0001933705, -0.001436285, 0.236468, 0, -1.94962e-06, 0, 0, 1, 0, 736.7, 307.3, 0, 1)";

type Actor = { t: number; y: number; v: number; near: number; sx: number; sy: number };

/** The artwork on the auditorium screen: the moon breathes, gold dust rises, light runs along the ribbons. */
function show(c: CanvasRenderingContext2D, img: HTMLImageElement | null, t: number) {
  const W = 1200;
  const H = 520;
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "#26142f";
  c.fillRect(0, 0, W, H);
  if (!img) return;
  const k = 1.045 + Math.sin(t * 0.22) * 0.02;
  c.drawImage(img, (W - W * k) / 2 + Math.sin(t * 0.17) * 9, (H - H * k) / 2, W * k, H * k);
  c.globalCompositeOperation = "lighter";
  const glow = c.createRadialGradient(602, 206, 20, 602, 206, 300);
  const b = 0.17 + 0.09 * Math.sin(t * 0.9);
  glow.addColorStop(0, `rgba(255, 196, 110, ${b})`);
  glow.addColorStop(0.5, `rgba(214, 120, 90, ${b * 0.42})`);
  glow.addColorStop(1, "rgba(120, 50, 120, 0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);
  const x = ((t * 0.11) % 1.7) * W - W * 0.35;
  const sweep = c.createLinearGradient(x - 190, 0, x + 190, 90);
  sweep.addColorStop(0, "rgba(255, 200, 120, 0)");
  sweep.addColorStop(0.5, "rgba(255, 210, 140, 0.15)");
  sweep.addColorStop(1, "rgba(255, 200, 120, 0)");
  c.fillStyle = sweep;
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#ffd694";
  for (let i = 0; i < 42; i++) {
    const life = (t * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1;
    c.globalAlpha = Math.sin(life * Math.PI) * (0.3 + 0.4 * Math.abs(Math.sin(t * 1.6 + i)));
    c.beginPath();
    c.arc(((i * 97.3) % W) + Math.sin(t * 0.5 + i) * 22, H - life * H * 1.05, 1.5 + (i % 3) * 1.1, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
}

export default function Wall() {
  const sec = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const hall = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const dusk = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const wait = useRef<HTMLCanvasElement>(null);
  const cast = useRef<Actor[]>([]);
  const mouse = useRef({ x: -999, y: -999 });
  const [ready, setReady] = useState(false);

  // Hold the opening until the type and the wall are in, but never for long.
  useEffect(() => {
    let live = true;
    const pic = new Image();
    pic.src = "/building/screen.webp";
    pic.onload = () => (art.current = pic);
    if (visit.moved) {
      // arriving from another page: the curtain has already set the scene
      const q = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(q);
    }
    const go = () => live && setReady(true);
    const img = new Image();
    img.src = "/wall/brick.webp";
    const least = new Promise((r) => setTimeout(r, 900));
    void Promise.all([document.fonts.ready, img.decode().catch(() => {}), least]).then(go);
    const cap = window.setTimeout(go, 2200);
    return () => {
      live = false;
      window.clearTimeout(cap);
    };
  }, []);

  const began = useRef(-1);
  const turnBy = useRef(0);
  const look = useRef({ x: 0, y: 0 });
  const lamp = useRef<HTMLDivElement>(null);
  const leaves = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLImageElement | null>(null);
  const petals = useRef<{ x: number; y: number; vx: number; vy: number; a: number; s: number; life: number }[]>([]);

  useFrame(
    sec,
    ({ t, dt, p: raw, vw, vh, still }) => {
      if (!cv.current) return;
      // the last screen of scrolling holds the hall while the art forms open over it
      const p = still ? raw : clamp(raw * (vw >= 800 ? 460 / 360 : 420 / 320));
      // the wall's layers shift a little with the pointer, each by its own amount
      const eye = look.current;
      const inside = mouse.current.x > -900;
      eye.x = lerp(eye.x, inside ? mouse.current.x / vw - 0.5 : 0, 0.06);
      eye.y = lerp(eye.y, inside ? mouse.current.y / vh - 0.5 : 0, 0.06);
      if (lamp.current && !still) lamp.current.style.transform = `translate3d(${(eye.x + 0.5) * vw}px,${(eye.y + 0.5) * vh}px,0)`;
      if (leaves.current && !still) leaves.current.style.translate = `${eye.x * 44}px ${eye.y * 26}px`;
      if (title.current && !still) title.current.style.translate = `${eye.x * -10}px ${eye.y * -7}px`;
      if (ready && began.current < 0) began.current = t;
      if (wait.current && (began.current < 0 || t - began.current < 0.8)) {
        const o = sheet(wait.current);
        (["drummer", "dancer", "child"] as Kind[]).forEach((k, i) =>
          drawFigure(o.c, k, t, { x: o.w * 0.5 + (1 - i) * 92 + (t - 0.8) * 70, y: o.h - 6, size: k === "child" ? 84 : 118, color: PAINT, gap: "#2b1409", walk: 1, phase: t * 8 + i })
        );
      }
      const age = still ? 9 : began.current < 0 ? 0 : t - began.current;
      const covered = !still && p > 0.8; // the hall fills the screen: leave the wall alone
      if (back.current) {
        back.current.style.visibility = covered ? "hidden" : "visible";
        back.current.classList.toggle("is-quiet", p > 0.05);
      }
      const { c, w, h } = sheet(cv.current, 1.5);
      const wide = vw >= 800;
      const kinds = wide ? WIDE : NARROW;
      const n = kinds.length;

      // ---- title: letters fly in on arrival, and out with the scroll
      const ls = title.current?.querySelectorAll<HTMLElement>("[data-l]");
      ls?.forEach((el, i) => {
        const [dx, dy, r] = from(i, ls.length);
        const a = 1 - outExpo(clamp((age - 0.1 - i * 0.03) / 1.1));
        const z = seg(p, 0.03 + (i % 5) * 0.008, 0.2 + (i % 7) * 0.008);
        const [ox, oy, or] = from(i + 2, ls.length);
        el.style.transform = `translate3d(${(dx * a * 0.6 + ox * z) * vw}px,${(dy * a * 0.7 + (oy || 0.5) * z * 1.15) * vh}px,0) rotate(${r * a * 2 + or * z * 2}deg)`;
        el.style.opacity = z > 0.96 ? "0" : "1";
      });
      if (side.current) {
        const o = clamp((age - 0.9) * 2) * (1 - seg(p, 0.02, 0.1));
        side.current.style.opacity = String(o);
        side.current.style.visibility = o < 0.05 ? "hidden" : "visible";
      }
      if (band.current) band.current.style.transform = `translateY(${seg(p, 0.08, 0.22) * 130}%)`;
      if (dusk.current) dusk.current.style.opacity = String(seg(p, 0.1, 0.4) * 0.62);

      // ---- where everything stands
      const ground = h - (wide ? 58 : 44);
      const S = wide ? clamp(h * 0.27, 130, 260) : clamp(h * 0.19, 110, 170);
      const cx = w / 2;
      const cy = h * (wide ? 0.545 : 0.5);
      const e = Math.pow(clamp((p - 0.45) / 0.27), 2.2);
      const r0 = wide ? h * 0.215 : w * 0.21;
      const R = r0 + e * Math.hypot(w, h) * 0.72;
      const rs = Math.min(S, ((TAU * r0) / n) * (wide ? 1.62 : 1.9)) * (1 + e * 2.4);
      if (p < 0.1) turnBy.current = 0;
      else turnBy.current += dt * 0.3 * seg(p, 0.2, 0.36);
      const spin = turnBy.current + seg(p, 0.24, 0.7) * 1.5;

      // ---- the sun, which becomes the doorway
      const g = seg(p, 0.08, 0.32);
      const open = seg(p, 0.34, 0.46);
      const sunR = lerp(wide ? h * 0.085 : w * 0.09, r0 * 0.98, g) * outExpo(clamp((age - 0.5) / 1.2));
      const sunX = lerp(wide ? w * 0.875 : w * 0.82, cx, g);
      const sunY = lerp(wide ? h * 0.47 : h * 0.5, cy, g);
      if (open < 1 && sunR > 1) {
        c.globalAlpha = 1 - open;
        drawSun(c, sunX, sunY, sunR, t, PAINT);
        c.globalAlpha = 1;
      }

      // ---- the figures
      const span = wide ? w * 0.93 : w * 1.62;
      const x0 = (w - span) / 2;
      if (!covered) kinds.forEach((k, i) => {
        const a = (cast.current[i] ??= { t: i * 0.41, y: 0, v: 0, near: 0, sx: 0, sy: 0 });
        const f = (i + 0.5) / n;
        const wx = x0 + span * f;
        const gi = seg(p, 0.08 + (i / n) * 0.09, 0.24 + (i / n) * 0.09);
        // match each figure to the ring place nearest its side of the wall
        const th = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * TAU + spin;
        const tx = cx + Math.cos(th) * R;
        const ty = cy + Math.sin(th) * R;
        let turn = (th + Math.PI / 2) % TAU;
        if (turn > Math.PI) turn -= TAU;
        const x = lerp(wx, tx, gi);
        const y = lerp(ground, ty, gi) - Math.sin(gi * Math.PI) * h * 0.09;
        const s = lerp(S * (k === "child" ? 0.72 : 1), rs, gi);
        a.sx = x + Math.sin(turn * gi) * s * 0.5;
        a.sy = y - Math.cos(turn * gi) * s * 0.5;
        const d = Math.hypot(a.sx - mouse.current.x, a.sy - mouse.current.y);
        a.near = lerp(a.near, clamp(1 - d / (s * 1.4)), 0.12);
        a.t += dt * (0.5 + a.near * 0.85 + gi * 0.35);
        a.v -= 430 * dt;
        a.y = Math.max(0, a.y + a.v * dt);
        if (a.y === 0) a.v = 0;
        // painted on from the feet up
        const paint = outExpo(clamp((age - 0.35 - i * 0.09) / 1.1));
        if (paint <= 0) return;
        c.save();
        if (paint < 1) {
          c.beginPath();
          c.rect(x - s, y - s * 1.3 * paint, s * 2, s * 1.3 * paint + 8);
          c.clip();
        }
        const moving = Math.sin(gi * Math.PI);
        drawFigure(c, k, still ? 0.4 + i * 0.3 : a.t, {
          x, y, size: s, rot: turn * gi, color: PAINT, hop: a.y,
          look: a.near > 0.02 ? clamp((mouse.current.x - a.sx) / (s * 0.8), -1, 1) * a.near : 0,
          flip: wide ? i === 3 || i === 8 : i === 3,
          walk: moving, phase: p * 90 + i, join: seg(gi, 0.75, 1),
        });
        c.restore();
      });

      // ---- petals from a tapped figure
      petals.current = petals.current.filter((q) => q.life > 0);
      for (const q of petals.current) {
        q.life -= dt / 1.3;
        q.vy += 520 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.a += q.vx * dt * 0.02;
        c.save();
        c.globalAlpha = clamp(q.life * 2);
        c.fillStyle = PAINT;
        c.translate(q.x, q.y);
        c.rotate(q.a);
        c.beginPath();
        c.ellipse(0, 0, q.s, q.s * 0.42, 0, 0, TAU);
        c.fill();
        c.restore();
      }

      // ---- the doorway and the hall behind it
      if (hall.current && box.current) {
        const hole = still ? 9999 : open <= 0 ? 0 : open * R * 0.97;
        hall.current.style.visibility = hole > 0 ? "visible" : "hidden";
        hall.current.style.clipPath = hole > Math.hypot(w, h) * 0.56 ? "none" : wash(hole, cx, cy, t, 1.3);
        const k = Math.max(w / 1280, h / 721);
        const push = lerp(1.32, 1, seg(p, 0.36, 0.86));
        const fx = wide ? 640 : 888; // keep the screen in view on phones
        const X = clamp(w / 2 - fx * k * push, w - 1280 * k * push, 0);
        box.current.style.transform = `translate3d(${X}px,${(h - 721 * k * push) / 2}px,0) scale(${k * push})`;
        if (words.current) {
          const on = still || p > 0.74;
          words.current.classList.toggle("is-in", on);
        }
        if (screen.current && hole > 0) {
          show(screen.current.getContext("2d")!, art.current, t);
        }
      }
    },
    0
  );

  const hit = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("a,button")) return;
    const r = cv.current?.getBoundingClientRect();
    if (!r) return;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const kinds = r.width >= 800 ? WIDE : NARROW;
    let best = -1;
    let bd = r.height * 0.13;
    cast.current.slice(0, kinds.length).forEach((a, i) => {
      const d = Math.hypot(a.sx - x, a.sy - y);
      if (d < bd) [best, bd] = [i, d];
    });
    if (best < 0) return;
    const hitOne = cast.current[best];
    hitOne.v = 135;
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const v = 160 + Math.random() * 230;
      petals.current.push({ x: hitOne.sx, y: hitOne.sy - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, s: 5 + Math.random() * 6, life: 1 });
    }
    play(kinds[best]);
  };

  let li = 0;
  return (
    <section
      ref={sec}
      className={`wall ${ready ? "is-ready" : ""}`}
      id="top"
      aria-labelledby="wall-title"
      onPointerEnter={() => warm(WIDE)}
      onPointerMove={(e) => {
        const r = cv.current?.getBoundingClientRect();
        if (!r) return;
        mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top };
        const { x, y } = mouse.current;
        const near = cast.current.some((a) => Math.hypot(a.sx - x, a.sy - y) < r.height * 0.1);
        if (near) e.currentTarget.dataset.cue = "Tap";
        else delete e.currentTarget.dataset.cue;
      }}
      onPointerLeave={() => (mouse.current = { x: -999, y: -999 })}
      onPointerDown={hit}
    >
      <div className="wall__pin brick">
        <div ref={back} className="wall__back">
          <div className="wall__sun" aria-hidden="true" />
          <div ref={lamp} className="wall__lamp" aria-hidden="true" />
          <div ref={leaves} className="wall__leaves" aria-hidden="true" />
          <div ref={dusk} className="wall__dusk" aria-hidden="true" />
          <div className="wall__paint painted">
            <h1 id="wall-title" ref={title} className="wall__title">
              <span className="sr-only">{TITLE.join(" ")}</span>
              <span aria-hidden="true">
                {TITLE.map((row) => (
                  <span className="wall__row" key={row}>
                    {row.split(" ").map((w, wi) => (
                      <span className="wall__word" key={wi}>
                        {[...w].map((ch) => (
                          <span data-l key={li++}>
                            {ch}
                          </span>
                        ))}
                      </span>
                    ))}
                  </span>
                ))}
              </span>
            </h1>
            <canvas ref={cv} className="wall__canvas" aria-hidden="true" />
            <div ref={band} className="wall__band" aria-hidden="true" />
          </div>
        </div>

        <div ref={side} className="wall__side">
          <p>A home for music, dance, theatre and learning in Dharwad</p>
          <a className="btn btn--paint" href="#whats-on">
            See what&apos;s on <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>

        <div ref={hall} className="hall">
          <div ref={box} className="hall__box">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
            <img src="/building/hall.webp" alt="" width={1280} height={721} />
            <canvas ref={screen} width={1200} height={520} style={{ transform: SCREEN }} aria-hidden="true" />
          </div>
          <div className="hall__shade" aria-hidden="true" />
          <div ref={words} className="hall__words">
            <h2>
              <span>More than</span> <span>a venue</span>
            </h2>
            <p>The auditorium is the space. The institution is the impact.</p>
            <small>Design visualisation: Ar. Santhosh K S, Earth &amp; Ethos</small>
          </div>
        </div>
      </div>
      <div className="wall__wait" aria-hidden="true">
        <canvas ref={wait} />
      </div>
    </section>
  );
}

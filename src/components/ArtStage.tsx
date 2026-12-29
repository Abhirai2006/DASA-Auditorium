"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { drawFigure, type Kind } from "@/lib/folk";
import { play, warm } from "@/lib/sound";
import { useHeroSlides } from "@/lib/content";
import { photos, type PhotoKey } from "@/lib/photos";
import { clamp, from, lerp, outExpo, seg, sheet, useFrame, wash } from "@/lib/useFrame";

// One screen for each art form: its colour, its painted figure, its photograph.
const ARTS: { id: string; word: string; kind: Kind; photo: PhotoKey; bg: string; ink: string; say: string }[] = [
  { id: "dance", word: "Dance", kind: "dancer", photo: "danceDuet", bg: "#8d2a22", ink: "#f7ecdd", say: "Classical, folk and contemporary" },
  { id: "music", word: "Music", kind: "sitar", photo: "musicSitar", bg: "#424a38", ink: "#f7ecdd", say: "In a city known for its music" },
  { id: "storytelling", word: "Yakshagana", kind: "yaksha", photo: "yakshaganaPortrait", bg: "#dd9f36", ink: "#2b1409", say: "And other storytelling traditions" },
  { id: "theatre", word: "Theatre", kind: "actor", photo: "theatreEnsemble", bg: "#1d3a42", ink: "#f7ecdd", say: "Local and visiting companies" },
  { id: "visual-arts", word: "Craft", kind: "potter", photo: "craftsPottery", bg: "#a4553a", ink: "#f7ecdd", say: "Room for artists and artisans to be seen" },
  { id: "showcases", word: "Schools", kind: "child", photo: "schoolDance", bg: "#2c1a12", ink: "#f7ecdd", say: "A real stage for students" },
];
const N = ARTS.length;

export default function ArtStage() {
  const sec = useRef<HTMLElement>(null);
  const pin = useRef<HTMLUListElement>(null);
  const look = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const hop = useRef({ y: 0, v: 0 });
  // Photos DASA uploads under Admin > Art form photos replace the stock ones, matched by name.
  const uploads = useHeroSlides().filter((s) => !s.credit?.endsWith("/ Unsplash"));

  useFrame(
    sec,
    ({ t, dt, p: raw, vw, vh, still }) => {
      const root = sec.current;
      if (!root) return;
      const wide = vw >= 800;
      // the first form paints itself over the hall; at the end the next section slides over the last one
      const run = wide ? 780 / 880 : 620 / 720;
      const p = still ? raw : clamp(raw / run);
      const leave = still ? 0 : clamp((raw - run) / (1 - run));
      root.style.background = !still && p < 0.12 ? "transparent" : "";
      if (pin.current) pin.current.style.transform = leave ? `scale(${1 - leave * 0.07}) translate3d(0,${-leave * 5}svh,0)` : "";
      const eye = look.current;
      eye.x = lerp(eye.x, eye.tx, 0.07);
      eye.y = lerp(eye.y, eye.ty, 0.07);
      hop.current.v -= 430 * dt;
      hop.current.y = Math.max(0, hop.current.y + hop.current.v * dt);
      if (hop.current.y === 0) hop.current.v = 0;
      root.querySelectorAll<HTMLElement>(".art").forEach((el, i) => {
        const q = still ? 0.6 : p * (N - 0.35) - i; // 0 when this one starts to open
        const on = still || (q > 0.001 && q < 1.5);
        el.style.visibility = on ? "visible" : "hidden";
        if (!on) return;
        const link = el.querySelector("a");
        if (link) link.tabIndex = still || (q > 0.3 && q < 1.05) ? 0 : -1;

        // the colour bursts open from where the figure stands
        const open = still ? 1 : seg(q, 0, 0.34);
        const ox = wide ? vw * 0.66 : vw * 0.5;
        const oy = vh * (wide ? 0.52 : 0.4);
        el.style.clipPath = open >= 1 ? "none" : wash(open * Math.hypot(vw, vh) * 1.04, ox, oy, 0, i * 2.1, 0.09);

        const inn = outExpo(clamp((q - 0.04) / 0.36));
        const out = Math.pow(clamp((q - 0.95) / 0.5), 2);
        const pic = el.querySelector<HTMLElement>(".art__pic");
        if (pic) pic.style.transform = `translate3d(${eye.x * -22}px,calc(${(1 - inn) * 40 - out * 18}vh + ${eye.y * -16}px),0) scale(${lerp(0.3, 1, inn)}) rotate(${(1 - inn) * -14}deg)`;
        const img = el.querySelector<HTMLElement>(".art__pic img");
        if (pic) {
          const d = pic.offsetWidth;
          pic.style.clipPath = wash(d * 0.475, d / 2, d / 2, still ? 0 : t, i * 3.7, 0.045);
        }
        if (img) img.style.transform = `translate3d(${eye.x * 26}px,${eye.y * 18}px,0) scale(${1.26 - clamp(q) * 0.14})`;

        const ls = el.querySelectorAll<HTMLElement>("[data-l]");
        ls.forEach((l, k) => {
          const [dx, dy, r] = from(k + i, ls.length);
          const a = 1 - outExpo(clamp((q - 0.06 - k * 0.012) / 0.3));
          const z = Math.pow(clamp((q - 0.98 - k * 0.012) / 0.45), 2);
          l.style.transform = `translate3d(${(dx * a * 0.9 - dx * z * 0.4) * vw}px,${(dy * a - (0.35 + (k % 3) * 0.12) * z) * vh}px,0) rotate(${r * a * 3}deg)`;
        });
        const say = el.querySelector<HTMLElement>(".art__say");
        if (say) say.style.opacity = String(seg(q, 0.24, 0.36) * (1 - seg(q, 1, 1.15)));

        const cv = el.querySelector("canvas");
        if (!cv) return;
        const { c, w, h } = sheet(cv, 1.75);
        const s = h * 0.74;
        const seatd = ARTS[i].kind === "potter" || ARTS[i].kind === "sitar";
        const enter = outExpo(clamp((q - 0.1) / 0.36));
        drawFigure(c, ARTS[i].kind, still ? 0.5 : t * 0.62, {
          look: clamp(eye.x * 2.4 + 0.2, -1, 1), x: lerp(-s * 0.4, w * (wide ? 0.41 : 0.5), enter) + eye.x * 16, y: h * 0.97, size: seatd ? s * 1.18 : s, color: ARTS[i].ink, gap: ARTS[i].bg,
          hop: hop.current.y, walk: enter < 0.985 ? 1 - enter * enter : 0, phase: q * 30,
        });
      });
    },
    0
  );

  return (
    <section
      ref={sec}
      className="arts"
      aria-labelledby="arts-title"
      id="art-forms"
      onPointerEnter={() => warm(ARTS.map((a) => a.kind))}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        look.current.tx = e.clientX / window.innerWidth - 0.5;
        look.current.ty = e.clientY / window.innerHeight - 0.5;
      }}
    >
      <h2 id="arts-title" className="sr-only">
        Art forms at DASA
      </h2>
      <ul ref={pin} className="arts__pin">
        {ARTS.map((a) => {
          const mine = uploads.find((s) => s.label?.trim().toLowerCase() === a.word.toLowerCase());
          const ph = mine ? { src: mine.src, alt: `${a.word} at DASA`, w: 1200, h: 1200 } : photos[a.photo];
          return (
            <li key={a.id} data-cue="Tap" className="art" style={{ background: a.bg, color: a.ink }}
              onPointerDown={(e) => {
                if ((e.target as Element).closest("a")) return;
                hop.current.v = 135;
                play(a.kind);
              }}
            >
              <div className="art__pic">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
                <img src={ph.src} alt={ph.alt} width={ph.w} height={ph.h} loading="lazy" decoding="async" />
              </div>
              <canvas aria-hidden="true" />
              <h3 className="art__word" style={{ "--n": a.word.length } as React.CSSProperties}>
                <span className="sr-only">{a.word}</span>
                <span aria-hidden="true">
                  {[...a.word].map((ch, k) => (
                    <span data-l key={k}>
                      {ch}
                    </span>
                  ))}
                </span>
              </h3>
              <div className="art__say">
                <p>{a.say}</p>
                {mine?.credit && <small>Photo: {mine.credit}</small>}
                <Link href={`/whats-on/?category=${a.id}`}>
                  <span className="sr-only">{a.word}: </span>See events <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Volume2, VolumeX } from "lucide-react";
import Hero from "../Hero";
import { scrollToId, scrollToY } from "../SmoothScroll";
import { useClientValue } from "@/lib/useClientValue";
import { captionOpacity, captions, chapters, journey, range } from "./store";
import { detectQuality, hasWebGL, type Quality } from "./quality";
import { AMBIENCE, JourneySound } from "./sound";

const JourneyCanvas = dynamic(() => import("./JourneyCanvas"), { ssr: false });

// Cached so the browser-only checks run once.
// `?quality=full` or `?quality=lite` forces a tier (for testing) and turns off auto-downgrade.
let support: { webgl: boolean; quality: Quality; forced: boolean } | null = null;
const getSupport = () => {
  if (!support) {
    const q = new URLSearchParams(window.location.search).get("quality");
    const forced = q === "full" || q === "lite";
    support = { webgl: hasWebGL(), quality: forced ? (q as Quality) : detectQuality(), forced };
  }
  return support;
};

export default function Journey() {
  const env = useClientValue(getSupport, null);
  const reduceMotion = Boolean(useReducedMotion());
  const [downgraded, setDowngraded] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [soundOn, setSoundOn] = useState(false);

  const section = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const finale = useRef<HTMLDivElement>(null);
  const captionEls = useRef<(HTMLDivElement | null)[]>([]);
  const railFill = useRef<HTMLSpanElement>(null);
  const railItems = useRef<(HTMLButtonElement | null)[]>([]);
  const cue = useRef<HTMLDivElement>(null);
  const sound = useRef<JourneySound | null>(null);

  const quality: Quality = downgraded ? "lite" : env?.quality ?? "full";
  const fallback = env !== null && !env.webgl;

  // Pause rendering when the journey is off screen.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, [fallback]);

  // Scroll → progress, plus every-frame updates of the HTML overlay.
  useEffect(() => {
    if (fallback) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const el = section.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        journey.target = Math.min(1, Math.max(0, -rect.top / Math.max(1, total)));
      }
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      journey.progress += (journey.target - journey.progress) * (1 - Math.exp(-dt * 7));
      const p = journey.progress;

      if (intro.current) {
        const o = 1 - range(p, 0.02, 0.08);
        intro.current.style.opacity = String(o);
        intro.current.style.transform = `translate3d(0, ${-40 * (1 - o)}px, 0)`;
        intro.current.style.visibility = o < 0.01 ? "hidden" : "visible";
      }
      if (cue.current) cue.current.style.opacity = String(1 - range(p, 0, 0.04));
      captions.forEach((c, i) => {
        const el2 = captionEls.current[i];
        if (!el2) return;
        const o = captionOpacity(p, c.from, c.to);
        el2.style.opacity = String(o);
        el2.style.transform = `translate3d(0, ${(1 - o) * 24}px, 0)`;
        el2.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      if (finale.current) {
        const o = range(p, 0.86, 0.93);
        finale.current.style.opacity = String(o);
        finale.current.style.transform = `translate3d(0, ${(1 - o) * 30}px, 0)`;
        finale.current.style.visibility = o < 0.01 ? "hidden" : "visible";
        finale.current.style.pointerEvents = o > 0.5 ? "auto" : "none";
      }
      if (railFill.current) railFill.current.style.transform = `scaleY(${p})`;
      chapters.forEach((c, i) => {
        const next = chapters[i + 1]?.at ?? 1.01;
        railItems.current[i]?.setAttribute("aria-current", p >= c.at - 0.01 && p < next - 0.01 ? "step" : "false");
      });
      sound.current?.update(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      journey.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      journey.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [fallback]);

  useEffect(() => () => void sound.current?.stop(), []);

  const toggleSound = async () => {
    sound.current ??= new JourneySound();
    if (soundOn) {
      await sound.current.stop();
      setSoundOn(false);
    } else {
      await sound.current.start();
      setSoundOn(true);
    }
  };

  const goTo = useCallback((at: number) => {
    const el = section.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    scrollToY(el.offsetTop + at * total + 2);
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onSlow = useCallback(() => {
    if (!support?.forced) setDowngraded(true);
  }, []);

  if (fallback) return <Hero />;

  const height = quality === "lite" ? 560 : 680;

  return (
    <section
      id="top"
      ref={section}
      className={`journey ${ready ? "journey--ready" : ""}`}
      style={{ height: `${height}svh` }}
      aria-label="A walk into DASA"
    >
      <div className="journey__sticky">
        {env && (
          <JourneyCanvas
            quality={quality}
            active={active}
            reduceMotion={reduceMotion}
            onReady={onReady}
            onSlow={onSlow}
          />
        )}
        <div className="journey__veil" aria-hidden="true">
          <span>DASA</span>
          <i />
        </div>
        <div className="journey__shade" aria-hidden="true" />

        <div className="journey__intro container" ref={intro}>
          <h1 className="journey__title">
            <span className="journey__kicker">Dharwad, Karnataka</span>
            <span className="journey__name">Dr. Annajirao Sirur Auditorium</span>
          </h1>
          <p className="journey__sub">A cultural institution for music, dance, theatre, learning and community.</p>
        </div>

        {captions.map((c, i) => (
          <div
            key={c.title}
            ref={(el) => {
              captionEls.current[i] = el;
            }}
            className={`journey__caption journey__caption--${c.align ?? "left"}`}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {c.eyebrow && <span className="journey__kicker">{c.eyebrow}</span>}
            <h2>{c.title}</h2>
            {c.body && <p>{c.body}</p>}
          </div>
        ))}

        <div className="journey__finale" ref={finale} style={{ opacity: 0, visibility: "hidden" }}>
          <span className="journey__kicker">Open to everyone</span>
          <h2 className="journey__finale-title">Welcome to DASA.</h2>
          <div className="journey__finale-actions">
            <a className="btn" href="#whats-on">
              What&apos;s on <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="btn btn--ghost" href="#enquire">
              Hire the venue
            </a>
          </div>
        </div>

        <nav className="journey__rail" aria-label="Journey chapters">
          <span className="journey__rail-track" aria-hidden="true">
            <span ref={railFill} className="journey__rail-fill" />
          </span>
          <ol>
            {chapters.map((c, i) => (
              <li key={c.id}>
                <button
                  ref={(el) => {
                    railItems.current[i] = el;
                  }}
                  onClick={() => goTo(c.at)}
                >
                  <span className="journey__rail-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="journey__rail-label">{c.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="journey__controls">
          {AMBIENCE && (
            <button className="journey__sound" onClick={toggleSound} aria-pressed={soundOn}>
              {soundOn ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
              <span>Sound {soundOn ? "on" : "off"}</span>
              <span className={`journey__bars ${soundOn ? "is-on" : ""}`} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </button>
          )}
          <button className="journey__skip" onClick={() => scrollToId("about")}>
            Skip the tour
          </button>
        </div>

        <div className="journey__cue" ref={cue} aria-hidden="true">
          <ArrowDown size={16} />
          Scroll
        </div>
      </div>
    </section>
  );
}

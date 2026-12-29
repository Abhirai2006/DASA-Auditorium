"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useHeroSlides } from "@/lib/content";
import { site } from "@/lib/site";

const DURATION = 6500; // ms per slide

/** Full-screen photo slideshow with a pause button and one marker per slide. */
export default function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const heroSlides = useHeroSlides();
  const count = heroSlides.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  // Visitors who ask for less motion get a still photo; they can still change slides.
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce || count < 2) return;
    const t = window.setInterval(() => {
      if (!document.hidden) go(index + 1);
    }, DURATION);
    return () => window.clearInterval(t);
  }, [index, paused, reduce, count, go]);

  // Credit photos DASA uploads; the stock photos don't need one here.
  const credit = heroSlides[index]?.credit;
  const uploadedCredit = credit && !credit.endsWith("/ Unsplash") ? credit : null;

  return (
    <section className="hero" id="top" aria-label="Introduction">
      <div className="hero__slides" aria-hidden="true">
        {heroSlides.map((s, i) => {
          return (
            // eslint-disable-next-line @next/next/no-img-element -- static export; images are pre-sized WebP
            <img
              key={s.src}
              className={`hero__img ${i === index ? "is-active" : ""}`}
              src={s.src}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "low"}
              decoding="async"
            />
          );
        })}
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div className="container hero__content">
        <h1 className="hero__title">{site.name}</h1>
        <p className="hero__sub">A home for music, dance, theatre and learning in Dharwad.</p>
        <div className="hero__actions">
          <a className="btn" href="#whats-on">
            See what&apos;s on <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="container hero__nav">
        <button className="hero__pause" onClick={() => setPaused((v) => !v)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>
          <span className={paused ? "" : "is-on"} aria-hidden="true"><Pause size={16} /></span>
          <span className={paused ? "is-on" : ""} aria-hidden="true"><Play size={16} /></span>
        </button>
        <ol className="hero__tabs" aria-label="Slides">
          {heroSlides.map((s, i) => (
            <li key={s.src}>
              <button
                className={`hero__tab ${i === index ? "is-active" : ""}`}
                aria-label={s.label ? `Show ${s.label}` : `Show slide ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
              />
            </li>
          ))}
        </ol>
        {uploadedCredit && <p className="hero__credit">Photo: {uploadedCredit}</p>}
      </div>
    </section>
  );
}

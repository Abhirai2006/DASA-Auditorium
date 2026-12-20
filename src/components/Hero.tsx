"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { heroSlides, photos } from "@/lib/photos";
import { site } from "@/lib/site";

const DURATION = 6500; // ms per slide

/**
 * Full-screen photo slideshow. Slides crossfade with a slow zoom; the art-form
 * labels below double as progress bars and let visitors jump between slides.
 * Pauses while the tab is hidden or the visitor is using the controls.
 */
export default function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = heroSlides.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(index + 1), DURATION);
    return () => window.clearTimeout(t);
  }, [index, paused, go]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <section className="hero" id="top" aria-label="Introduction">
      <div className="hero__slides" aria-hidden="true">
        {heroSlides.map((s, i) => {
          const ph = photos[s.photo];
          return (
            // eslint-disable-next-line @next/next/no-img-element -- static export; images are pre-sized WebP
            <img
              key={s.photo}
              className={`hero__img ${i === index ? "is-active" : ""}`}
              src={ph.src}
              alt=""
              width={ph.w}
              height={ph.h}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "low"}
              decoding="async"
            />
          );
        })}
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div className="container hero__content">
        <p className="hero__kicker">Dharwad, Karnataka</p>
        <h1 className="hero__title">{site.name}</h1>
        <p className="hero__sub">
          A home for music, dance, theatre, learning and community, with an indoor auditorium and an open-air
          amphitheatre.
        </p>
        <div className="hero__actions">
          <a className="btn" href="#whats-on">
            What&apos;s on <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a className="btn btn--ghost" href="#enquire">
            Hire the venue
          </a>
        </div>
      </div>

      <div
        className="container hero__nav"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <ol className="hero__tabs" aria-label="Slides">
          {heroSlides.map((s, i) => (
            <li key={s.photo}>
              <button
                className={`hero__tab ${i === index ? "is-active" : ""} ${paused && i === index ? "is-paused" : ""}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                style={{ "--dur": `${DURATION}ms` } as React.CSSProperties}
              >
                <span className="hero__bar" aria-hidden="true">
                  <i key={i === index ? `on-${index}` : "off"} />
                </span>
                {s.label}
              </button>
            </li>
          ))}
        </ol>
        <p className="hero__credit">
          Photo: {photos[heroSlides[index].photo].credit} / Unsplash. Representative image.
        </p>
      </div>
    </section>
  );
}

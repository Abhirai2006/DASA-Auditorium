"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { categoryName } from "./EventCard";
import { formatDateRange, formatTimeRange, isPast, sortByDate, todayYmd } from "@/lib/events";
import { photoFor } from "@/lib/photos";
import { useClientValue } from "@/lib/useClientValue";
import { useEvents } from "@/lib/content";

const DURATION = 7000;

/** NCPA-style banner carousel of the next few events, straight after the hero. */
export default function FeaturedCarousel() {
  const today = useClientValue<string | null>(todayYmd, null);
  const events = useEvents();
  const list = useMemo(() => {
    const sorted = sortByDate(events);
    return (today ? sorted.filter((e) => !isPast(e, today)) : sorted).slice(0, 5);
  }, [today, events]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = list.length;
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    const t = window.setTimeout(() => go(index + 1), DURATION);
    return () => window.clearTimeout(t);
  }, [index, paused, count, go]);

  if (count === 0) return null;
  const current = list[Math.min(index, count - 1)];

  return (
    <section className="featured-band" aria-label="Coming up at DASA">
      <div
        className="container"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="featured-band__head">
          <h2 className="featured-band__title">Coming up</h2>
          <div className="featured-band__nav">
            <span className="featured-band__count" aria-live="polite">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <button className="icon-btn" onClick={() => go(index - 1)} aria-label="Previous event">
              <ArrowLeft size={18} />
            </button>
            <button className="icon-btn" onClick={() => go(index + 1)} aria-label="Next event">
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        <div className="featured-band__stage">
          {list.map((e, i) => {
            const ph = photoFor(e.category);
            return (
              <article key={e.slug} className={`feature ${i === index ? "is-active" : ""}`} aria-hidden={i !== index}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
                <img className="feature__img" src={e.poster ?? ph.src} alt={ph.alt} width={ph.w} height={ph.h} loading="lazy" />
                <div className="feature__body">
                  <p className="feature__meta">
                    <span>{categoryName(e.category)}</span>
                    {e.sample && <span className="badge-sample">Sample</span>}
                  </p>
                  <h3 className="feature__title">{e.title}</h3>
                  <ul className="feature__facts">
                    <li>
                      <CalendarDays size={15} aria-hidden="true" />
                      {formatDateRange(e)} · {formatTimeRange(e)}
                    </li>
                    <li>
                      <MapPin size={15} aria-hidden="true" />
                      {e.space}
                    </li>
                  </ul>
                  <div className="feature__actions">
                    <Link className="btn" href={`/event/?slug=${e.slug}`} tabIndex={i === index ? 0 : -1}>
                      View event <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                    <Link className="btn btn--ghost" href={`/event/?slug=${e.slug}#event-enquiry`} tabIndex={i === index ? 0 : -1}>
                      Enquire
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <ol className="featured-band__dots" aria-label="Events">
          {list.map((e, i) => (
            <li key={e.slug}>
              <button
                aria-label={e.title}
                aria-current={i === index ? "true" : undefined}
                className={i === index ? "is-active" : ""}
                onClick={() => go(i)}
              />
            </li>
          ))}
        </ol>
        {current.sample && (
          <p className="featured-band__note">Sample events and representative photographs, for the design preview.</p>
        )}
      </div>
    </section>
  );
}

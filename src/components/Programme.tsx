"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Folk from "./Folk";
import Pop from "./Pop";
import Reveal from "./Reveal";
import { kindFor } from "@/lib/folk";
import { useEvents } from "@/lib/content";
import { formatDay, formatTime, isPast, sortByDate, todayYmd, type EventItem } from "@/lib/events";
import { photoFor } from "@/lib/photos";
import { useClientValue } from "@/lib/useClientValue";

const SPRING = { stiffness: 260, damping: 30, mass: 0.6 };

/**
 * What's On, as two plain lists: DASA's own programme and events by hirers.
 * With a mouse, the event's photo opens beside the row; on touch it sits in the row.
 * Filters and the calendar live on /whats-on/.
 */
export default function Programme() {
  const today = useClientValue<string | null>(todayYmd, null);
  const events = useEvents();
  const upcoming = sortByDate(events).filter((e) => !today || !isPast(e, today));
  const own = upcoming.filter((e) => e.presentedBy !== "hirer").slice(0, 5);
  const hired = upcoming.filter((e) => e.presentedBy === "hirer").slice(0, 4);

  const reduce = useReducedMotion();
  const [active, setActive] = useState<EventItem | null>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, SPRING);
  const y = useSpring(py, SPRING);

  const track = (ev: React.PointerEvent) => {
    if (ev.pointerType !== "mouse" || reduce) return;
    // Sit just under (or above) the row being pointed at, so its text is never covered.
    const row = (ev.target as Element).closest?.(".prog__row")?.getBoundingClientRect();
    if (!row) return;
    px.set(Math.min(ev.clientX + 24, window.innerWidth - 340));
    py.set(row.bottom + 232 < window.innerHeight ? row.bottom + 4 : row.top - 224);
  };
  const enter = (e: EventItem) => (ev: React.PointerEvent) => {
    if (ev.pointerType !== "mouse" || reduce) return;
    track(ev);
    if (!active) {
      x.jump(px.get());
      y.jump(py.get());
    }
    setActive(e);
  };

  const rows = (list: EventItem[]) => (
    <ul className="prog__list" onPointerMove={track} onPointerLeave={() => setActive(null)}>
      {list.map((e) => {
        const d = formatDay(e.date);
        return (
          <Reveal as="li" key={e.slug} y={44}>
            <Link className="prog__row" href={`/event/?slug=${e.slug}`} onPointerEnter={enter(e)}>
              <span className="prog__date">
                {d.day} {d.month}
              </span>
              <span className="prog__main">
                <span className="prog__title">{e.title}</span>
                <span className="prog__meta">
                  {formatTime(e.startTime)}, {e.space}
                  {e.presentedBy === "hirer" && e.organiser ? `. Organised by ${e.organiser}` : ""}
                </span>
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
              <img className="prog__thumb" src={e.poster ?? photoFor(e.category).src} alt="" loading="lazy" />
            </Link>
          </Reveal>
        );
      })}
    </ul>
  );

  return (
    <section className="sec edge over" id="whats-on" aria-labelledby="whats-on-title">
      <div className="container">
        <div className="head">
          <Pop id="whats-on-title" text="What’s on" />
          <Link className="link-arrow" href="/whats-on/">
            Full programme and calendar <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {upcoming.length === 0 && (
          <div className="prog__none">
            <p>The next events will be announced here</p>
            <Folk kinds={["drummer", "dancer", "sitar", "yaksha", "piper", "kolata"]} color="#97402a" gap="#f3eee5" size={0.8} />
          </div>
        )}
        <div className="prog" hidden={upcoming.length === 0}>
          <div className="prog__group">
            <div className="prog__side">
              <h3>Presented by DASA</h3>
              <p>Our own programme</p>
              <Folk key={active ? kindFor[active.category] : "drummer"} className="prog__folk" kinds={[active ? (kindFor[active.category] ?? "dancer") : "drummer"]} color="#97402a" gap="#f3eee5" size={0.8} speed={active ? 1 : 0.6} />
            </div>
            {own.length ? rows(own) : <p className="prog__empty">New events are announced here first.</p>}
          </div>

          {hired.length > 0 && (
            <div className="prog__group">
              <div className="prog__side">
                <h3>Events by hirers</h3>
                <p>The organiser is responsible for each event, including tickets and music licences.</p>
              </div>
              {rows(hired)}
            </div>
          )}
        </div>
        {upcoming.some((e) => e.sample) && (
          <p className="prog__note">These are sample events. DASA will add the real programme.</p>
        )}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="prog__float"
            aria-hidden="true"
            style={{ x, y }}
            initial={{ opacity: 0, clipPath: "inset(50% 0 50% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(50% 0 50% 0)" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <AnimatePresence initial={false}>
              <motion.img
                key={active.slug}
                src={active.poster ?? photoFor(active.category).src}
                alt=""
                initial={{ clipPath: "inset(100% 0 0 0)" }}
                animate={{ clipPath: "inset(0% 0 0 0)" }}
                exit={{ opacity: 0.99 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

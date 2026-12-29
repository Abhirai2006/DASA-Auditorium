"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  LayoutGrid,
  MapPin,
  Plus,
} from "lucide-react";
import EventCard, { categoryName } from "./EventCard";
import Poster from "./Poster";
import SectionHead from "./SectionHead";
import {
  formatDateRange,
  formatLongDate,
  formatTimeRange,
  isPast,
  occursOn,
  sortByDate,
  todayYmd,
  type EventItem,
} from "@/lib/events";
import { programmes } from "@/lib/site";
import { useClientValue } from "@/lib/useClientValue";
import { useEvents } from "@/lib/content";

const ease = [0.22, 1, 0.36, 1] as const;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function ymd(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

const COPY = {
  dasa: {
    id: "whats-on",
    cls: "sec sec--paper",
    label: "What’s On · DASA Presents",
    title: "Our programme",
    intro:
      "Music, dance, theatre, talks, exhibitions and workshops curated and presented by DASA. Open any event for details or to send a question.",
  },
  hirer: {
    id: "hosted",
    cls: "sec",
    label: "Hosted at DASA",
    title: "Events by hirers",
    intro:
      "Events organised by groups and institutions that hire DASA’s spaces. Each event is the responsibility of its organiser, including tickets, entry and music licences. Please contact the organiser directly about these.",
  },
} as const;

export default function WhatsOn({ presenter = "dasa" }: { presenter?: "dasa" | "hirer" }) {
  const copy = COPY[presenter];
  const reduce = useReducedMotion();
  const today = useClientValue<string | null>(todayYmd, null);
  const [category, setCategory] = useState<string>("all");
  const [view, setView] = useState<"list" | "calendar">("list");

  // Programme tiles elsewhere on the page can set the filter.
  useEffect(() => {
    const onFilter = (e: Event) => {
      setCategory((e as CustomEvent<string>).detail);
      setView("list");
    };
    if (presenter !== "dasa") return;
    window.addEventListener("dasa:filter", onFilter);
    return () => window.removeEventListener("dasa:filter", onFilter);
  }, [presenter]);

  const allEvents = useEvents();
  const events = useMemo(
    () => allEvents.filter((e) => (e.presentedBy ?? "dasa") === presenter),
    [allEvents, presenter]
  );
  const sorted = useMemo(() => sortByDate(events), [events]);
  const upcomingAll = today ? sorted.filter((e) => !isPast(e, today)) : sorted;
  const past = today ? sorted.filter((e) => isPast(e, today)).reverse() : [];
  const upcoming = category === "all" ? upcomingAll : upcomingAll.filter((e) => e.category === category);
  const hasSamples = events.some((e) => e.sample);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    upcomingAll.forEach((e) => (c[e.category] = (c[e.category] ?? 0) + 1));
    return c;
  }, [upcomingAll]);

  // Show categories that have events, plus the selected one (so an empty filter is still visible).
  const filterList = programmes.filter((p) => counts[p.id] || p.id === category);

  const [featured, ...rest] = upcoming;

  // No hirer events at all: leave the block out rather than show an empty section.
  if (presenter === "hirer" && events.length === 0) return null;

  return (
    <section className={copy.cls} id={copy.id} aria-labelledby={`${copy.id}-title`}>
      <div className="container">
        <SectionHead
          id={`${copy.id}-title`}
          label={copy.label}
          title={copy.title}
          intro={<p>{copy.intro}</p>}
        />

        {hasSamples && (
          <p className="sample-note">
            <Info size={18} aria-hidden="true" />
            <span>
              These are <strong>sample events</strong> to show how the programme will look. DASA&apos;s team will
              add real events from the admin panel.
            </span>
          </p>
        )}

        <div className="whatson__bar">
          <div className="filters" role="group" aria-label="Filter by programme">
            <button className="filter" aria-pressed={category === "all"} onClick={() => setCategory("all")}>
              All<sup>{upcomingAll.length}</sup>
            </button>
            {filterList.map((p) => (
              <button
                key={p.id}
                className="filter"
                aria-pressed={category === p.id}
                onClick={() => setCategory(p.id)}
              >
                {p.name}
                <sup>{counts[p.id] ?? 0}</sup>
              </button>
            ))}
          </div>

          <LayoutGroup id={`view-toggle-${presenter}`}>
            <div className="view-toggle" role="group" aria-label="View">
              {(
                [
                  ["list", "List", LayoutGrid],
                  ["calendar", "Calendar", CalendarDays],
                ] as const
              ).map(([v, label, Icon]) => (
                <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>
                  {view === v && (
                    <motion.span
                      layoutId="view-pill"
                      className="view-toggle__pill"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        <div aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {view === "list" ? (
              <motion.div
                key={`list-${category}`}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease }}
              >
                {upcoming.length === 0 ? (
                  <div className="empty">
                    <strong>Nothing scheduled yet</strong>
                    <span>
                      No upcoming {category === "all" ? "events" : categoryName(category).toLowerCase()} right
                      now. New programmes are announced here first.
                    </span>
                    {category !== "all" && (
                      <button className="link-arrow" onClick={() => setCategory("all")}>
                        See all events <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <Featured event={featured} />
                    {rest.length > 0 && (
                      <div className="events-grid">
                        {rest.map((e, i) => (
                          <motion.div
                            key={e.slug}
                            initial={reduce ? false : { opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.05 * i, ease }}
                          >
                            <EventCard event={e} />
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="calendar"
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease }}
              >
                <Calendar list={upcoming} today={today} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {past.length > 0 && (
          <details className="archive">
            <summary>
              Past events
              <Plus size={22} aria-hidden="true" />
            </summary>
            <div className="archive__body events-grid">
              {past.map((e) => (
                <EventCard key={e.slug} event={e} />
              ))}
            </div>
          </details>
        )}
      </div>
    </section>
  );
}

function Featured({ event }: { event: EventItem }) {
  return (
    <article className="featured">
      <div className="featured__media">
        <Poster event={event} />
      </div>
      <div className="featured__body">
        <div className="featured__meta">
          <span className="chip">Next up</span>
          <span className="chip">{categoryName(event.category)}</span>
          {event.sample && <span className="badge-sample">Sample</span>}
        </div>
        <h3>{event.title}</h3>
        <p className="muted" style={{ color: "rgba(243,238,229,.78)" }}>
          {event.shortDescription}
        </p>
        <ul className="featured__facts">
          <li>
            <CalendarDays size={16} aria-hidden="true" />
            {formatDateRange(event)}
          </li>
          <li>
            <Clock size={16} aria-hidden="true" />
            {formatTimeRange(event)}
          </li>
          <li>
            <MapPin size={16} aria-hidden="true" />
            {event.space}
          </li>
        </ul>
        <div className="featured__actions">
          <Link className="btn" href={`/event/?slug=${event.slug}`}>
            Event details <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link className="btn btn--ghost" href={`/event/?slug=${event.slug}#event-enquiry`}>
            Enquire
          </Link>
        </div>
      </div>
    </article>
  );
}

function Calendar({ list, today }: { list: EventItem[]; today: string | null }) {
  const reduce = useReducedMotion();
  const first = list[0]?.date ?? today ?? todayYmd();
  const [cursor, setCursor] = useState(() => ({
    y: Number(first.slice(0, 4)),
    m: Number(first.slice(5, 7)) - 1,
  }));
  const [selected, setSelected] = useState<string | null>(null);
  const [dir, setDir] = useState(1);

  const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
  const offset = new Date(Date.UTC(cursor.y, cursor.m, 1)).getUTCDay();
  const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(cursor.y, cursor.m, 1))
  );
  const monthStart = ymd(cursor.y, cursor.m, 1);
  const monthEnd = ymd(cursor.y, cursor.m, daysInMonth);
  const inMonth = list.filter((e) => e.date <= monthEnd && (e.endDate ?? e.date) >= monthStart);

  const move = (delta: number) => {
    setDir(delta);
    setSelected(null);
    setCursor(({ y, m }) => {
      const nm = m + delta;
      return { y: y + Math.floor(nm / 12), m: ((nm % 12) + 12) % 12 };
    });
  };

  const agenda = selected ? list.filter((e) => occursOn(e, selected)) : inMonth;

  return (
    <div className="calendar">
      <div className="calendar__panel">
        <div className="calendar__head">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h3
              key={monthLabel}
              className="calendar__month"
              aria-live="polite"
              initial={reduce ? false : { opacity: 0, x: 20 * dir }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -20 * dir }}
              transition={{ duration: 0.3 }}
            >
              {monthLabel}
            </motion.h3>
          </AnimatePresence>
          <div className="calendar__nav">
            <button className="icon-btn" onClick={() => move(-1)} aria-label="Previous month">
              <ChevronLeft size={18} />
            </button>
            <button className="icon-btn" onClick={() => move(1)} aria-label="Next month">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="calendar__grid">
          {WEEKDAYS.map((d) => (
            <div key={d} className="calendar__dow" aria-hidden="true">
              {d}
            </div>
          ))}
          {Array.from({ length: offset }).map((_, i) => (
            <div key={`e${i}`} aria-hidden="true" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = ymd(cursor.y, cursor.m, i + 1);
            const on = list.filter((e) => occursOn(e, day));
            const has = on.length > 0;
            const cls = ["calendar__day", has && "calendar__day--has", day === today && "calendar__day--today"]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={day}
                className={cls}
                disabled={!has}
                aria-pressed={has ? selected === day : undefined}
                aria-label={`${formatLongDate(day)}${has ? `, ${on.length} event${on.length > 1 ? "s" : ""}` : ""}`}
                onClick={() => setSelected((s) => (s === day ? null : day))}
              >
                {i + 1}
                {has && (
                  <span className="calendar__dots" aria-hidden="true">
                    {on.slice(0, 3).map((e) => (
                      <i key={e.slug} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="calendar__legend" aria-hidden="true">
          <span>
            <i /> Event day
          </span>
          <span>
            <i className="today" /> Today
          </span>
        </div>
      </div>

      <div className="calendar__agenda">
        <h3>{selected ? formatLongDate(selected) : `In ${monthLabel}`}</h3>
        {agenda.length === 0 ? (
          <div className="empty" style={{ padding: "48px 20px" }}>
            <strong>No events this month</strong>
            <span>Use the arrows to look at other months.</span>
          </div>
        ) : (
          agenda.map((e) => (
            <Link key={e.slug} href={`/event/?slug=${e.slug}`} className="agenda-item">
              <Poster event={e} showTag={false} />
              <div>
                <div className="agenda-item__title">{e.title}</div>
                <div className="agenda-item__meta">
                  {formatDateRange(e)} · {formatTimeRange(e)} · {e.space}
                </div>
              </div>
              {e.sample ? <span className="badge-sample">Sample</span> : <ArrowRight size={18} />}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

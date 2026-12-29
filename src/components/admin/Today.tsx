"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import Folk from "@/components/Folk";
import { categoryName } from "@/components/EventCard";
import { ARTS, toneFor } from "@/lib/arts";
import { formatDay, formatTime, todayYmd } from "@/lib/events";
import { drawFigure, kindFor, type Kind } from "@/lib/folk";
import { photoFor } from "@/lib/photos";
import { supabase } from "@/lib/supabase";
import { sheet, useFrame } from "@/lib/useFrame";
import type { Enquiry, EventRow, Tab } from "./data";
import { useLoad } from "./ui";

type Seen = { next: EventRow | null; news: Enquiry[]; newCount: number; set: Record<string, string>; photos: number; arts: number };

const days = (ymd: string, today: string) => Math.round((Date.parse(ymd) - Date.parse(today)) / 864e5);
const away = (n: number) => (n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);

/** One figure for each job. It is painted in once the job is done. */
function Progress({ kinds, done }: { kinds: Kind[]; done: boolean[] }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useFrame(box, ({ t }) => {
    if (!cv.current) return;
    const { c, w, h } = sheet(cv.current);
    const s = Math.min(h * 0.84, (w / kinds.length) * 1.1);
    kinds.forEach((k, i) => {
      c.globalAlpha = done[i] ? 1 : 0.2;
      drawFigure(c, k, done[i] ? t * 0.6 + i * 0.4 : 0.4, { x: ((i + 0.5) / kinds.length) * w, y: h - 3, size: s, color: "#97402a", gap: "#f3eee5" });
    });
    c.globalAlpha = 1;
  });
  return (
    <div ref={box} className="ready__folk" aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}

export default function Today({ go }: { go: (t: Tab) => void }) {
  const [seen, setSeen] = useState<Seen | null>(null);
  const [bad, setBad] = useState(false);
  const today = todayYmd();

  useLoad(async () => {
    const sb = supabase();
    const [ev, en, st, ga, ar] = await Promise.all([
      sb.from("events").select("*").eq("published", true).order("date"),
      sb.from("enquiries").select("*", { count: "exact" }).eq("status", "new").order("created_at", { ascending: false }).limit(3),
      sb.from("settings").select("key,value"),
      sb.from("gallery").select("id", { count: "exact", head: true }),
      sb.from("hero_slides").select("label"),
    ]);
    if (ev.error || en.error) return setBad(true);
    const labels = new Set((ar.data ?? []).map((r) => String(r.label).trim().toLowerCase()));
    setSeen({
      next: ((ev.data ?? []) as EventRow[]).find((e) => (e.end_date ?? e.date) >= today) ?? null,
      news: (en.data ?? []) as Enquiry[],
      newCount: en.count ?? 0,
      set: Object.fromEntries((st.data ?? []).map((r) => [r.key, r.value])),
      photos: ga.count ?? 0,
      arts: ARTS.filter((a) => labels.has(a.word.toLowerCase())).length,
    });
  });

  const heading = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date());
  if (bad) return <><h1>{heading}</h1><p className="adm-error" role="alert">Could not load the page. Check your internet connection and reload.</p></>;
  if (!seen) return <><h1>{heading}</h1><p className="adm-lead" role="status">Loading…</p></>;

  const { next, set } = seen;
  const jobs: { label: string; done: boolean; tab: Tab; kind: Kind }[] = [
    { label: "An upcoming event", done: Boolean(next), tab: "events", kind: "drummer" },
    { label: "Phone and email", done: Boolean(set.phone && set.email), tab: "details", kind: "piper" },
    { label: "Address and map link", done: Boolean(set.address && set.maps_url), tab: "details", kind: "kolata" },
    { label: "Photos in the gallery", done: seen.photos > 0, tab: "gallery", kind: "dancer" },
    { label: `Art form photos, ${seen.arts} of ${ARTS.length}`, done: seen.arts === ARTS.length, tab: "art", kind: "yaksha" },
  ];
  const left = jobs.filter((j) => !j.done).length;
  const n = seen.newCount;
  const tone = next ? toneFor(next.category) : { bg: "#8f4a34", ink: "#f7ecdd" };
  const d = next ? formatDay(next.date) : null;

  return (
    <>
      <h1>{heading}</h1>
      <p className="adm-lead">
        {n ? `${n} new ${n === 1 ? "enquiry is" : "enquiries are"} waiting for a reply.` : "No new enquiries."}{" "}
        {next && `The next event is ${away(days(next.date, today))}.`}
      </p>

      {next && d ? (
        <section className="next" style={{ background: tone.bg, color: tone.ink }} aria-label="Next event">
          <div className="next__date" aria-hidden="true">
            <b>{d.day}</b>
            <span>{d.month}</span>
          </div>
          <div className="next__text">
            <h2>{next.title}</h2>
            <p>
              {d.weekday} {d.day} {d.month}, {formatTime(next.start_time)}
              <br />
              {next.space}
            </p>
            <div className="next__go">
              <button type="button" className="adm-act" onClick={() => go("events")}>
                See all events
              </button>
              <a className="adm-act" href={`/event/?slug=${next.slug}`} target="_blank" rel="noreferrer">
                View on the website
              </a>
            </div>
          </div>
          <Folk className="next__folk" kinds={[kindFor[next.category] ?? "dancer"]} color={tone.ink} gap={tone.bg} size={0.86} />
          {/* eslint-disable-next-line @next/next/no-img-element -- remote or pre-sized */}
          <img src={next.poster_url || photoFor(next.category).src} alt={`Picture for ${categoryName(next.category)}`} />
        </section>
      ) : (
        <section className="next next--none brick" aria-label="Next event">
          <div className="next__text">
            <h2>No event is coming up</h2>
            <p>Add one and it appears on the website straight away.</p>
            <div className="next__go">
              <button type="button" className="adm-act" onClick={() => go("events")}>
                Go to events
              </button>
            </div>
          </div>
          <Folk className="next__folk" kinds={["child", "lamp", "drummer"]} gap="#8f4a34" size={0.86} />
        </section>
      )}

      <div className="today__two">
        <section aria-labelledby="t-enq">
          <h2 id="t-enq">New enquiries</h2>
          {seen.news.length === 0 ? (
            <p className="adm-quiet">You&apos;re up to date. New enquiries from the website will show here.</p>
          ) : (
            <ul className="today__list">
              {seen.news.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => go("enquiries")}>
                    <strong>{e.name}</strong>
                    <span>{e.kind === "event" ? e.event_title : String(e.data.enquiryType || "General enquiry")}</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {n > seen.news.length && <p className="adm-quiet">And {n - seen.news.length} more.</p>}
        </section>
        {left > 0 && (
          <section aria-labelledby="t-ready">
            <h2 id="t-ready">Still to add</h2>
            <Progress kinds={jobs.map((j) => j.kind)} done={jobs.map((j) => j.done)} />
            <ul className="ready">
              {jobs.map((j) => (
                <li key={j.label} className={j.done ? "is-done" : ""}>
                  <span className="ready__tick" aria-hidden="true">
                    {j.done && <Check size={15} strokeWidth={3} />}
                  </span>
                  <span>
                    {j.label}
                    {j.done && <span className="sr-only">, done</span>}
                  </span>
                  {!j.done && (
                    <button type="button" className="adm-act" onClick={() => go(j.tab)} aria-label={`Add: ${j.label}`}>
                      Add
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

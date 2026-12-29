"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import Folk from "@/components/Folk";
import { categoryName } from "@/components/EventCard";
import { toneFor } from "@/lib/arts";
import { formatDay, formatTime, todayYmd } from "@/lib/events";
import { kindFor } from "@/lib/folk";
import { photoFor } from "@/lib/photos";
import { programmes, spaces } from "@/lib/site";
import { supabase } from "@/lib/supabase";
import { draft, removeImage, slugify, uploadImage, type EventRow } from "./data";
import { Drop, Field, Notice, Remove, Still, useLoad, type Note } from "./ui";

const blank = (): EventRow => ({
  slug: "",
  title: "",
  category: "music",
  date: todayYmd(),
  end_date: null,
  start_time: "18:00",
  end_time: null,
  space: spaces[0].name,
  short_description: "",
  description: "",
  poster_url: null,
  registration_url: null,
  organiser: null,
  presented_by: "dasa",
  accessibility_notes: null,
  published: true,
});

const when = (r: EventRow) => {
  const a = formatDay(r.date);
  const b = r.end_date ? formatDay(r.end_date) : null;
  return `${a.weekday} ${a.day} ${a.month}${b ? ` to ${b.day} ${b.month}` : ""}, ${formatTime(r.start_time)}${r.end_time ? ` to ${formatTime(r.end_time)}` : ""}`;
};

export default function Events() {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [editing, setEditing] = useState<EventRow | null>(null);
  const [note, setNote] = useState<Note>(null);
  const [loading, setLoading] = useState(true);
  const today = todayYmd();

  const load = useLoad(async () => {
    const { data, error } = await supabase().from("events").select("*").order("date", { ascending: false });
    setLoading(false);
    if (error) setNote({ text: `Could not load the events: ${error.message}`, bad: true });
    else setRows(data as EventRow[]);
  });

  const coming = rows.filter((r) => (r.end_date ?? r.date) >= today).reverse();
  const past = rows.filter((r) => (r.end_date ?? r.date) < today);

  const remove = async (r: EventRow) => {
    const { error } = await supabase().from("events").delete().eq("id", r.id);
    if (error) return setNote({ text: `Could not delete it: ${error.message}`, bad: true });
    await removeImage(r.poster_url);
    setNote({ text: `"${r.title}" is deleted.` });
    load();
  };

  const open = (r: EventRow | null) => {
    setEditing(r);
    setNote(null);
    window.scrollTo({ top: 0 });
  };

  const list = (items: EventRow[]) => (
    <ul className="ev">
      {items.map((r) => {
        const d = formatDay(r.date);
        const tone = toneFor(r.category);
        return (
          <li key={r.id}>
            <div className="ev__date" style={{ background: tone.bg, color: tone.ink }} aria-hidden="true">
              <span>
                <b>{d.day}</b>
                {d.month}
              </span>
              <Still kind={kindFor[r.category] ?? "dancer"} color={tone.ink} gap={tone.bg} />
            </div>
            <div className="ev__text">
              <h2>{r.title}</h2>
              <p>
                {when(r)}
                <br />
                {r.space}
                {r.presented_by === "hirer" ? `, by ${r.organiser || "a hirer"}` : ""}
              </p>
              {!r.published && <em>Hidden from the website</em>}
            </div>
            <div className="adm-acts">
              <button type="button" className="adm-act" onClick={() => open(r)} aria-label={`Edit ${r.title}`}>
                <Pencil size={16} aria-hidden="true" /> Edit
              </button>
              {r.published && (
                <a className="adm-act adm-act--quiet" href={`/event/?slug=${r.slug}`} target="_blank" rel="noreferrer" aria-label={`View ${r.title} on the website`}>
                  <ExternalLink size={16} aria-hidden="true" /> View
                </a>
              )}
              <Remove what={r.title} onYes={() => remove(r)}>
                <Trash2 size={16} aria-hidden="true" /> Delete
              </Remove>
            </div>
          </li>
        );
      })}
    </ul>
  );

  if (editing)
    return (
      <EventForm
        initial={editing}
        onCancel={() => open(null)}
        onSaved={(text) => {
          open(null);
          setNote({ text });
          load();
        }}
      />
    );

  return (
    <>
      <div className="adm-top">
        <h1>Events</h1>
        <button type="button" className="btn" onClick={() => open(blank())}>
          <Plus size={18} aria-hidden="true" /> Add event
        </button>
      </div>
      <Notice note={note} onClose={() => setNote(null)} />
      {loading ? (
        <p className="adm-lead" role="status">Loading…</p>
      ) : (
        <>
          {coming.length ? (
            list(coming)
          ) : (
            <div className="adm-none">
              <Folk kinds={["sitar", "yaksha", "piper"]} color="#97402a" gap="#f3eee5" size={0.86} />
              <p>
                {rows.length
                  ? "Nothing is coming up. The website says the next events will be announced soon."
                  : "No events yet. Until you add the first one, the website shows samples."}
              </p>
            </div>
          )}
          {past.length > 0 && (
            <details className="adm-past">
              <summary>Past events ({past.length})</summary>
              {list(past)}
            </details>
          )}
        </>
      )}
    </>
  );
}

// --- one event, with the website's version growing beside it -------------------------

function EventForm({ initial, onCancel, onSaved }: { initial: EventRow; onCancel: () => void; onSaved: (msg: string) => void }) {
  const [v, setV] = useState<EventRow>(initial);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const picked = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (picked && URL.revokeObjectURL(picked)), [picked]);
  const poster = picked ?? v.poster_url;

  const set = <K extends keyof EventRow>(k: K, val: EventRow[K]) => {
    draft.set(true);
    setV((x) => ({ ...x, [k]: val }));
  };
  const orNull = (s: string) => (s.trim() ? s : null);

  const cancel = () => {
    if (draft.open && !window.confirm("Leave without saving this event?")) return;
    draft.set(false);
    onCancel();
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.title.trim()) return setError("Please add a title.");
    if (v.end_date && v.end_date < v.date) return setError("The last day is before the first day.");
    setBusy(true);
    setError("");
    try {
      const url = file ? await uploadImage(file, "events") : v.poster_url;
      const row = {
        ...v,
        title: v.title.trim(),
        organiser: v.organiser?.trim() || null,
        registration_url: v.registration_url?.trim() || null,
        accessibility_notes: v.accessibility_notes?.trim() || null,
        poster_url: url,
        slug: v.slug || `${slugify(v.title) || "event"}-${v.date.slice(0, 7)}`,
        updated_at: new Date().toISOString(),
      };
      const sb = supabase();
      const { error } = v.id ? await sb.from("events").update(row).eq("id", v.id) : await sb.from("events").insert(row);
      if (error) {
        if (file) await removeImage(url);
        throw error.code === "23505" ? new Error("there is already an event with this title in the same month. Change the title a little.") : error;
      }
      // the old poster goes only once the new version is safely saved
      if (initial.poster_url && initial.poster_url !== url) await removeImage(initial.poster_url);
      draft.set(false);
      onSaved(v.published ? `"${row.title}" is saved and on the website.` : `"${row.title}" is saved, and hidden from the website.`);
    } catch (err) {
      setError(`Could not save: ${(err as Error).message}`);
      setBusy(false);
    }
  };

  const d = formatDay(v.date || todayYmd());
  const tone = toneFor(v.category);

  return (
    <form onSubmit={save} className="edit">
      <div className="adm-top">
        <h1>{v.id ? "Edit event" : "New event"}</h1>
        <button type="button" className="adm-act" onClick={cancel}>
          <X size={16} aria-hidden="true" /> Cancel
        </button>
      </div>
      <div className="edit__two">
        <div className="edit__fields">
          <Field label="Title">
            <input className="is-big" value={v.title} onChange={(e) => set("title", e.target.value)} required />
          </Field>

          <fieldset className="kinds">
            <legend>What kind of event is it?</legend>
            <div>
              {programmes.map((p) => {
                const on = v.category === p.id;
                const t = toneFor(p.id);
                return (
                  <label key={p.id} className={on ? "is-on" : ""} style={on ? { background: t.bg, color: t.ink } : undefined}>
                    <input type="radio" name="category" value={p.id} checked={on} onChange={() => set("category", p.id)} />
                    {on ? (
                      <Folk kinds={[kindFor[p.id]]} color={t.ink} gap={t.bg} size={0.86} />
                    ) : (
                      <Still kind={kindFor[p.id]} color="#97402a" gap="#fbf8f2" />
                    )}
                    <span>{p.name}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <h2>When and where</h2>
          <div className="adm-grid">
            <Field label="Date">
              <input type="date" value={v.date} onChange={(e) => set("date", e.target.value)} required />
            </Field>
            <Field label="Last day (optional)" hint="Only if it runs over several days">
              <input type="date" min={v.date} value={v.end_date ?? ""} onChange={(e) => set("end_date", orNull(e.target.value))} />
            </Field>
            <Field label="Starts at">
              <input type="time" value={v.start_time} onChange={(e) => set("start_time", e.target.value)} required />
            </Field>
            <Field label="Ends at (optional)">
              <input type="time" value={v.end_time ?? ""} onChange={(e) => set("end_time", orNull(e.target.value))} />
            </Field>
            <Field label="Space">
              <select value={v.space} onChange={(e) => set("space", e.target.value)}>
                {spaces.map((s) => (
                  <option key={s.id}>{s.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Whose event is it?" hint="Hirers' events have their own list on the website">
              <select value={v.presented_by ?? "dasa"} onChange={(e) => set("presented_by", e.target.value as "dasa" | "hirer")}>
                <option value="dasa">DASA&apos;s own programme</option>
                <option value="hirer">Event by a hirer</option>
              </select>
            </Field>
            <Field label={v.presented_by === "hirer" ? "Name of the hirer" : "Presented with (optional)"}>
              <input value={v.organiser ?? ""} onChange={(e) => set("organiser", orNull(e.target.value))} />
            </Field>
          </div>

          <h2>What people should know</h2>
          <Field label="In one or two lines" hint={`Shown in the list of events. ${220 - v.short_description.length} characters left`}>
            <textarea rows={2} value={v.short_description} onChange={(e) => set("short_description", e.target.value)} maxLength={220} />
          </Field>
          <Field label="Full description" hint="Leave an empty line between paragraphs">
            <textarea rows={7} value={v.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
          <div className="adm-grid">
            <Field label="Ticket or registration link (optional)">
              <input type="url" placeholder="https://" value={v.registration_url ?? ""} onChange={(e) => set("registration_url", orNull(e.target.value))} />
            </Field>
            <Field label="Access or audience notes (optional)">
              <input value={v.accessibility_notes ?? ""} onChange={(e) => set("accessibility_notes", orNull(e.target.value))} />
            </Field>
          </div>

          <h2>Poster or photo</h2>
          <Drop
            label={poster ? "Choose a different picture" : "Choose a picture, or drop it here"}
            hint="JPG, PNG or WebP. It is resized for you."
            onFiles={([f]) => {
              draft.set(true);
              setFile(f);
            }}
          />
          {poster && (
            <button
              type="button"
              className="adm-act"
              onClick={() => {
                setFile(null);
                set("poster_url", null);
              }}
            >
              <Trash2 size={16} aria-hidden="true" /> Remove the picture
            </button>
          )}
        </div>

        <aside className="edit__see" aria-label="Preview">
          <p>How it will look</p>
          <div className={`see ${v.published ? "" : "is-off"}`}>
            <div className="see__pic" style={{ background: tone.bg }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local or remote preview */}
              <img src={poster || photoFor(v.category).src} alt="" />
              <div className="see__date" style={{ background: tone.bg, color: tone.ink }}>
                <b>{d.day}</b>
                <span>{d.month}</span>
              </div>
              <Folk className="see__folk" kinds={[kindFor[v.category] ?? "dancer"]} gap={tone.bg} size={0.9} />
            </div>
            <div className="see__text">
              <small>{categoryName(v.category)}</small>
              <h3>{v.title || "Your title goes here"}</h3>
              <p>
                {v.date && v.start_time ? when(v) : "Date and time"}
                <br />
                {v.space}
              </p>
              {v.short_description && <p>{v.short_description}</p>}
              {v.presented_by === "hirer" && v.organiser && <p>Organised by {v.organiser}</p>}
            </div>
          </div>
          {!poster && <p className="adm-quiet">Without your own picture, a stock photo for this kind of event is shown.</p>}
        </aside>
      </div>

      <div className="edit__bar">
        <label className="adm-check">
          <input type="checkbox" checked={v.published} onChange={(e) => set("published", e.target.checked)} />
          Show on the website
        </label>
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : v.id ? "Save changes" : "Add event"}
        </button>
      </div>
    </form>
  );
}

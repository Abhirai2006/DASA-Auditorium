"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { ArrowDown, ArrowUp, ImagePlus, LogOut, Pencil, Plus, Trash2, X } from "lucide-react";
import { MEDIA_BUCKET, supabase } from "@/lib/supabase";
import { SETTING_KEYS } from "@/lib/content";
import { programmes, spaces } from "@/lib/site";

// ---------------------------------------------------------------------------
// DASA admin. Everything here runs in the browser and talks to Supabase.
// Row-level security (supabase/schema.sql) makes sure only accounts listed in
// the `admins` table can change anything.
// ---------------------------------------------------------------------------

type Tab = "events" | "hero" | "gallery" | "settings" | "enquiries";

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("events");

  useEffect(() => {
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecked(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    supabase()
      .from("admins")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(Boolean(data)));
  }, [session]);

  if (!checked) return <div className="admin-shell admin-center">Loading…</div>;
  if (!session) return <Login />;
  if (isAdmin === null) return <div className="admin-shell admin-center">Checking access…</div>;
  if (!isAdmin)
    return (
      <div className="admin-shell admin-center">
        <div className="admin-card">
          <h1>No admin access</h1>
          <p>
            You&apos;re signed in as {session.user.email}, but this account isn&apos;t listed as a DASA admin. Ask the
            site owner to add you.
          </p>
          <button className="btn" onClick={() => supabase().auth.signOut()}>
            Sign out
          </button>
        </div>
      </div>
    );

  const tabs: [Tab, string][] = [
    ["events", "Events"],
    ["hero", "Art form photos"],
    ["gallery", "Gallery"],
    ["settings", "Site details"],
    ["enquiries", "Enquiries"],
  ];

  return (
    <div className="admin-shell">
      <header className="admin-bar">
        <Link href="/" className="admin-brand">
          DASA <span>admin</span>
        </Link>
        <nav className="admin-tabs" aria-label="Admin sections">
          {tabs.map(([id, label]) => (
            <button key={id} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </nav>
        <button className="admin-link" onClick={() => supabase().auth.signOut()}>
          <LogOut size={15} aria-hidden="true" /> Sign out
        </button>
      </header>
      <main id="main" className="admin-main">
        {tab === "events" && <EventsAdmin />}
        {tab === "hero" && <PhotosAdmin table="hero_slides" folder="hero" textField="label" textLabel="Art form (Dance, Music, Yakshagana, Theatre, Craft or Schools)" />}
        {tab === "gallery" && <PhotosAdmin table="gallery" folder="gallery" textField="caption" textLabel="Caption" />}
        {tab === "settings" && <SettingsAdmin />}
        {tab === "enquiries" && <EnquiriesAdmin />}
      </main>
    </div>
  );
}

// --- login --------------------------------------------------------------------

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setError("Email or password is incorrect.");
  };
  return (
    <main id="main" className="admin-shell admin-center">
      <form className="admin-card" onSubmit={submit}>
        <h1>DASA admin</h1>
        <p>Sign in to manage events, photos and enquiries.</p>
        <Field label="Email">
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password">
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}

// --- shared helpers -------------------------------------------------------------

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** Shrink and convert a photo to WebP in the browser before uploading. */
async function compress(file: File, maxW = 1920): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxW / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/webp", 0.8)
  );
}

async function uploadImage(file: File, folder: string): Promise<string> {
  const blob = await compress(file);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const sb = supabase();
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: "image/webp" });
  if (error) throw error;
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Remove an uploaded file when its record is deleted or replaced. */
async function removeImage(url: string | null | undefined) {
  if (!url) return;
  const marker = `/object/public/${MEDIA_BUCKET}/`;
  const i = url.indexOf(marker);
  if (i === -1) return; // not one of ours
  await supabase().storage.from(MEDIA_BUCKET).remove([url.slice(i + marker.length)]);
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function Notice({ msg, onClose }: { msg: string; onClose: () => void }) {
  if (!msg) return null;
  return (
    <p className="admin-notice" role="status">
      {msg}
      <button onClick={onClose} aria-label="Dismiss">
        <X size={14} />
      </button>
    </p>
  );
}

// --- events -----------------------------------------------------------------------

type EventRow = {
  id?: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  end_date: string | null;
  start_time: string;
  end_time: string | null;
  space: string;
  short_description: string;
  description: string;
  poster_url: string | null;
  registration_url: string | null;
  organiser: string | null;
  presented_by: "dasa" | "hirer";
  accessibility_notes: string | null;
  published: boolean;
};

const blankEvent = (): EventRow => ({
  slug: "",
  title: "",
  category: "music",
  date: new Date().toISOString().slice(0, 10),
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

function EventsAdmin() {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [editing, setEditing] = useState<EventRow | null>(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data, error } = await supabase().from("events").select("*").order("date", { ascending: false });
    setLoading(false);
    if (error) setMsg(`Could not load events: ${error.message}`);
    else setRows(data as EventRow[]);
  }, []);
  useEffect(() => {
    const t = window.setTimeout(load, 0); // load after mount
    return () => window.clearTimeout(t);
  }, [load]);

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = rows.filter((r) => (r.end_date ?? r.date) >= today).reverse();
  const past = rows.filter((r) => (r.end_date ?? r.date) < today);

  const remove = async (r: EventRow) => {
    if (!confirm(`Delete "${r.title}"? This can't be undone.`)) return;
    const { error } = await supabase().from("events").delete().eq("id", r.id);
    if (error) return setMsg(`Could not delete: ${error.message}`);
    await removeImage(r.poster_url);
    setMsg("Event deleted.");
    load();
  };

  if (editing)
    return (
      <EventForm
        initial={editing}
        onCancel={() => setEditing(null)}
        onSaved={(m) => {
          setEditing(null);
          setMsg(m);
          load();
        }}
      />
    );

  const list = (items: EventRow[]) =>
    items.length === 0 ? (
      <p className="admin-empty">None yet.</p>
    ) : (
      <ul className="admin-list">
        {items.map((r) => (
          <li key={r.id}>
            {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
            {r.poster_url ? <img src={r.poster_url} alt="" /> : <span className="admin-thumb" />}
            <div>
              <strong>{r.title}</strong>
              <small>
                {r.date}
                {r.end_date ? ` – ${r.end_date}` : ""} · {r.start_time} · {r.space}
                {!r.published && " · Hidden"}
              </small>
            </div>
            <div className="admin-actions">
              <button onClick={() => setEditing(r)} aria-label={`Edit ${r.title}`}>
                <Pencil size={15} /> Edit
              </button>
              <button className="danger" onClick={() => remove(r)} aria-label={`Delete ${r.title}`}>
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    );

  return (
    <section>
      <div className="admin-head">
        <h1>Events</h1>
        <button className="btn" onClick={() => setEditing(blankEvent())}>
          <Plus size={16} /> Add event
        </button>
      </div>
      <Notice msg={msg} onClose={() => setMsg("")} />
      {loading ? (
        <p className="admin-empty">Loading…</p>
      ) : (
        <>
          <h2>Upcoming</h2>
          {list(upcoming)}
          <h2>Past</h2>
          {list(past)}
          <p className="admin-hint">
            While there are no events here, the public site shows the sample events. Once you add one, only your events
            are shown.
          </p>
        </>
      )}
    </section>
  );
}

function EventForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: EventRow;
  onCancel: () => void;
  onSaved: (msg: string) => void;
}) {
  const [v, setV] = useState<EventRow>(initial);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : v.poster_url), [file, v.poster_url]);
  const set = <K extends keyof EventRow>(k: K, val: EventRow[K]) => setV((x) => ({ ...x, [k]: val }));
  const nullable = (s: string) => (s.trim() ? s.trim() : null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.title.trim()) return setError("Please add a title.");
    if (v.end_date && v.end_date < v.date) return setError("The end date is before the start date.");
    setBusy(true);
    setError("");
    try {
      let poster = v.poster_url;
      if (file) {
        poster = await uploadImage(file, "events");
        if (initial.poster_url && initial.poster_url !== poster) await removeImage(initial.poster_url);
      } else if (initial.poster_url && !v.poster_url) {
        await removeImage(initial.poster_url);
      }
      const row = {
        ...v,
        poster_url: poster,
        slug: v.slug || `${slugify(v.title)}-${v.date.slice(0, 7)}`,
        updated_at: new Date().toISOString(),
      };
      const sb = supabase();
      const { error } = v.id
        ? await sb.from("events").update(row).eq("id", v.id)
        : await sb.from("events").insert(row);
      if (error) throw error;
      onSaved(v.id ? "Event updated." : "Event added.");
    } catch (err) {
      setError(`Could not save: ${(err as Error).message}`);
      setBusy(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={save}>
      <div className="admin-head">
        <h1>{v.id ? "Edit event" : "Add event"}</h1>
        <button type="button" className="admin-link" onClick={onCancel}>
          <X size={15} /> Cancel
        </button>
      </div>
      <div className="admin-grid">
        <Field label="Title *">
          <input value={v.title} onChange={(e) => set("title", e.target.value)} required />
        </Field>
        <Field label="Programme">
          <select value={v.category} onChange={(e) => set("category", e.target.value)}>
            {programmes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date *">
          <input type="date" value={v.date} onChange={(e) => set("date", e.target.value)} required />
        </Field>
        <Field label="End date" hint="Only for events over several days">
          <input type="date" value={v.end_date ?? ""} onChange={(e) => set("end_date", nullable(e.target.value))} />
        </Field>
        <Field label="Start time *">
          <input type="time" value={v.start_time} onChange={(e) => set("start_time", e.target.value)} required />
        </Field>
        <Field label="End time">
          <input type="time" value={v.end_time ?? ""} onChange={(e) => set("end_time", nullable(e.target.value))} />
        </Field>
        <Field label="Venue">
          <select value={v.space} onChange={(e) => set("space", e.target.value)}>
            {spaces.map((s) => (
              <option key={s.id}>{s.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Whose event is it?" hint="Hirer events are listed under 'Events by hirers'">
          <select
            value={v.presented_by ?? "dasa"}
            onChange={(e) => set("presented_by", e.target.value as "dasa" | "hirer")}
          >
            <option value="dasa">DASA&apos;s own programme</option>
            <option value="hirer">Event by a hirer</option>
          </select>
        </Field>
        <Field label={v.presented_by === "hirer" ? "Organiser (hirer)" : "Presented by"}>
          <input value={v.organiser ?? ""} onChange={(e) => set("organiser", nullable(e.target.value))} />
        </Field>
      </div>
      <Field label="Short description" hint="One or two lines, shown on event cards">
        <input value={v.short_description} onChange={(e) => set("short_description", e.target.value)} maxLength={220} />
      </Field>
      <Field label="Full description" hint="Leave a blank line between paragraphs">
        <textarea rows={7} value={v.description} onChange={(e) => set("description", e.target.value)} />
      </Field>
      <div className="admin-grid">
        <Field label="Registration / ticket link">
          <input
            type="url"
            placeholder="https://"
            value={v.registration_url ?? ""}
            onChange={(e) => set("registration_url", nullable(e.target.value))}
          />
        </Field>
        <Field label="Access & audience notes">
          <input
            value={v.accessibility_notes ?? ""}
            onChange={(e) => set("accessibility_notes", nullable(e.target.value))}
          />
        </Field>
      </div>
      <div className="admin-poster">
        {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
        {preview ? <img src={preview} alt="Poster preview" /> : <span className="admin-thumb admin-thumb--lg" />}
        <div>
          <Field
            label="Poster or photo"
            hint="JPG, PNG or WebP. Resized automatically. Without one, a photo for the programme is shown."
          >
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </Field>
          {(file || v.poster_url) && (
            <button
              type="button"
              className="admin-link"
              onClick={() => {
                setFile(null);
                set("poster_url", null);
              }}
            >
              Remove poster
            </button>
          )}
        </div>
      </div>
      <label className="admin-check">
        <input type="checkbox" checked={v.published} onChange={(e) => set("published", e.target.checked)} />
        Show on the website
      </label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-head">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : v.id ? "Save changes" : "Add event"}
        </button>
      </div>
    </form>
  );
}

// --- photos (art form photos and gallery) ---------------------------------------------

type PhotoRow = { id: string; image_url: string; sort: number; credit: string | null } & Record<string, unknown>;

function PhotosAdmin({
  table,
  folder,
  textField,
  textLabel,
}: {
  table: "gallery" | "hero_slides";
  folder: string;
  textField: "caption" | "label";
  textLabel: string;
}) {
  const [rows, setRows] = useState<PhotoRow[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [credit, setCredit] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase().from(table).select("*").order("sort");
    if (error) setMsg(`Could not load: ${error.message}`);
    else setRows(data as PhotoRow[]);
  }, [table]);
  useEffect(() => {
    const t = window.setTimeout(load, 0); // load after mount
    return () => window.clearTimeout(t);
  }, [load]);

  const add = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!files?.length) return setMsg("Choose at least one photo.");
    setBusy(true);
    try {
      let sort = rows.length ? Math.max(...rows.map((r) => r.sort)) + 1 : 0;
      for (const f of Array.from(files)) {
        const url = await uploadImage(f, folder);
        const { error } = await supabase()
          .from(table)
          .insert({ image_url: url, [textField]: text.trim(), credit: credit.trim() || null, sort: sort++ });
        if (error) throw error;
      }
      setMsg(`${files.length} photo${files.length > 1 ? "s" : ""} added.`);
      setText("");
      setCredit("");
      setFiles(null);
      form.reset();
      load();
    } catch (err) {
      setMsg(`Upload failed: ${(err as Error).message}`);
    }
    setBusy(false);
  };

  const update = async (r: PhotoRow, patch: Record<string, unknown>) => {
    const { error } = await supabase().from(table).update(patch).eq("id", r.id);
    if (error) setMsg(`Could not save: ${error.message}`);
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const a = rows[i];
    const b = rows[j];
    // Swap positions; if both share a sort value, fall back to list order.
    const sa = a.sort === b.sort ? j : b.sort;
    const sb = a.sort === b.sort ? i : a.sort;
    await Promise.all([update(a, { sort: sa }), update(b, { sort: sb })]);
    load();
  };

  const remove = async (r: PhotoRow) => {
    if (!confirm("Delete this photo?")) return;
    const { error } = await supabase().from(table).delete().eq("id", r.id);
    if (error) return setMsg(`Could not delete: ${error.message}`);
    await removeImage(r.image_url);
    load();
  };

  return (
    <section>
      <div className="admin-head">
        <h1>{table === "gallery" ? "Gallery" : "Hero slides"}</h1>
      </div>
      <Notice msg={msg} onClose={() => setMsg("")} />
      <form className="admin-form admin-upload" onSubmit={add}>
        <Field label="Photos" hint="You can pick several at once. They're resized automatically.">
          <input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} />
        </Field>
        <Field label={textLabel}>
          <input value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <Field label="Photo credit">
          <input value={credit} onChange={(e) => setCredit(e.target.value)} />
        </Field>
        <button className="btn" type="submit" disabled={busy}>
          <ImagePlus size={16} /> {busy ? "Uploading…" : "Upload"}
        </button>
      </form>
      {rows.length === 0 ? (
        <p className="admin-empty">No photos yet. Until you add some, the website shows the representative photographs.</p>
      ) : (
        <ul className="admin-photos">
          {rows.map((r, i) => (
            <li key={r.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
              <img src={r.image_url} alt="" />
              <input
                aria-label={textLabel}
                defaultValue={String(r[textField] ?? "")}
                onBlur={(e) => update(r, { [textField]: e.target.value })}
              />
              <input
                aria-label="Photo credit"
                placeholder="Credit"
                defaultValue={r.credit ?? ""}
                onBlur={(e) => update(r, { credit: e.target.value || null })}
              />
              <div className="admin-actions">
                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">
                  <ArrowUp size={15} />
                </button>
                <button onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move later">
                  <ArrowDown size={15} />
                </button>
                <button className="danger" onClick={() => remove(r)} aria-label="Delete photo">
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// --- site details ---------------------------------------------------------------------

function SettingsAdmin() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase()
      .from("settings")
      .select("key,value")
      .then(({ data, error }) => {
        if (error) setMsg(`Could not load: ${error.message}`);
        else setValues(Object.fromEntries((data ?? []).map((r) => [r.key, r.value])));
      });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const rows = SETTING_KEYS.map(({ key }) => ({
      key,
      value: (values[key] ?? "").trim(),
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase().from("settings").upsert(rows);
    setBusy(false);
    setMsg(error ? `Could not save: ${error.message}` : "Saved. Visitors see the new details on their next visit.");
  };

  return (
    <form className="admin-form" onSubmit={save}>
      <div className="admin-head">
        <h1>Site details</h1>
      </div>
      <Notice msg={msg} onClose={() => setMsg("")} />
      {SETTING_KEYS.map(({ key, label, hint }) => (
        <Field key={key} label={label} hint={hint}>
          {key === "announcement" || key === "address" ? (
            <textarea
              rows={2}
              value={values[key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
            />
          ) : (
            <input value={values[key] ?? ""} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} />
          )}
        </Field>
      ))}
      <div className="admin-head">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save details"}
        </button>
      </div>
    </form>
  );
}

// --- enquiries ------------------------------------------------------------------------

type Enquiry = {
  id: string;
  kind: "main" | "event";
  name: string;
  phone: string;
  email: string;
  event_title: string | null;
  data: Record<string, unknown>;
  status: "new" | "replied" | "archived";
  created_at: string;
};

function EnquiriesAdmin() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [filter, setFilter] = useState<"new" | "replied" | "archived" | "all">("new");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    let q = supabase().from("enquiries").select("*").order("created_at", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data, error } = await q;
    if (error) setMsg(`Could not load: ${error.message}`);
    else setRows(data as Enquiry[]);
  }, [filter]);
  useEffect(() => {
    const t = window.setTimeout(load, 0); // load after mount
    return () => window.clearTimeout(t);
  }, [load]);

  const setStatus = async (r: Enquiry, status: Enquiry["status"]) => {
    const { error } = await supabase().from("enquiries").update({ status }).eq("id", r.id);
    if (error) setMsg(`Could not update: ${error.message}`);
    load();
  };
  const remove = async (r: Enquiry) => {
    if (!confirm(`Delete the enquiry from ${r.name}?`)) return;
    const { error } = await supabase().from("enquiries").delete().eq("id", r.id);
    if (error) setMsg(`Could not delete: ${error.message}`);
    load();
  };

  const labels: Record<string, string> = {
    organisation: "Organisation",
    whatsapp: "WhatsApp",
    enquiryType: "Enquiry type",
    preferredDate: "Preferred date",
    alternateDate: "Alternate date",
    eventType: "Event type",
    audience: "Expected audience",
    attendees: "Tickets / attendees",
    message: "Message",
  };

  return (
    <section>
      <div className="admin-head">
        <h1>Enquiries</h1>
        <div className="admin-filter" role="group" aria-label="Show">
          {(["new", "replied", "archived", "all"] as const).map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <Notice msg={msg} onClose={() => setMsg("")} />
      {rows.length === 0 ? (
        <p className="admin-empty">No {filter === "all" ? "" : filter} enquiries.</p>
      ) : (
        <ul className="admin-enquiries">
          {rows.map((r) => (
            <li key={r.id}>
              <header>
                <strong>{r.name}</strong>
                <small>
                  {new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} ·{" "}
                  {r.kind === "event" ? `Event: ${r.event_title}` : "General / venue hire"}
                </small>
              </header>
              <p>
                <a href={`tel:${r.phone}`}>{r.phone}</a> · <a href={`mailto:${r.email}`}>{r.email}</a>
              </p>
              <dl>
                {Object.entries(r.data)
                  .filter(([k, val]) => labels[k] && val !== "" && val !== false)
                  .map(([k, val]) => (
                    <div key={k}>
                      <dt>{labels[k]}</dt>
                      <dd>{String(val)}</dd>
                    </div>
                  ))}
              </dl>
              <div className="admin-actions">
                {r.status !== "replied" && <button onClick={() => setStatus(r, "replied")}>Mark replied</button>}
                {r.status !== "archived" && <button onClick={() => setStatus(r, "archived")}>Archive</button>}
                {r.status !== "new" && <button onClick={() => setStatus(r, "new")}>Mark new</button>}
                <button className="danger" onClick={() => remove(r)}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

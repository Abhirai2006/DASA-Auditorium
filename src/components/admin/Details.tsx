"use client";

import { useState } from "react";
import Folk from "@/components/Folk";
import { SETTING_KEYS } from "@/lib/content";
import { supabase } from "@/lib/supabase";
import { draft } from "./data";
import { Field, Notice, useLoad, type Note } from "./ui";

const GROUPS: [string, string[]][] = [
  ["A message across the top of the site", ["announcement"]],
  ["Finding DASA", ["address", "maps_url"]],
  ["Getting in touch", ["phone", "whatsapp", "email"]],
  ["Social media", ["instagram", "facebook", "youtube"]],
];
const MODE: Record<string, "tel" | "email" | "url"> = {
  phone: "tel", whatsapp: "tel", email: "email", maps_url: "url", instagram: "url", facebook: "url", youtube: "url",
};

export default function Details() {
  const [values, setValues] = useState<Record<string, string> | null>(null);
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);

  useLoad(async () => {
    const { data, error } = await supabase().from("settings").select("key,value");
    if (error) setNote({ text: `Could not load the details: ${error.message}`, bad: true });
    else setValues(Object.fromEntries((data ?? []).map((r) => [r.key, r.value])));
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!values) return;
    setBusy(true);
    const rows = SETTING_KEYS.map(({ key }) => ({ key, value: (values[key] ?? "").trim(), updated_at: new Date().toISOString() }));
    const { error } = await supabase().from("settings").upsert(rows);
    setBusy(false);
    if (!error) draft.set(false);
    setNote(error ? { text: `Could not save: ${error.message}`, bad: true } : { text: "Saved. The website shows the new details." });
  };

  // never offer an empty form over details that failed to load
  if (!values)
    return (
      <>
        <h1>Site details</h1>
        <Notice note={note} onClose={() => setNote(null)} />
        {!note && <p className="adm-lead" role="status">Loading…</p>}
      </>
    );

  const social = ["instagram", "facebook", "youtube"].filter((k) => values[k]?.trim());
  return (
    <form onSubmit={save} className="edit">
      <h1>Site details</h1>
      <Notice note={note} onClose={() => setNote(null)} />
      <div className="edit__two">
        <div className="edit__fields">
          {GROUPS.map(([title, keys]) => (
            <section key={title}>
              <h2>{title}</h2>
              {keys.map((key) => {
                const s = SETTING_KEYS.find((x) => x.key === key)!;
                const props = {
                  value: values[key] ?? "",
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                    draft.set(true);
                    setValues((v) => ({ ...v, [key]: e.target.value }));
                  },
                };
                return (
                  <Field key={key} label={s.label} hint={key === "announcement" ? "For example, a closure or a new season. Leave it empty to hide it." : undefined}>
                    {key === "announcement" || key === "address" ? <textarea rows={key === "address" ? 3 : 2} {...props} /> : <input inputMode={MODE[key]} {...props} />}
                  </Field>
                );
              })}
            </section>
          ))}
        </div>
        <aside className="edit__see" aria-label="Preview">
          <p>The sign on the wall</p>
          <div className="sign brick">
            {values.announcement?.trim() && <p className="sign__top">{values.announcement}</p>}
            <div className="sign__in">
              <strong className="painted">DASA</strong>
              <p className={values.address?.trim() ? "" : "is-empty"}>{values.address?.trim() || "Address"}</p>
              <p className={values.phone?.trim() ? "" : "is-empty"}>{values.phone?.trim() || "Phone"}</p>
              <p className={values.email?.trim() ? "" : "is-empty"}>{values.email?.trim() || "Email"}</p>
              {social.length > 0 && <p>{social.map((k) => ({ instagram: "Instagram", facebook: "Facebook", youtube: "YouTube" })[k]).join(", ")}</p>}
            </div>
            <Folk kinds={["kolata", "piper", "dancer"]} gap="#8f4a34" size={0.86} />
          </div>
        </aside>
      </div>
      <div className="edit__bar">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save details"}
        </button>
      </div>
    </form>
  );
}

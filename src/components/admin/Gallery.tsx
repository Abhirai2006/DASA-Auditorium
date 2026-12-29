"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Trash2, X } from "lucide-react";
import Folk from "@/components/Folk";
import { supabase } from "@/lib/supabase";
import { draft, removeImage, uploadImage, type PhotoRow } from "./data";
import { Drop, Notice, Remove, useLoad, type Note } from "./ui";

type Pick = { file: File; url: string; caption: string };

export default function Gallery() {
  const [rows, setRows] = useState<PhotoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [picks, setPicks] = useState<Pick[]>([]);
  const [credit, setCredit] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  const load = useLoad(async () => {
    const { data, error } = await supabase().from("gallery").select("*").order("sort");
    setLoading(false);
    if (error) setNote({ text: `Could not load the photos: ${error.message}`, bad: true });
    else setRows(data as PhotoRow[]);
  });

  const now = useRef<Pick[]>([]);
  useEffect(() => {
    now.current = picks;
    draft.set(picks.length > 0);
  }, [picks]);
  useEffect(() => () => now.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    let sort = rows.length ? Math.max(...rows.map((r) => r.sort)) + 1 : 0;
    let done = 0;
    try {
      for (const p of picks) {
        const url = await uploadImage(p.file, "gallery");
        const { error } = await supabase()
          .from("gallery")
          .insert({ image_url: url, caption: p.caption.trim(), credit: credit.trim() || null, sort: sort++ });
        if (error) {
          await removeImage(url);
          throw error;
        }
        done++;
        URL.revokeObjectURL(p.url);
        setPicks((list) => list.filter((x) => x !== p));
      }
      setCredit("");
      setNote({ text: `${done === 1 ? "The photo is" : `${done} photos are`} in the gallery.` });
    } catch (err) {
      setNote({ text: `${done ? `${done} uploaded, then it stopped` : "Could not upload"}: ${(err as Error).message}`, bad: true });
    }
    setBusy(false);
    load();
  };

  const edit = async (r: PhotoRow, patch: { caption?: string; credit?: string | null }) => {
    const { error } = await supabase().from("gallery").update(patch).eq("id", r.id);
    setNote(error ? { text: `Could not save: ${error.message}`, bad: true } : { text: "Saved." });
    if (!error) setRows((list) => list.map((x) => (x.id === r.id ? { ...x, ...patch } : x)));
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next);
    // write a position only where it changed
    const results = await Promise.all(
      next.map((r, k) => (r.sort === k ? null : supabase().from("gallery").update({ sort: k }).eq("id", r.id)))
    );
    const failed = results.find((x) => x?.error);
    if (failed?.error) setNote({ text: `Could not move it: ${failed.error.message}`, bad: true });
    load();
  };

  const remove = async (r: PhotoRow) => {
    const { error } = await supabase().from("gallery").delete().eq("id", r.id);
    if (error) return setNote({ text: `Could not delete it: ${error.message}`, bad: true });
    await removeImage(r.image_url);
    setNote({ text: "Photo deleted." });
    load();
  };

  return (
    <>
      <h1>Gallery</h1>
      <p className="adm-lead">The first photo opens large on the homepage. The rest follow in this order.</p>
      <Notice note={note} onClose={() => setNote(null)} />
      <form onSubmit={add} className="add">
        <Drop
          multiple
          label="Choose photos, or drop them here"
          hint="You can add several at once. They are resized for you."
          onFiles={(f) => setPicks((p) => [...p, ...f.map((file) => ({ file, url: URL.createObjectURL(file), caption: "" }))])}
        />
        {picks.length > 0 && (
          <>
            <ul className="pics">
              {picks.map((p) => (
                <li key={p.url}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                  <img src={p.url} alt="" />
                  <input
                    aria-label={`Caption for ${p.file.name}`}
                    placeholder="What is happening here?"
                    value={p.caption}
                    required
                    onChange={(e) => setPicks((list) => list.map((x) => (x.url === p.url ? { ...x, caption: e.target.value } : x)))}
                  />
                  <div className="adm-acts">
                    <button
                      type="button"
                      className="adm-act adm-act--quiet"
                      disabled={busy}
                      onClick={() => {
                        URL.revokeObjectURL(p.url);
                        setPicks((list) => list.filter((x) => x.url !== p.url));
                      }}
                    >
                      <X size={16} aria-hidden="true" /> Leave out
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="add__bar">
              <input aria-label="Photographer" placeholder="Photographer (optional)" value={credit} onChange={(e) => setCredit(e.target.value)} />
              <button className="btn" type="submit" disabled={busy}>
                {busy ? `Uploading, ${picks.length} to go…` : `Add ${picks.length} photo${picks.length > 1 ? "s" : ""}`}
              </button>
            </div>
          </>
        )}
      </form>
      {loading ? (
        <p className="adm-lead" role="status">Loading…</p>
      ) : rows.length === 0 ? (
        picks.length === 0 && (
          <div className="adm-none">
            <Folk kinds={["dancer", "child", "actor"]} color="#97402a" gap="#f3eee5" size={0.86} />
            <p>No photos yet. Until you add some, the website shows stock photos.</p>
          </div>
        )
      ) : (
        <ul className="pics">
          {rows.map((r, i) => (
            <li key={r.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
              <img src={r.image_url} alt={r.caption || "Photo without a caption"} />
              <input
                aria-label="Caption"
                placeholder="Caption"
                defaultValue={r.caption ?? ""}
                onBlur={(e) => e.target.value !== (r.caption ?? "") && edit(r, { caption: e.target.value })}
              />
              <input
                aria-label="Photographer"
                placeholder="Photographer"
                defaultValue={r.credit ?? ""}
                onBlur={(e) => e.target.value !== (r.credit ?? "") && edit(r, { credit: e.target.value || null })}
              />
              <div className="adm-acts">
                <button type="button" className="adm-act" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">
                  <ArrowLeft size={16} />
                </button>
                <button type="button" className="adm-act" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move later">
                  <ArrowRight size={16} />
                </button>
                <Remove what={r.caption || "this photo"} onYes={() => remove(r)}>
                  <Trash2 size={16} aria-hidden="true" /> Delete
                </Remove>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

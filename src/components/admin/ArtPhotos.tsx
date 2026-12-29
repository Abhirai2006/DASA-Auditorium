"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import Folk from "@/components/Folk";
import { ARTS } from "@/lib/arts";
import { photos } from "@/lib/photos";
import { supabase } from "@/lib/supabase";
import { removeImage, uploadImage, type PhotoRow } from "./data";
import { Drop, Notice, Remove, useLoad, type Note } from "./ui";

// The six art form screens on the homepage, each with the photo it shows now.
// A photo belongs to an art form through its label, which matches by name.

const named = (r: PhotoRow, word: string) => (r.label ?? "").trim().toLowerCase() === word.toLowerCase();

export default function ArtPhotos() {
  const [rows, setRows] = useState<PhotoRow[]>([]);
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState("");

  const load = useLoad(async () => {
    const { data, error } = await supabase().from("hero_slides").select("*").order("sort");
    if (error) setNote({ text: `Could not load the photos: ${error.message}`, bad: true });
    else setRows(data as PhotoRow[]);
  });

  const drop = async (old: PhotoRow[]) => {
    for (const r of old) {
      const { error } = await supabase().from("hero_slides").delete().eq("id", r.id);
      if (error) throw error;
      await removeImage(r.image_url);
    }
  };

  const replace = async (word: string, file: File) => {
    setBusy(word);
    try {
      const url = await uploadImage(file, "hero");
      const { error } = await supabase()
        .from("hero_slides")
        .insert({ image_url: url, label: word, credit: null, sort: ARTS.findIndex((a) => a.word === word) });
      if (error) {
        await removeImage(url);
        throw error;
      }
      // the earlier photo goes only once the new one is in place
      await drop(rows.filter((r) => named(r, word)));
      setNote({ text: `The new ${word} photo is on the website.` });
    } catch (err) {
      setNote({ text: `Could not change the photo: ${(err as Error).message}`, bad: true });
    }
    setBusy("");
    load();
  };

  const clear = async (list: PhotoRow[], text: string) => {
    try {
      await drop(list);
      setNote({ text });
    } catch (err) {
      setNote({ text: `Could not delete it: ${(err as Error).message}`, bad: true });
    }
    load();
  };

  const stray = rows.filter((r) => !ARTS.some((a) => named(r, a.word)));

  return (
    <>
      <h1>Art form photos</h1>
      <p className="adm-lead">These six fill the screen on the homepage. Portrait photos, taller than they are wide, look best.</p>
      <Notice note={note} onClose={() => setNote(null)} />
      <ul className="arts6">
        {ARTS.map((a) => {
          const mine = rows.filter((r) => named(r, a.word));
          return (
            <li key={a.id} style={{ background: a.bg, color: a.ink }}>
              <h2>{a.word}</h2>
              <div className="arts6__pic">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote or pre-sized */}
                <img src={mine[0]?.image_url ?? photos[a.photo].src} alt={`Current ${a.word} photo`} />
                <Folk kinds={[a.kind]} gap={a.bg} size={0.88} />
              </div>
              <p>{busy === a.word ? "Uploading…" : mine.length ? "DASA's photo" : "Stock photo for now"}</p>
              <div className="arts6__go">
                <Drop label={`${mine.length ? "Change" : "Add"} the ${a.word} photo`} onFiles={([f]) => replace(a.word, f)} />
                {mine.length > 0 && (
                  <Remove what={`the ${a.word} photo`} onYes={() => clear(mine, `The stock photo is back for ${a.word}.`)}>
                    <Trash2 size={16} aria-hidden="true" /> Delete
                  </Remove>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {stray.length > 0 && (
        <section className="stray">
          <h2>Not shown on the website</h2>
          <p className="adm-quiet">These were uploaded without one of the six names. Add them again above, or delete them.</p>
          <ul className="pics">
            {stray.map((r) => (
              <li key={r.id}>
                {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                <img src={r.image_url} alt={r.label || "Photo without a name"} />
                <div className="adm-acts">
                  <Remove what="this photo" onYes={() => clear([r], "Photo deleted.")}>
                    <Trash2 size={16} aria-hidden="true" /> Delete
                  </Remove>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import Folk from "@/components/Folk";
import { drawFigure, type Kind } from "@/lib/folk";
import { sheet } from "@/lib/useFrame";

// Small pieces shared by the admin screens.

/** A painted figure standing still. Cheap enough to use in long lists. */
export function Still({ kind, color, gap, className = "" }: { kind: Kind; color: string; gap: string; className?: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = cv.current;
    if (!el) return;
    const draw = () => {
      const { c, w, h } = sheet(el);
      const s = Math.min(h * 0.86, w * 0.95);
      drawFigure(c, kind, 0.4, { x: w / 2, y: h - 2, size: s, color, gap });
    };
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [kind, color, gap]);
  return <canvas ref={cv} className={`still ${className}`} aria-hidden="true" />;
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** What just happened. Good news leaves by itself; a problem stays until it is closed. */
export type Note = { text: string; bad?: boolean } | null;

export function Notice({ note, onClose }: { note: Note; onClose: () => void }) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!note || note.bad) return;
    const t = window.setTimeout(() => close.current(), 6000);
    return () => window.clearTimeout(t);
  }, [note]);
  return (
    <div className="adm-note-area" role={note?.bad ? "alert" : "status"}>
      {note && (
        <div className={`adm-note ${note.bad ? "is-bad" : ""}`}>
          {!note.bad && <Folk className="adm-note__folk" kinds={["kolata", "dancer", "child"]} size={0.86} speed={1.1} gap="#22140d" />}
          <p>{note.text}</p>
          <button type="button" onClick={onClose} aria-label="Close message">
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

/** Delete, with the question asked in place. */
export function Remove({ what, onYes, children }: { what: string; onYes: () => void; children: React.ReactNode }) {
  const [ask, setAsk] = useState(false);
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ask) keep.current?.focus();
  }, [ask]);
  if (!ask)
    return (
      <button type="button" className="adm-act adm-act--quiet" onClick={() => setAsk(true)} aria-label={`Delete ${what}`}>
        {children}
      </button>
    );
  return (
    <span className="adm-sure" role="group" aria-label={`Delete ${what}?`}>
      <button type="button" ref={keep} className="adm-act" onClick={() => setAsk(false)}>
        Keep
      </button>
      <button type="button" className="adm-act adm-act--bad" onClick={onYes}>
        Delete for good
      </button>
    </span>
  );
}

/** Choose photos, or drop them here. */
export function Drop({ label, hint, multiple, onFiles }: { label: string; hint?: string; multiple?: boolean; onFiles: (f: File[]) => void }) {
  const [over, setOver] = useState(false);
  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []).filter((f) => f.type.startsWith("image/"));
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };
  return (
    <label
      className={`adm-drop ${over ? "is-over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files);
      }}
    >
      <ImagePlus size={22} aria-hidden="true" />
      <span>{label}</span>
      {hint && <small>{hint}</small>}
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={(e) => {
          take(e.target.files);
          e.target.value = "";
        }}
      />
    </label>
  );
}

/** Load once after the screen opens, and again whenever the returned function is called. */
export function useLoad(load: () => Promise<void>) {
  const fn = useRef(load);
  useEffect(() => {
    fn.current = load;
  });
  const again = useCallback(() => fn.current(), []);
  useEffect(() => {
    const t = window.setTimeout(again, 0);
    return () => window.clearTimeout(t);
  }, [again]);
  return again;
}

"use client";

import { useRef, useState } from "react";
import { ArchMark } from "@/components/BrandMark";
import { drawFigure, type Kind } from "@/lib/folk";
import { supabase } from "@/lib/supabase";
import { lerp, sheet, useFrame } from "@/lib/useFrame";

// The way in: DASA's brick wall, with the figures waiting on it. They look away
// while a password is typed, and shake their heads if it is wrong.

type Mood = "wait" | "away" | "no";
const CAST: Kind[] = ["kolata", "drummer", "dancer", "yaksha", "piper", "actor"];

function Cast({ mood }: { mood: Mood }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const look = useRef(0);
  const back = useRef(1);
  useFrame(box, ({ t, dt }) => {
    if (!cv.current) return;
    const { c, w, h } = sheet(cv.current);
    const n = w < 620 ? 4 : CAST.length;
    const s = Math.min(h * 0.8, (w / n) * 0.95);
    look.current = lerp(look.current, mood === "no" ? Math.sin(t * 17) : 0, mood === "no" ? 0.5 : 0.12);
    // turning round: the figure narrows to nothing, then opens the other way
    back.current = lerp(back.current, mood === "away" ? -1 : 1, Math.min(1, dt * 9));
    CAST.slice(0, n).forEach((k, i) => {
      c.save();
      c.translate(((i + 0.5) / n) * w, h - 4);
      const turn = back.current;
      c.scale(Math.sign(turn || 1) * Math.max(0.06, Math.abs(turn)), 1);
      drawFigure(c, k, t * (mood === "away" ? 0.25 : 0.55) + i * 0.4, {
        x: 0, y: 0, size: s, color: "#f7ecdd", gap: "#8f4a34", look: look.current * 1.4 + (mood === "away" ? 1 : 0),
      });
      c.restore();
    });
  });
  return (
    <div ref={box} className="gate__cast painted" aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}

export function Gate({ mood = "wait", children }: { mood?: Mood; children: React.ReactNode }) {
  return (
    <main id="main" className="gate brick">
      <div className="gate__sun" aria-hidden="true" />
      <div className="gate__leaves" aria-hidden="true" />
      <div className="gate__in">
        <div className="gate__card">{children}</div>
      </div>
      <Cast mood={mood} />
      <div className="gate__band painted" aria-hidden="true" />
    </main>
  );
}

export default function Login({ onEnter }: { onEnter: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState<Mood>("wait");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    onEnter();
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (!error) return;
    setError(
      error.status === 400
        ? "That email and password don't match. Please try again."
        : "Could not sign in just now. Check your internet connection and try again."
    );
    setMood("no");
    window.setTimeout(() => setMood((m) => (m === "no" ? "wait" : m)), 1300);
  };
  return (
    <Gate mood={mood}>
      <form onSubmit={submit}>
        <ArchMark className="gate__mark" />
        <h1>Backstage at DASA</h1>
        <p>Sign in to look after the events, photos and enquiries.</p>
        <label className="adm-field">
          <span>Email</span>
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onFocus={() => setMood("away")}
            onBlur={() => setMood((m) => (m === "away" ? "wait" : m))}
            onChange={(e) => {
              setPassword(e.target.value);
              setMood("away");
            }}
          />
        </label>
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Opening…" : "Sign in"}
        </button>
      </form>
    </Gate>
  );
}

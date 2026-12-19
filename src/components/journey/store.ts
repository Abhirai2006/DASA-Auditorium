// Shared, non-React state for the scroll journey. The 3D scene and the HTML
// overlay both read it every frame, so it lives outside React to avoid re-renders.

export const journey = {
  /** Raw scroll progress through the journey section, 0 → 1. */
  target: 0,
  /** Smoothed progress the camera actually follows. */
  progress: 0,
  /** Pointer position, -1 → 1, for a gentle look-around. */
  pointer: { x: 0, y: 0 },
};

export type Chapter = { id: string; label: string; at: number };

// Where each chapter starts along the journey (used by the side progress rail).
export const chapters: Chapter[] = [
  { id: "outside", label: "Outside", at: 0 },
  { id: "doors", label: "The doors", at: 0.24 },
  { id: "foyer", label: "Foyer", at: 0.4 },
  { id: "hall", label: "The hall", at: 0.56 },
  { id: "stage", label: "Stage", at: 0.8 },
];

export type Caption = {
  from: number;
  to: number;
  eyebrow?: string;
  title: string;
  body?: string;
  align?: "left" | "right" | "center";
};

// Copy follows the content pack. Times are fractions of the journey.
export const captions: Caption[] = [
  {
    from: 0.1,
    to: 0.22,
    eyebrow: "Dharwad, Karnataka",
    title: "More than a venue.",
    body: "A cultural institution, a platform for opportunity and a catalyst for community development.",
    align: "left",
  },
  {
    from: 0.25,
    to: 0.37,
    eyebrow: "Step inside",
    title: "Every art form, under one roof.",
    body: "Music, dance, theatre, storytelling, talks, exhibitions and workshops.",
    align: "right",
  },
  {
    from: 0.41,
    to: 0.53,
    eyebrow: "Legacy",
    title: "In honour of Dr. Annajirao Sirur.",
    body: "A physician who made Dharwad his home in 1912, remembered for his generosity.",
    align: "left",
  },
  {
    from: 0.57,
    to: 0.7,
    eyebrow: "The hall",
    title: "Around 400 seats, close to the stage.",
    body: "Alongside an open-air amphitheatre, a rehearsal room, a conference room and an exhibition space.",
    align: "right",
  },
  {
    from: 0.73,
    to: 0.83,
    title: "The auditorium is the space.",
    align: "center",
  },
];

/** 0 → 1 → 0 envelope for a caption, with soft edges. */
export function captionOpacity(p: number, from: number, to: number, fade = 0.025) {
  if (p < from - fade || p > to + fade) return 0;
  const a = Math.min(1, (p - (from - fade)) / fade);
  const b = Math.min(1, (to + fade - p) / fade);
  return Math.max(0, Math.min(a, b));
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Remap p from [a, b] to [0, 1], clamped. */
export const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);

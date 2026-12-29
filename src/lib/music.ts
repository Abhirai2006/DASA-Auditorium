// The site's background music: a tanpura drone with a few slow bansuri notes.
// It is off until the visitor presses the button, it is fetched only then, and
// the choice is not stored, so every visit starts quiet.
type State = "off" | "loading" | "on";

const LENGTH = 96; // seconds in one round; the file runs a little past it
const LEVEL = 0.6;

let state: State = "off";
const heard = new Set<() => void>();
let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let ready: Promise<void> | null = null;
let rest = 0;
let back = 0;

const set = (s: State) => {
  state = s;
  heard.forEach((f) => f());
};
export const subscribe = (f: () => void) => {
  heard.add(f);
  return () => void heard.delete(f);
};
export const musicState = () => state;
export const quiet = (): State => "off";

function to(level: number, seconds: number) {
  if (!ctx || !gain) return;
  const t = ctx.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(gain.gain.value, t);
  gain.gain.linearRampToValueAtTime(level, t + seconds);
}

async function prepare(c: AudioContext) {
  const r = await fetch("/sounds/raga.mp3");
  if (!r.ok) throw new Error(String(r.status));
  const src = c.createBufferSource();
  src.buffer = await c.decodeAudioData(await r.arrayBuffer());
  src.loop = true;
  // both points sit inside the audio, so the join lands on identical sound
  src.loopStart = 0.6;
  src.loopEnd = 0.6 + LENGTH;
  gain = c.createGain();
  gain.gain.value = 0;
  src.connect(gain).connect(c.destination);
  src.start(0, 0.6);
}

/** Silence completely while the visitor is in another tab, and come back softly. */
function onVisibility() {
  if (!ctx || state !== "on") return;
  window.clearTimeout(rest);
  if (document.hidden) {
    to(0, 0.3);
    rest = window.setTimeout(() => void ctx?.suspend(), 350);
  } else {
    void ctx.resume().then(() => to(LEVEL, 1.6));
  }
}

export async function toggleMusic() {
  window.clearTimeout(rest);
  window.clearTimeout(back);
  if (state !== "off") {
    set("off");
    to(0, 0.7);
    rest = window.setTimeout(() => void ctx?.suspend(), 800);
    return;
  }
  set("loading");
  try {
    if (!ctx) {
      ctx = new AudioContext();
      document.addEventListener("visibilitychange", onVisibility);
    }
    void ctx.resume();
    ready ??= prepare(ctx);
    await ready;
    if (musicState() !== "loading") return; // pressed again while it was loading
    set("on");
    to(LEVEL, 2.6);
  } catch {
    ready = null;
    if (musicState() === "loading") set("off");
  }
}

/** Step back while a figure plays, then return. */
export function duck(seconds: number) {
  if (state !== "on") return;
  window.clearTimeout(back);
  to(LEVEL * 0.18, 0.12);
  back = window.setTimeout(() => {
    if (state === "on" && !document.hidden) to(LEVEL, 1.8);
  }, Math.max(300, seconds * 1000 - 250));
}

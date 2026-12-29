// Real recordings, one for each art. Nothing plays until a visitor taps a
// figure. All are CC0 from freesound.org; the list is in public/sounds/CREDITS.md.
import type { Kind } from "./folk";
import { duck } from "./music";

const CLIPS: Record<Kind, string[]> = {
  dancer: ["dance"], // spoken solkattu, with ankle bells
  drummer: ["dhol"],
  piper: ["shanai"],
  yaksha: ["maddale"],
  kolata: ["kolata"], // dandiya sticks
  child: ["children"],
  potter: ["potter"], // a turning wheel and an udu, the clay-pot drum
  sitar: ["sitar-1", "sitar-2", "sitar-3"],
  actor: ["applause"],
  puppeteer: ["applause"],
  reader: ["veena"],
  walker: ["bells"],
  lamp: ["veena"],
  mother: ["veena"],
  doctor: ["bells"],
  patient: ["bells"],
  sawyer: ["kolata"],
};

const files = new Map<string, Promise<ArrayBuffer>>();
const ready = new Map<string, AudioBuffer>();
const turn = new Map<Kind, number>();
let ctx: AudioContext | null = null;
let now: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
let ask = 0;

function load(name: string) {
  let f = files.get(name);
  if (!f) {
    f = fetch(`/sounds/${name}.mp3`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.arrayBuffer();
    });
    f.catch(() => files.delete(name));
    files.set(name, f);
  }
  return f;
}

/** Fetch the clips for these figures ahead of time, so the first tap answers at once. */
export function warm(kinds: Kind[]) {
  const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (net?.saveData) return;
  for (const k of new Set(kinds)) for (const c of CLIPS[k]) load(c).catch(() => {});
}

export async function play(kind: Kind) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const list = CLIPS[kind];
    const i = turn.get(kind) ?? 0;
    turn.set(kind, i + 1);
    const name = list[i % list.length];
    const mine = ++ask;
    const asked = performance.now();
    let buf = ready.get(name);
    if (!buf) {
      buf = await ctx.decodeAudioData((await load(name)).slice(0));
      ready.set(name, buf);
      // another figure was tapped meanwhile, or the moment has passed
      if (mine !== ask || performance.now() - asked > 1200) return;
    }
    // one voice at a time: the last sound steps back as the next begins
    if (now) {
      now.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
      now.src.stop(ctx.currentTime + 0.4);
    }
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buf;
    gain.gain.value = 0.85;
    src.connect(gain).connect(ctx.destination);
    src.start();
    duck(buf.duration);
    now = { src, gain };
    src.onended = () => {
      if (now?.src === src) now = null;
    };
  } catch {
    // No sound on this device: the figure still jumps.
  }
}

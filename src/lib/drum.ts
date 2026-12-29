// Short percussion and plucked sounds made in the browser. Nothing plays until
// a visitor taps a painted figure.
import type { Kind } from "./folk";

let ctx: AudioContext | null = null;
let out: GainNode | null = null;

function boot() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.5;
    const comp = ctx.createDynamicsCompressor();
    // a small wooden room
    const len = Math.floor(ctx.sampleRate * 0.9);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4.5);
    }
    const room = ctx.createConvolver();
    room.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    out.connect(comp);
    out.connect(room).connect(wet).connect(comp);
    comp.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { a: ctx, o: out! };
}

function env(a: AudioContext, at: number, peak: number, decay: number) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  return g;
}

/** Struck skin: a falling tone with quieter, inharmonic partials and a click of noise. */
function skin(a: AudioContext, o: AudioNode, at: number, f: number, decay: number, drop = 1.6, vol = 0.9) {
  [1, 1.59, 2.14, 2.65].forEach((r, i) => {
    const osc = a.createOscillator();
    osc.frequency.setValueAtTime(f * r * drop, at);
    osc.frequency.exponentialRampToValueAtTime(f * r, at + 0.05);
    const g = env(a, at, vol / (1 + i * 2.2), decay / (1 + i * 0.8));
    osc.connect(g).connect(o);
    osc.start(at);
    osc.stop(at + decay + 0.05);
  });
  const n = a.createBufferSource();
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * 0.05), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  n.buffer = buf;
  const lp = a.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = f * 9;
  n.connect(lp).connect(env(a, at, vol * 0.35, 0.045)).connect(o);
  n.start(at);
}

/** Plucked string (Karplus-Strong), rendered once per note. */
function pluck(a: AudioContext, o: AudioNode, at: number, f: number, vol = 0.5) {
  const sr = a.sampleRate;
  const N = Math.round(sr / f);
  const buf = a.createBuffer(1, sr * 2, sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
  for (let i = N; i < d.length; i++) d[i] = 0.4985 * (d[i - N] + d[i - N + 1 < 0 ? 0 : i - N + 1]);
  const s = a.createBufferSource();
  s.buffer = buf;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 1.9);
  s.connect(g).connect(o);
  s.start(at);
}

function pipe(a: AudioContext, o: AudioNode, at: number, f: number, len: number) {
  const osc = a.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(f * 0.97, at);
  osc.frequency.linearRampToValueAtTime(f, at + 0.07);
  const g = a.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(0.2, at + 0.05);
  g.gain.setValueAtTime(0.2, at + len * 0.7);
  g.gain.linearRampToValueAtTime(0, at + len);
  osc.connect(g).connect(o);
  osc.start(at);
  osc.stop(at + len + 0.02);
}

const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2]; // five notes and the octave: any order sounds fine
let step = 0;

export function play(kind: Kind) {
  try {
    const { a, o } = boot();
    const at = a.currentTime + 0.01;
    const note = SCALE[step++ % SCALE.length];
    if (kind === "drummer") {
      skin(a, o, at, 72, 0.6);
      skin(a, o, at + 0.18, 150, 0.25, 1.2, 0.5);
      skin(a, o, at + 0.3, 150, 0.22, 1.2, 0.45);
    } else if (kind === "yaksha") {
      skin(a, o, at, 88, 0.5);
      skin(a, o, at + 0.22, 88, 0.4);
    } else if (kind === "sitar" || kind === "mother" || kind === "reader") {
      pluck(a, o, at, 196 * note);
      pluck(a, o, at + 0.13, 196 * SCALE[(step + 1) % SCALE.length], 0.3);
    } else if (kind === "piper") {
      pipe(a, o, at, 392 * note, 0.26);
      pipe(a, o, at + 0.24, 392 * SCALE[(step + 2) % SCALE.length], 0.42);
    } else if (kind === "kolata") {
      skin(a, o, at, 820, 0.06, 1.05, 0.4);
      skin(a, o, at + 0.16, 960, 0.05, 1.05, 0.35);
    } else {
      skin(a, o, at, 210 * note, 0.32, 1.15, 0.6);
    }
  } catch {
    // No audio on this device: the figure still jumps.
  }
}

// Optional soundscape built around one real recording (no synthesised tones).
// Off by default; only starts after the visitor switches it on.
//
// The recording is treated as if it were playing inside the hall:
//   - on the plaza it is faint and muffled, as if heard through closed doors
//   - as the doors open and you walk in, the muffling lifts and it grows
//   - by the time the curtain rises it is fully present

/** The recording used, and its credit. Set to null to hide the sound toggle. */
export const AMBIENCE: { urls: string[]; credit: string } | null = null;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export class JourneySound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private level!: GainNode;
  private muffle!: BiquadFilterNode;
  private source: AudioBufferSourceNode | null = null;
  private buffer: AudioBuffer | null = null;

  get running() {
    return this.ctx?.state === "running";
  }

  async start() {
    if (!AMBIENCE) return;
    if (!this.ctx) {
      const ctx = new AudioContext();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.level = ctx.createGain();
      this.level.gain.value = 0.3;
      this.muffle = ctx.createBiquadFilter();
      this.muffle.type = "lowpass";
      this.muffle.Q.value = 0.5;
      this.muffle.frequency.value = 500;
      this.muffle.connect(this.level).connect(this.master).connect(ctx.destination);
    }
    await this.ctx.resume();
    if (!this.buffer) this.buffer = await this.load();
    if (!this.source && this.buffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.buffer;
      src.loop = true;
      src.connect(this.muffle);
      src.start();
      this.source = src;
    }
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(1, now, 0.6);
  }

  async stop() {
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    window.setTimeout(() => this.ctx?.suspend(), 1200);
  }

  /** Call every frame with journey progress (0 → 1). */
  update(p: number) {
    if (!this.running) return;
    const now = this.ctx!.currentTime;
    // Doors open around 0.26–0.34; inside the hall from about 0.56; curtain at 0.83.
    const doors = clamp01((p - 0.24) / 0.12);
    const inside = clamp01((p - 0.4) / 0.25);
    const curtain = clamp01((p - 0.8) / 0.12);
    const cutoff = lerp(lerp(450, 2200, doors), 16000, inside);
    const gain = lerp(lerp(0.22, 0.45, doors), 0.75, inside) + 0.2 * curtain;
    this.muffle.frequency.setTargetAtTime(cutoff, now, 0.25);
    this.level.gain.setTargetAtTime(gain, now, 0.25);
  }

  private async load() {
    for (const url of AMBIENCE!.urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        return await this.ctx!.decodeAudioData(await res.arrayBuffer());
      } catch {
        // try the next format
      }
    }
    return null;
  }
}

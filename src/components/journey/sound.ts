// Optional soundscape, generated live with the Web Audio API (no audio files,
// no licensing). Off by default; only starts after the visitor switches it on.
//   - a tanpura-like drone (Pa, Sa, Sa, low Sa), louder as you enter the hall
//   - soft outdoor room tone on the plaza
//   - a door thud when the doors open, and a curtain sweep when it rises

const SA = 130.81; // C3
const STRINGS = [SA * 0.75, SA, SA, SA / 2]; // Pa, Sa, Sa, low Sa
const PLUCK_GAP = 0.95; // seconds between plucks

export class JourneySound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private drone!: GainNode;
  private room!: GainNode;
  private timer = 0;
  private nextPluck = 0;
  private stringIndex = 0;
  private lastProgress = 0;
  private shaper!: WaveShaperNode;

  get running() {
    return this.ctx?.state === "running";
  }

  async start() {
    if (!this.ctx) this.build();
    await this.ctx!.resume();
    const now = this.ctx!.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0.9, now, 0.4);
    this.nextPluck = now + 0.1;
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.schedule(), 120);
  }

  async stop() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(0, now, 0.25);
    window.clearInterval(this.timer);
    window.setTimeout(() => this.ctx?.suspend(), 900);
  }

  /** Call every frame with journey progress (0 → 1). */
  update(p: number) {
    if (!this.running) {
      this.lastProgress = p;
      return;
    }
    const now = this.ctx!.currentTime;
    // Drone swells from the doors into the hall; room tone fades as you go in.
    const droneLevel = 0.18 + 0.55 * Math.min(1, Math.max(0, (p - 0.2) / 0.5));
    const roomLevel = 0.5 * (1 - Math.min(1, Math.max(0, (p - 0.25) / 0.2)));
    this.drone.gain.setTargetAtTime(droneLevel, now, 0.3);
    this.room.gain.setTargetAtTime(roomLevel, now, 0.3);

    const crossed = (at: number) => this.lastProgress < at && p >= at;
    if (crossed(0.27)) this.door();
    if (crossed(0.84)) this.curtain();
    this.lastProgress = p;
  }

  private build() {
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;

    // Gentle room reverb from a generated impulse.
    const verb = ctx.createConvolver();
    verb.buffer = this.impulse(2.8);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    verb.connect(wet).connect(this.master);
    this.master.connect(ctx.destination);

    this.drone = ctx.createGain();
    this.drone.gain.value = 0.18;
    this.drone.connect(this.master);
    this.drone.connect(verb);

    // Slight buzz, like a tanpura's jawari bridge.
    this.shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1;
      curve[i] = Math.tanh(2.2 * x);
    }
    this.shaper.curve = curve;
    this.shaper.connect(this.drone);

    // Outdoor room tone: soft brown noise.
    this.room = ctx.createGain();
    this.room.gain.value = 0.5;
    const noise = ctx.createBufferSource();
    noise.buffer = this.brownNoise(4);
    noise.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;
    const roomLevel = ctx.createGain();
    roomLevel.gain.value = 0.12;
    noise.connect(lp).connect(roomLevel).connect(this.room).connect(this.master);
    noise.start();
  }

  private schedule() {
    const ctx = this.ctx!;
    while (this.nextPluck < ctx.currentTime + 0.4) {
      this.pluck(STRINGS[this.stringIndex], this.nextPluck);
      this.stringIndex = (this.stringIndex + 1) % STRINGS.length;
      this.nextPluck += PLUCK_GAP * (this.stringIndex === 0 ? 1.25 : 1);
    }
  }

  private pluck(freq: number, t: number) {
    const ctx = this.ctx!;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 4.2);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 2;
    filter.frequency.setValueAtTime(3200, t);
    filter.frequency.exponentialRampToValueAtTime(700, t + 3);

    [0, 2.5].forEach((detune) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      o.detune.value = detune;
      o.connect(filter);
      o.start(t);
      o.stop(t + 4.3);
    });
    filter.connect(env).connect(this.shaper);
  }

  private door() {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 1);
  }

  private curtain() {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.brownNoise(3);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 2.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    src.connect(bp).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + 3);
  }

  private brownNoise(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      d[i] = last * 3.5;
    }
    return buf;
  }

  private impulse(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
    }
    return buf;
  }
}

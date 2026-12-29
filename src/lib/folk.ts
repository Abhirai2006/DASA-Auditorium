// Folk figures in the manner of the white paintings on DASA's façade: two
// triangles for a body, a round head, thin limbs. Every figure is a small
// skeleton, so it can dance, drum, walk and sit. Original drawings, no images.
//
// Units: a standing figure is about 100 tall. (0,0) is the ground between its
// feet and y goes up as it gets smaller, as on a canvas.

export type Kind =
  | "dancer" | "drummer" | "piper" | "yaksha" | "kolata" | "child" | "potter" | "sitar"
  | "puppeteer" | "actor" | "reader" | "walker" | "lamp" | "doctor" | "patient" | "sawyer" | "mother";

type C = CanvasRenderingContext2D;
type V = readonly [number, number];

const TAU = Math.PI * 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: V, b: V, t: number): V => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
/** 0..1..0 with soft ends: used to swap arms on the beat. */
const swing = (x: number) => 0.5 - 0.5 * Math.cos(x);
const ease = (x: number) => x * x * (3 - 2 * x);
const hold = (x: number) => ease(Math.min(1, Math.max(0, swing(x) * 1.7 - 0.35)));

function line(c: C, ...p: V[]) {
  c.beginPath();
  c.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
  c.stroke();
}
function poly(c: C, ...p: V[]) {
  c.beginPath();
  c.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
  c.closePath();
  c.fill();
  c.stroke();
}
function dot(c: C, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
function ring(c: C, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
}
/** Two-bone leg from hip a to foot b; `bend` (1 or -1) is the side the knee points to. */
function leg(c: C, a: V, b: V, len: number, bend: number) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const full = Math.hypot(dx, dy) || 0.01;
  const d = Math.min(full, len * 1.99);
  const end: V = [a[0] + (dx / full) * d, a[1] + (dy / full) * d];
  const h = Math.sqrt(Math.max(0, len * len - (d / 2) ** 2)) * bend;
  const j: V = [(a[0] + end[0]) / 2 - (dy / full) * h, (a[1] + end[1]) / 2 + (dx / full) * h];
  line(c, a, j, end);
  return end;
}

/**
 * Arms are always two bones of fixed length, given as two angles in degrees:
 * the upper arm and the forearm. 0 hangs straight down, 90 points away from the
 * body, 180 points up. Both sides use the same numbers, so poses mirror.
 */
type Arm = [number, number];
const UPPER = 15.5;
const FORE = 15;
const RAD = Math.PI / 180;
const mixA = (a: Arm, b: Arm, t: number): Arm => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

function armPoints(s: V, a: Arm, side: number): [V, V] {
  const e: V = [s[0] + Math.sin(a[0] * RAD) * UPPER * side, s[1] + Math.cos(a[0] * RAD) * UPPER];
  return [e, [e[0] + Math.sin(a[1] * RAD) * FORE * side, e[1] + Math.cos(a[1] * RAD) * FORE]];
}
/** Angles that bring the hand from shoulder s to target h, with the elbow falling to one side. */
function reach(s: V, h: V, side: number, bend: number): Arm {
  const x = (h[0] - s[0]) * side;
  const y = h[1] - s[1];
  const d = Math.min(Math.max(Math.hypot(x, y), 4), (UPPER + FORE) * 0.985);
  const to = Math.atan2(x, y) / RAD;
  const off = Math.acos((UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d)) / RAD;
  let a = to + off * bend;
  const ex = Math.sin(a * RAD) * UPPER;
  const ey = Math.cos(a * RAD) * UPPER;
  const k = d / (Math.hypot(x, y) || 1);
  let b = Math.atan2(x * k - ex, y * k - ey) / RAD;
  if (a < -90) a += 360;
  while (b - a > 180) b -= 360;
  while (b - a < -180) b += 360;
  return [a, b];
}

type Pose = {
  sway: number; bob: number; lean: number; tilt: number;
  armL: Arm; armR: Arm;
  footL: V; footR: V;
  sit?: number; // drop of the hips when seated
  skirt: number; // half width at the hem
};

/** Arms that hold nothing, and so may swing when the figure walks. */
const FREE: Record<Kind, string> = {
  dancer: "LR", drummer: "", piper: "", yaksha: "LR", kolata: "LR", child: "LR", potter: "", sitar: "", puppeteer: "",
  actor: "L", reader: "", walker: "L", lamp: "L", doctor: "R", patient: "", sawyer: "", mother: "LR",
};

/** Feet of a figure walking to the right: the lifted foot swings forward, the other carries it. */
function walkFeet(ph: number, stride = 11, lift = 8): [V, V] {
  const f = (p: number): V => [Math.cos(p) * stride, -Math.max(0, -Math.sin(p)) * lift];
  return [f(ph), f(ph + Math.PI)];
}

const shoulders = (p: Pose): [V, V] => {
  const y = -76 + p.bob + (p.sit ?? 0);
  return [[p.lean - 11, y], [p.lean + 11, y]];
};
const headAt = (p: Pose): V => [p.lean * 1.2 + p.tilt * 4, -89 + p.bob + (p.sit ?? 0)];
const PIPE = (t: number) => 0.3 + Math.sin((t * TAU) / 4) * 0.14;
const POT = 27;

function pose(kind: Kind, t: number): Pose {
  const b = t * TAU; // one beat per second at t in seconds
  const p: Pose = {
    sway: 0, bob: 0, lean: 0, tilt: 0, armL: [24, 12], armR: [24, 12], footL: [-7, 0], footR: [7, 0], skirt: 13,
  };
  /** Bring both hands to points in space (after lean, bob and sit are set). */
  const hands = (l: V, r: V, bl: number, br: number) => {
    const [sl, sr] = shoulders(p);
    p.armL = reach(sl, l, -1, bl);
    p.armR = reach(sr, r, 1, br);
  };
  const up: Arm = [122, 186];
  const hip: Arm = [44, -58];
  switch (kind) {
    case "dancer": {
      const s = hold(b / 4);
      p.sway = Math.sin(b / 2) * 4;
      p.bob = -Math.abs(Math.sin(b / 2)) * 4;
      p.lean = Math.sin(b / 4) * 4;
      p.tilt = Math.sin(b / 2) * 0.22;
      const w = Math.sin(b) * 9;
      p.armR = mixA(hip, [up[0], up[1] + w], s);
      p.armL = mixA([up[0], up[1] + w], hip, s);
      p.footL = [-8, -Math.max(0, Math.sin(b / 2)) * 10];
      p.footR = [8, -Math.max(0, -Math.sin(b / 2)) * 10];
      p.skirt = 15;
      break;
    }
    case "drummer": {
      p.bob = -Math.abs(Math.sin(b)) * 3;
      p.lean = 2 + Math.sin(b / 2) * 2;
      p.tilt = Math.sin(b) * 0.16;
      // each hand lifts and falls on its own beat; the sticks land on the skin
      const r = Math.pow(Math.max(0, Math.sin(b)), 0.7);
      const l = Math.pow(Math.max(0, -Math.sin(b)), 0.7);
      hands([mix(9, 3, l) + p.lean, mix(-59, -72, l) + p.bob], [mix(33, 37, r) + p.lean, mix(-59, -80, r) + p.bob], -1, -1);
      p.footL = [-10, -Math.max(0, Math.sin(b / 2)) * 7];
      p.footR = [8, -Math.max(0, -Math.sin(b / 2)) * 7];
      p.skirt = 10;
      break;
    }
    case "piper": {
      p.sway = Math.sin(b / 4) * 3;
      p.lean = -2 + Math.sin(b / 4) * 4;
      p.bob = -Math.abs(Math.sin(b / 2)) * 2;
      const h = headAt(p);
      const a = PIPE(t);
      const on = (d: number): V => [h[0] + 6 + Math.cos(a) * d, h[1] + 2 + Math.sin(a) * d + 1.5];
      hands(on(8), on(17 + Math.sin(b / 2) * 1.2), -1, -1);
      p.skirt = 11;
      break;
    }
    case "yaksha": {
      const s = Math.sin(b / 2);
      p.bob = -Math.abs(s) * 5;
      p.lean = Math.sin(b / 4) * 5;
      p.tilt = Math.sin(b) * 0.1;
      p.armR = [84 + s * 16, 152 + s * 30];
      p.armL = [84 - s * 16, 152 - s * 30];
      p.footL = [-13, -Math.max(0, s) * 13];
      p.footR = [13, -Math.max(0, -s) * 13];
      p.skirt = 19;
      break;
    }
    case "kolata": {
      const s = hold(b / 2);
      p.bob = -Math.abs(Math.sin(b / 2)) * 5;
      p.sway = Math.sin(b / 2) * 3;
      p.armR = mixA([62, 118], [146, 208], s); // out at the sides, then the sticks meet overhead
      p.armL = mixA([62, 118], [146, 208], s);
      p.footL = [-8, -Math.max(0, Math.sin(b / 2)) * 11];
      p.footR = [8, -Math.max(0, -Math.sin(b / 2)) * 11];
      break;
    }
    case "child": {
      const j = Math.max(0, Math.sin(b / 1.5));
      p.bob = -j * 13;
      p.armR = [mix(96, 142, j), mix(140, 168, j)];
      p.armL = [mix(96, 142, j), mix(140, 168, j)];
      p.footL = [-9, -j * 17]; p.footR = [9, -j * 17];
      p.tilt = Math.sin(b / 3) * 0.2;
      break;
    }
    case "potter": {
      p.sit = 22;
      p.lean = 14 + Math.sin(b / 4) * 1.2;
      p.tilt = 0.3;
      // both palms follow the wall of the pot as it rises
      const w = potWidth(t) + 2;
      const y = -24 + Math.sin(b / 4) * 4;
      hands([POT - w, y], [POT + w, y], -1, 1);
      p.footL = [-14, 0]; p.footR = [12, 0];
      break;
    }
    case "sitar": {
      p.sit = 26;
      p.lean = Math.sin(b / 4) * 3;
      p.tilt = Math.sin(b / 2) * 0.18;
      const u = 0.79 + Math.sin(b / 4) * 0.07; // the left hand slides along the neck
      hands([15 - 42 * u - 1, -17 - 61 * u], [14 + Math.sin(b * 2) * 2, -23 + Math.cos(b * 2)], 1, 1);
      p.footL = [-17, 0]; p.footR = [17, 0];
      break;
    }
    case "puppeteer":
      p.lean = 4; p.bob = -Math.abs(Math.sin(b / 4)) * 2;
      hands([16, -86 - Math.sin(b / 2) * 4], [31, -86 + Math.sin(b / 2) * 4], -1, -1);
      break;
    case "actor": {
      const s = hold(b / 5);
      p.lean = mix(-3, 4, s); p.bob = -Math.abs(Math.sin(b / 4)) * 2;
      p.tilt = mix(0.12, -0.05, s);
      const [, sr] = shoulders(p);
      const h = headAt(p);
      // the mask moves from beside the face to in front of it
      p.armR = reach(sr, mixV([sr[0] + 21, sr[1] - 14], [h[0] - 1, h[1] + 7], s), 1, -1);
      p.armL = [74 + Math.sin(b / 4) * 12, 118 + Math.sin(b / 4) * 16];
      break;
    }
    case "reader":
      p.tilt = 0.2 + Math.sin(b / 6) * 0.08; p.bob = -Math.abs(Math.sin(b / 6));
      hands([5, -57 + p.bob], [21, -57 + p.bob], -1, 1);
      break;
    case "walker":
      p.bob = -Math.abs(Math.sin(b / 2)) * 2;
      p.armR = [134, 214];
      p.armL = [20 + Math.sin(b / 2) * 10, 8 + Math.sin(b / 2) * 10];
      break;
    case "lamp":
      p.lean = 4; p.tilt = Math.sin(b / 6) * 0.25;
      p.armR = [66 + Math.sin(b / 5) * 4, 98 + Math.sin(b / 5) * 5]; p.armL = [20, 6];
      break;
    case "doctor":
      p.lean = 3; p.tilt = 0.12; p.skirt = 10;
      p.armR = [48, 108 + Math.sin(b / 4) * 9]; p.armL = [14, 6];
      break;
    case "patient":
      p.sit = 24; p.armR = [40, 92 + Math.sin(b / 5) * 5]; p.armL = [38, -6]; p.footR = [18, 0]; p.footL = [-13, 0];
      p.tilt = -0.15 + Math.sin(b / 5) * 0.08;
      break;
    case "sawyer": {
      const m = Math.sin(b / 2) * 6;
      p.lean = 8 + m; p.skirt = 10;
      hands([15 + m, -51], [25 + m, -50], -1, 1);
      p.footL = [-14, 0]; p.footR = [11, 0];
      break;
    }
    case "mother":
      p.armR = [34, 18 + Math.sin(b / 5) * 4]; p.armL = [34, 18 - Math.sin(b / 5) * 4]; p.tilt = Math.sin(b / 5) * 0.12; p.skirt = 16;
      break;
  }
  return p;
}

const potWidth = (t: number) => 11 + Math.sin((t * TAU) / 4) * 1.6;

export type FigureOptions = {
  x: number; y: number;
  /** Height in canvas units. */
  size: number;
  flip?: boolean;
  rot?: number;
  /** 0 = its own dance, 1 = walking. `phase` drives the steps. */
  walk?: number;
  phase?: number;
  /** Extra lift off the ground, in figure units. */
  hop?: number;
  /** Raise both hands (joining the ring). 0..1 */
  join?: number;
  /** Turn the head towards something: -1 left, 1 right. */
  look?: number;
  color?: string;
  /** Colour used for detail cut into solid shapes; the wall behind. */
  gap?: string;
};

export function drawFigure(c: C, kind: Kind, t: number, o: FigureOptions) {
  const p = pose(kind, t);
  const walk = o.walk ?? 0;
  const join = o.join ?? 0;
  const seated = (p.sit ?? 0) * (1 - Math.max(walk, join));
  const ph = o.phase ?? 0;
  let { footL, footR, armL, armR } = p;
  if (walk > 0) {
    const [a, b] = walkFeet(ph);
    footL = mixV(footL, a, walk);
    footR = mixV(footR, b, walk);
    p.bob = mix(p.bob, -Math.abs(Math.sin(ph)) * 2.6, walk);
    p.lean = mix(p.lean, 5, walk);
    p.sway = mix(p.sway, 0, walk);
    // free arms swing against the legs, with the forearm carried a little forward
    const s = Math.cos(ph) * 27;
    if (FREE[kind].includes("R")) armR = mixA(armR, [s + 4, s + 26], walk);
    if (FREE[kind].includes("L")) armL = mixA(armL, [s + 4, s - 20], walk);
  }
  if (join > 0) {
    const w = Math.sin(t * TAU) * 7;
    armL = mixA(armL, [92 + w, 74 + w], join);
    armR = mixA(armR, [92 - w, 74 - w], join);
  }
  if (o.look) p.tilt += o.look * 0.34 * (o.flip ? -1 : 1);
  const col = o.color ?? "#f6ebdc";
  const gap = o.gap ?? "#a0543a";
  c.save();
  c.translate(o.x, o.y);
  if (o.rot) c.rotate(o.rot);
  const k = o.size / 100;
  c.scale(o.flip ? -k : k, k);
  if (o.hop) c.translate(0, -o.hop);
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = 2.5;

  const dy = p.bob + seated;
  const waist: V = [p.sway * 0.5, -53 + dy];
  const shY = -76 + dy;
  const shL: V = [p.lean - 11, shY];
  const shR: V = [p.lean + 11, shY];
  const hemY = -29 + dy;
  const hemL: V = [p.sway - p.skirt, hemY];
  const hemR: V = [p.sway + p.skirt, hemY];
  const head: V = [p.lean * 1.2 + p.tilt * 4, -89 + dy];

  // things carried behind the body
  if (kind === "yaksha" && join < 0.9) yakshaCrown(c, head, p.tilt, gap);

  // legs
  if (seated > 4) {
    leg(c, [p.sway - 7, hemY], footL, 17, 1);
    leg(c, [p.sway + 7, hemY], footR, 17, -1);
  } else {
    const a = leg(c, [p.sway - 5, hemY], footL, 15.2, walk > 0.5 ? -1 : 1);
    const b = leg(c, [p.sway + 5, hemY], footR, 15.2, -1);
    const toe = walk > 0.5 ? 4.5 : 4;
    line(c, a, [a[0] + (walk > 0.5 ? toe : -toe), a[1]]);
    line(c, b, [b[0] + toe, b[1]]);
  }

  // body: two triangles that meet at the waist
  poly(c, hemL, hemR, waist);
  poly(c, shL, shR, waist);
  // hem pattern cut out of the paint
  c.save();
  c.strokeStyle = gap;
  c.lineWidth = 1.5;
  const hem = (f: number): [V, V] => [mixV(hemL, waist, f), mixV(hemR, waist, f)];
  const [ha, hb] = hem(0.2);
  line(c, [ha[0] + 1.5, ha[1]], [hb[0] - 1.5, hb[1]]);
  if (kind === "yaksha" || kind === "mother" || kind === "dancer") {
    const [hc, hd] = hem(0.42);
    line(c, [hc[0] + 1.5, hc[1]], [hd[0] - 1.5, hd[1]]);
  }
  c.restore();

  // neck and head
  line(c, [p.lean, shY], [head[0], head[1] + 5]);
  dot(c, head[0], head[1], 6.6);
  headdress(c, kind, head, p.tilt);

  // arms
  const [jL, eL] = armPoints(shL, armL, -1);
  const [jR, eR] = armPoints(shR, armR, 1);
  line(c, shL, jL, eL);
  line(c, shR, jR, eR);
  if (join < 0.5) props(c, kind, t, eL, eR, p, gap, head);
  c.restore();
}

function yakshaCrown(c: C, h: V, tilt: number, gap: string) {
  c.save();
  c.translate(h[0], h[1] - 1);
  c.rotate(tilt);
  for (let i = -5; i <= 5; i++) {
    const a = -Math.PI / 2 + i * 0.27;
    const r = 25 - Math.abs(i) * 0.9;
    c.beginPath();
    c.moveTo(Math.cos(a - 0.1) * 8, Math.sin(a - 0.1) * 8);
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a + 0.1) * 8, Math.sin(a + 0.1) * 8);
    c.fill();
    dot(c, Math.cos(a) * (r + 2.5), Math.sin(a) * (r + 2.5), 1.5);
  }
  c.save();
  c.strokeStyle = gap;
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(0, 0, 13.5, Math.PI * 1.04, Math.PI * 1.96);
  c.stroke();
  c.restore();
  c.restore();
}

function headdress(c: C, kind: Kind, h: V, tilt: number) {
  c.save();
  c.translate(h[0], h[1]);
  c.rotate(tilt);
  if (kind === "dancer" || kind === "mother" || kind === "walker" || kind === "kolata") {
    dot(c, -7, -2.5, 3.1); // bun
    for (let i = 0; i < 3; i++) dot(c, -9.5 + i * 1.6, -6.5 - i * 1.4, 1.1); // jasmine
  } else if (kind === "drummer" || kind === "piper" || kind === "doctor" || kind === "sawyer" || kind === "puppeteer") {
    c.beginPath(); // turban
    c.ellipse(0, -5.4, 8.4, 3.9, -0.12, 0, TAU);
    c.fill();
    if (kind !== "doctor") line(c, [-7, -4], [-12, 1.5]);
  } else if (kind === "sitar" || kind === "lamp" || kind === "potter") {
    dot(c, 0, -8, 2.9);
  } else if (kind === "child") {
    line(c, [-5, -4], [-10, -8]);
    line(c, [5, -4], [10, -8]);
  }
  c.restore();
}

function props(c: C, kind: Kind, t: number, l: V, r: V, p: Pose, gap: string, h: V) {
  const b = t * TAU;
  if (kind === "drummer") {
    const x = 21 + p.lean * 0.5;
    const y = -45 + p.bob;
    dot(c, x, y, 13.5);
    c.save();
    c.strokeStyle = gap;
    c.fillStyle = gap;
    c.lineWidth = 1.5;
    ring(c, x, y, 10.2);
    for (let i = 0; i < 8; i++) dot(c, x + Math.cos((i * TAU) / 8 + b / 16) * 6.6, y + Math.sin((i * TAU) / 8 + b / 16) * 6.6, 1.4);
    dot(c, x, y, 2);
    c.restore();
    // sticks run from each hand to the skin
    for (const [q, tx] of [[r, x + 5], [l, x - 5]] as [V, number][]) {
      const d = Math.hypot(tx - q[0], y - 7 - q[1]) || 1;
      line(c, q, [q[0] + ((tx - q[0]) / d) * 13, q[1] + ((y - 7 - q[1]) / d) * 13]);
    }
  } else if (kind === "piper") {
    const m: V = [h[0] + 6, h[1] + 2];
    const a = PIPE(t);
    const e: V = [m[0] + Math.cos(a) * 26, m[1] + Math.sin(a) * 26];
    line(c, m, e);
    const n: V = [-Math.sin(a) * 5, Math.cos(a) * 5];
    poly(c, [e[0] - Math.cos(a) * 6, e[1] - Math.sin(a) * 6], [e[0] + n[0] + 2, e[1] + n[1]], [e[0] - n[0] + 2, e[1] - n[1]]);
  } else if (kind === "kolata") {
    line(c, [l[0] - 5, l[1] + 7], [l[0] + 6, l[1] - 9]);
    line(c, [r[0] + 5, r[1] + 7], [r[0] - 6, r[1] - 9]);
  } else if (kind === "yaksha") {
    for (const s of [l, r]) dot(c, s[0], s[1], 3);
    poly(c, [p.lean - 12, -77 + p.bob], [p.lean - 21, -80 + p.bob], [p.lean - 13, -70 + p.bob]);
    poly(c, [p.lean + 12, -77 + p.bob], [p.lean + 21, -80 + p.bob], [p.lean + 13, -70 + p.bob]);
  } else if (kind === "potter") {
    const w = potWidth(t) / 1.13;
    c.beginPath(); // pot
    c.moveTo(POT - 4, -36);
    c.bezierCurveTo(POT - w * 1.5, -28, POT - w, -14, POT - 5, -13);
    c.lineTo(POT + 5, -13);
    c.bezierCurveTo(POT + w, -14, POT + w * 1.5, -28, POT + 4, -36);
    c.closePath();
    c.fill();
    line(c, [POT - 6, -37], [POT + 6, -37]);
    c.beginPath(); // wheel
    c.ellipse(POT, -11, 18, 3.4, 0, 0, TAU);
    c.fill();
    line(c, [POT, -9], [POT, 0]);
    c.save();
    c.strokeStyle = gap;
    c.lineWidth = 1.4;
    line(c, [POT - w * 0.9, -24], [POT + w * 0.9, -24]);
    c.restore();
  } else if (kind === "sitar") {
    const g: V = [15, -17];
    const e: V = [-27, -78];
    c.lineWidth = 3.4;
    line(c, g, e);
    c.lineWidth = 2.5;
    dot(c, g[0], g[1], 10.5);
    dot(c, e[0] + 5, e[1] + 9, 4.2);
    for (let i = 0; i < 3; i++) line(c, [e[0] + i * 3 - 3, e[1] + i * 4 + 2], [e[0] + i * 3 + 2, e[1] + i * 4 - 2]);
    c.save();
    c.fillStyle = gap;
    dot(c, g[0], g[1], 2.4);
    c.restore();
  } else if (kind === "puppeteer") {
    line(c, [l[0] - 3, l[1]], [r[0] + 5, r[1]]);
    c.save();
    c.lineWidth = 0.9;
    const px = 30 + Math.sin(b / 2) * 3;
    const py = -38 + Math.sin(b) * 2.5;
    line(c, [l[0] + 2, l[1]], [px - 7, py - 8]);
    line(c, [r[0] + 3, r[1]], [px + 7, py - 8]);
    c.lineWidth = 1.6;
    dot(c, px, py - 17, 3.4);
    poly(c, [px - 5, py - 11], [px + 5, py - 11], [px, py - 2]);
    poly(c, [px - 7, py + 9], [px + 7, py + 9], [px, py - 2]);
    line(c, [px - 5, py - 11], [px - 9, py - 6 + Math.sin(b) * 3]);
    line(c, [px + 5, py - 11], [px + 9, py - 6 - Math.sin(b) * 3]);
    line(c, [px - 3, py + 9], [px - 4 - Math.sin(b) * 2, py + 18]);
    line(c, [px + 3, py + 9], [px + 4 - Math.sin(b) * 2, py + 18]);
    c.restore();
  } else if (kind === "actor") {
    c.beginPath(); // mask
    c.ellipse(r[0] + 2, r[1] - 6, 6.6, 8.6, 0.08, 0, TAU);
    c.fill();
    c.save();
    c.fillStyle = gap;
    c.strokeStyle = gap;
    c.lineWidth = 1.3;
    dot(c, r[0] - 0.4, r[1] - 8, 1.2);
    dot(c, r[0] + 4.6, r[1] - 8, 1.2);
    c.beginPath();
    c.arc(r[0] + 2, r[1] - 4, 2.7, 0.2, Math.PI - 0.2);
    c.stroke();
    c.restore();
  } else if (kind === "reader") {
    poly(c, [4, -66 + p.bob], [12, -63 + p.bob], [12, -54 + p.bob], [4, -57 + p.bob]);
    poly(c, [21, -66 + p.bob], [13, -63 + p.bob], [13, -54 + p.bob], [21, -57 + p.bob]);
  } else if (kind === "walker") {
    const y = h[1] - 9;
    c.beginPath(); // basket
    c.moveTo(h[0] - 12, y - 7);
    c.lineTo(h[0] + 12, y - 7);
    c.lineTo(h[0] + 8, y);
    c.lineTo(h[0] - 8, y);
    c.closePath();
    c.fill();
    for (let i = -2; i <= 2; i++) dot(c, h[0] + i * 4.4, y - 9.5 - (i % 2 === 0 ? 1.8 : 0), 2.7);
  } else if (kind === "lamp") {
    line(c, r, [r[0], r[1] + 5]);
    poly(c, [r[0] - 5, r[1] + 5], [r[0] + 5, r[1] + 5], [r[0] + 6.5, r[1] + 17], [r[0] - 6.5, r[1] + 17]);
    c.save();
    c.fillStyle = gap;
    c.beginPath();
    c.ellipse(r[0], r[1] + 11.5, 2.2, 3.8 + Math.sin(b * 2) * 0.5, 0, 0, TAU);
    c.fill();
    c.restore();
  } else if (kind === "doctor") {
    poly(c, [l[0] - 8, l[1] + 4], [l[0] + 7, l[1] + 4], [l[0] + 7, l[1] + 15], [l[0] - 8, l[1] + 15]); // bag
    c.save();
    c.strokeStyle = gap;
    c.lineWidth = 1.6;
    line(c, [l[0] - 0.5, l[1] + 6.5], [l[0] - 0.5, l[1] + 12.5]);
    line(c, [l[0] - 3.5, l[1] + 9.5], [l[0] + 2.5, l[1] + 9.5]);
    c.restore();
  }
}

/** Ringed sun with turning petals. */
export function drawSun(c: C, x: number, y: number, r: number, t: number, col = "#f6ebdc") {
  c.save();
  c.translate(x, y);
  c.fillStyle = col;
  c.strokeStyle = col;
  c.lineWidth = r * 0.075;
  dot(c, 0, 0, r * 0.4);
  ring(c, 0, 0, r * 0.62);
  c.rotate(t * 0.12);
  for (let i = 0; i < 18; i++) {
    c.rotate(TAU / 18);
    const g = 1 + 0.07 * Math.sin(t * 1.6 + i * 1.4);
    c.beginPath();
    c.moveTo(0, -r * 0.74);
    c.quadraticCurveTo(r * 0.085, -r * 0.86, 0, -r * 1.08 * g);
    c.quadraticCurveTo(-r * 0.085, -r * 0.86, 0, -r * 0.74);
    c.fill();
  }
  c.restore();
}

/** Tree with paired leaves that move in a light wind. `grow` 0..1 draws it in. */
export function drawTree(c: C, x: number, y: number, size: number, t: number, grow = 1, col = "#f6ebdc") {
  const k = size / 100;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = col;
  c.strokeStyle = col;
  c.lineCap = "round";
  const branch = (bx: number, by: number, a: number, n: number, seed: number) => {
    let px = bx;
    let py = by;
    const m = Math.ceil(n * grow);
    for (let i = 0; i < m; i++) {
      a += Math.sin(t * 0.9 + seed + i * 0.4) * 0.012;
      const nx = px + Math.cos(a) * 6.2;
      const ny = py + Math.sin(a) * 6.2;
      c.lineWidth = Math.max(0.8, 1.9 - i * 0.16);
      line(c, [px, py], [nx, ny]);
      for (const s of i === n - 1 ? [-1, 0, 1] : [-1, 1]) {
        c.save();
        c.translate(nx, ny);
        c.rotate(a + s * 0.85 + Math.sin(t * 1.7 + seed + i) * 0.07);
        c.beginPath();
        c.ellipse(5, 0, 3.7, 1.6, 0, 0, TAU);
        c.fill();
        c.restore();
      }
      px = nx;
      py = ny;
    }
  };
  c.lineWidth = 3;
  line(c, [0, 0], [Math.sin(t * 0.5) * 0.4, -56]);
  const set: [number, number, number][] = [
    [-46, -2.72, 6], [-46, -0.42, 6], [-52, -2.35, 7], [-52, -0.79, 7], [-56, -1.98, 7], [-56, -1.16, 7], [-56, -1.57, 8],
  ];
  set.forEach(([by, a, n], i) => branch(0, by, a, n, i * 1.7));
  c.restore();
}

/** The figure that stands for each programme category. */
export const kindFor: Record<string, Kind> = {
  music: "sitar", dance: "dancer", theatre: "actor", storytelling: "yaksha", talks: "reader", conferences: "reader",
  festivals: "drummer", "visual-arts": "potter", workshops: "drummer", showcases: "child", community: "kolata",
};

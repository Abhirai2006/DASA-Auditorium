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
/** Two-bone limb from a to b; `bend` is the side the joint points to. */
function limb(c: C, a: V, b: V, len: number, bend: number) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), len * 1.98) || 0.01;
  const k = Math.hypot(dx, dy) || 0.01;
  const end: V = [a[0] + (dx / k) * d, a[1] + (dy / k) * d];
  const h = Math.sqrt(Math.max(0, len * len - (d / 2) ** 2)) * bend;
  const j: V = [(a[0] + end[0]) / 2 - (dy / k) * h, (a[1] + end[1]) / 2 + (dx / k) * h];
  line(c, a, j, end);
  return end;
}

type Pose = {
  sway: number; bob: number; lean: number; tilt: number;
  handL: V; handR: V; bendL: number; bendR: number;
  footL: V; footR: V;
  sit?: number; // drop of the hips when seated
  skirt: number; // half width at the hem
};

function walkFeet(ph: number, stride = 11, lift = 8): [V, V] {
  const f = (p: number): V => [Math.cos(p) * stride, -Math.max(0, Math.sin(p)) * lift];
  return [f(ph), f(ph + Math.PI)];
}

function pose(kind: Kind, t: number): Pose {
  const b = t * TAU; // one beat per second at t in seconds
  const p: Pose = {
    sway: 0, bob: 0, lean: 0, tilt: 0,
    handL: [-15, -52], handR: [15, -52], bendL: 1, bendR: -1,
    footL: [-7, 0], footR: [7, 0], skirt: 13,
  };
  switch (kind) {
    case "dancer": {
      const s = hold(b / 4);
      p.sway = Math.sin(b / 2) * 4;
      p.bob = -Math.abs(Math.sin(b / 2)) * 4;
      p.lean = Math.sin(b / 4) * 4;
      p.tilt = Math.sin(b / 2) * 0.22;
      p.handR = mixV([13, -50], [17 + Math.sin(b) * 2, -104], s);
      p.handL = mixV([-17 + Math.sin(b) * 2, -104], [-13, -50], s);
      p.bendR = mix(-1, 1, s);
      p.bendL = mix(-1, 1, s);
      p.footL = [-8, -Math.max(0, Math.sin(b / 2)) * 10];
      p.footR = [8, -Math.max(0, -Math.sin(b / 2)) * 10];
      p.skirt = 15;
      break;
    }
    case "drummer": {
      p.bob = -Math.abs(Math.sin(b)) * 3;
      p.lean = 3 + Math.sin(b / 2) * 2;
      p.tilt = Math.sin(b) * 0.16;
      p.handR = [31, -62 + Math.max(0, Math.sin(b)) * -14];
      p.handL = [7, -60 + Math.max(0, -Math.sin(b)) * -13];
      p.bendR = -1; p.bendL = -1;
      p.footL = [-10, -Math.max(0, Math.sin(b / 2)) * 7];
      p.footR = [8, -Math.max(0, -Math.sin(b / 2)) * 7];
      p.skirt = 10;
      break;
    }
    case "piper":
      p.sway = Math.sin(b / 4) * 3;
      p.lean = -2 + Math.sin(b / 4) * 4;
      p.bob = -Math.abs(Math.sin(b / 2)) * 2;
      p.handR = [21 + p.lean, -77 + Math.sin(b / 4) * 4];
      p.handL = [13 + p.lean, -80 + Math.sin(b / 4) * 3];
      p.bendL = -1; p.bendR = 1;
      p.skirt = 11;
      break;
    case "yaksha": {
      const s = Math.sin(b / 2);
      p.bob = -Math.abs(s) * 5;
      p.lean = Math.sin(b / 4) * 5;
      p.tilt = Math.sin(b) * 0.1;
      p.handR = [28, -76 - s * 14];
      p.handL = [-28, -76 + s * 14];
      p.bendR = -1; p.bendL = 1;
      p.footL = [-13, -Math.max(0, s) * 13];
      p.footR = [13, -Math.max(0, -s) * 13];
      p.skirt = 19;
      break;
    }
    case "kolata": {
      const s = hold(b / 2);
      p.bob = -Math.abs(Math.sin(b / 2)) * 5;
      p.sway = Math.sin(b / 2) * 3;
      p.handR = mixV([22, -60], [9, -103], s);
      p.handL = mixV([-22, -60], [-9, -103], s);
      p.footL = [-8, -Math.max(0, Math.sin(b / 2)) * 11];
      p.footR = [8, -Math.max(0, -Math.sin(b / 2)) * 11];
      break;
    }
    case "child": {
      const j = Math.max(0, Math.sin(b / 1.5));
      p.bob = -j * 13;
      p.handR = [18, -98 - j * 14]; p.handL = [-18, -98 - j * 14];
      p.bendR = 1; p.bendL = -1;
      p.footL = [-9, -j * 17]; p.footR = [9, -j * 17];
      p.tilt = Math.sin(b / 3) * 0.2;
      break;
    }
    case "potter":
      p.sit = 22;
      p.lean = 9 + Math.sin(b / 4) * 1.5;
      p.tilt = 0.25;
      p.handR = [36, -30 + Math.sin(b / 4) * 4]; p.handL = [22, -28 + Math.sin(b / 4) * 4];
      p.bendR = -1; p.bendL = -1;
      p.footL = [-14, 0]; p.footR = [12, 0];
      break;
    case "sitar":
      p.sit = 26;
      p.lean = Math.sin(b / 4) * 3;
      p.tilt = Math.sin(b / 2) * 0.18;
      p.handR = [13 + Math.sin(b * 2) * 1.6, -26]; p.handL = [-19, -62 + Math.sin(b / 4) * 9];
      p.bendR = -1; p.bendL = 1;
      p.footL = [-17, 0]; p.footR = [17, 0];
      break;
    case "puppeteer":
      p.lean = 4; p.bob = -Math.abs(Math.sin(b / 4)) * 2;
      p.handR = [27, -84 + Math.sin(b / 2) * 4]; p.handL = [17, -87 - Math.sin(b / 2) * 4];
      p.bendR = -1; p.bendL = -1;
      break;
    case "actor": {
      const s = hold(b / 5);
      p.lean = mix(-3, 5, s); p.bob = -Math.abs(Math.sin(b / 4)) * 2;
      p.handR = mixV([25, -90], [9, -86], s);
      p.handL = [-22, -68 + Math.sin(b / 4) * 8];
      p.bendR = -1; p.bendL = 1;
      break;
    }
    case "reader":
      p.handR = [15, -62]; p.handL = [9, -61]; p.bendL = -1; p.bendR = -1;
      p.tilt = 0.2 + Math.sin(b / 6) * 0.08; p.bob = -Math.abs(Math.sin(b / 6));
      break;
    case "walker":
      p.handR = [9, -100]; p.handL = [-13 + Math.sin(b / 2) * 6, -52]; p.bendR = 1;
      p.bob = -Math.abs(Math.sin(b / 2)) * 2;
      break;
    case "lamp":
      p.handR = [25, -66 + Math.sin(b / 5) * 3]; p.handL = [-13, -50]; p.bendR = -1;
      p.lean = 4; p.tilt = Math.sin(b / 6) * 0.25;
      break;
    case "doctor":
      p.handR = [22, -62 + Math.sin(b / 4) * 3]; p.bendR = -1; p.handL = [-14, -47];
      p.lean = 3; p.tilt = 0.12; p.skirt = 10;
      break;
    case "patient":
      p.sit = 24; p.handR = [16, -46]; p.handL = [-15, -28]; p.footR = [18, 0]; p.footL = [-13, 0];
      p.tilt = -0.15 + Math.sin(b / 5) * 0.08;
      break;
    case "sawyer":
      p.lean = 7 + Math.sin(b / 2) * 7; p.handR = [25 + Math.sin(b / 2) * 7, -50]; p.handL = [17 + Math.sin(b / 2) * 7, -52];
      p.bendR = -1; p.bendL = -1; p.footL = [-14, 0]; p.footR = [11, 0]; p.skirt = 10;
      break;
    case "mother":
      p.handR = [19, -47]; p.handL = [-19, -47]; p.tilt = Math.sin(b / 5) * 0.12; p.skirt = 16;
      break;
  }
  return p;
}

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
  let { footL, footR, handL, handR } = p;
  if (walk > 0) {
    const [a, b] = walkFeet(o.phase ?? 0);
    footL = mixV(footL, a, walk);
    footR = mixV(footR, b, walk);
    p.bob = mix(p.bob, -Math.abs(Math.sin(o.phase ?? 0)) * 3, walk);
    p.lean = mix(p.lean, 4, walk);
  }
  if (join > 0) {
    handL = mixV(handL, [-29, -72 + Math.sin(t * TAU) * 3], join);
    handR = mixV(handR, [29, -72 - Math.sin(t * TAU) * 3], join);
    p.bendL = mix(p.bendL, 1, join);
    p.bendR = mix(p.bendR, -1, join);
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
    limb(c, [p.sway - 7, hemY], footL, 17, 1);
    limb(c, [p.sway + 7, hemY], footR, 17, -1);
  } else {
    const a = limb(c, [p.sway - 5, hemY], footL, 15.2, walk > 0.5 ? -1 : 0.6);
    const b = limb(c, [p.sway + 5, hemY], footR, 15.2, walk > 0.5 ? -1 : -0.6);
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
  const eL = limb(c, shL, handL, 15.5, p.bendL);
  const eR = limb(c, shR, handR, 15.5, p.bendR);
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
    line(c, r, [r[0] - 6, r[1] + 9]);
    line(c, l, [l[0] + 6, l[1] + 7]);
  } else if (kind === "piper") {
    const m: V = [h[0] + 6, h[1] + 2];
    const a = 0.32 + Math.sin(b / 4) * 0.16;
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
    const w = 9 + Math.sin(b / 4) * 1.6;
    c.beginPath(); // pot
    c.moveTo(29 - 4, -36);
    c.bezierCurveTo(29 - w * 1.5, -28, 29 - w, -14, 29 - 5, -13);
    c.lineTo(29 + 5, -13);
    c.bezierCurveTo(29 + w, -14, 29 + w * 1.5, -28, 29 + 4, -36);
    c.closePath();
    c.fill();
    line(c, [23, -37], [35, -37]);
    c.beginPath(); // wheel
    c.ellipse(29, -11, 18, 3.4, 0, 0, TAU);
    c.fill();
    line(c, [29, -9], [29, 0]);
    c.save();
    c.strokeStyle = gap;
    c.lineWidth = 1.4;
    line(c, [29 - w * 0.9, -24], [29 + w * 0.9, -24]);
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

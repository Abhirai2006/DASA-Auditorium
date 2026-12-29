"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * The page's one big moment: DASA's arch, drawn in particles, dissolves into a
 * Bharatanatyam dancer as you scroll. The dancer's shape and colours are sampled
 * from the hero photograph. Plain WebGL, no library, and it only draws while on
 * screen. Without WebGL the photograph is shown; with reduced motion, one still.
 */
const SRC = "/photos/hero-bharatanatyam.webp";
// Part of the photo that holds the dancer (fractions of width and height).
const CROP = { x: 0.33, y: 0.12, w: 0.5, h: 0.88 };

const VERT = `
attribute vec2 aArch; attribute vec2 aFig; attribute vec3 aCol; attribute vec3 aRnd;
uniform float uP, uT, uSize, uAspect; uniform vec2 uMouse, uOff; uniform float uScale;
varying vec3 vCol; varying float vA;
void main(){
  float t = clamp((uP * 1.6) - aRnd.x * 0.6, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  float air = sin(t * 3.14159);
  float a = aRnd.y * 6.2831 + t * 2.4;
  vec2 pos = mix(aArch, aFig, t);
  pos += vec2(cos(a), sin(a)) * air * (0.12 + aRnd.z * 0.42);
  pos += vec2(sin(uT * 0.7 + aRnd.y * 20.0), cos(uT * 0.6 + aRnd.z * 20.0)) * 0.0035;
  vec2 d = pos - uMouse; float l = length(d);
  pos += normalize(d + 0.0001) * smoothstep(0.24, 0.0, l) * 0.09;
  vec2 c = pos * uScale + uOff;
  gl_Position = vec4(c.x / uAspect, c.y, 0.0, 1.0);
  gl_PointSize = uSize * (0.75 + aRnd.z * 0.6);
  vCol = mix(vec3(0.765, 0.459, 0.278), aCol, t);
  vA = mix(0.85, 1.0, t) * (1.0 - air * 0.35);
}`;
const FRAG = `
precision mediump float; varying vec3 vCol; varying float vA;
void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard;
  gl_FragColor = vec4(vCol, vA * smoothstep(0.5, 0.32, r)); }`;

function pixels(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  draw(c);
  return c.getImageData(0, 0, w, h).data;
}

/** Interleaved buffer: arch xy, figure xy, colour rgb, random xyz. */
function buildPoints(img: HTMLImageElement, count: number) {
  const W = 420;
  const H = Math.round((W * (CROP.h * img.naturalHeight)) / (CROP.w * img.naturalWidth));
  const fig = pixels(W, H, (c) =>
    c.drawImage(
      img,
      CROP.x * img.naturalWidth, CROP.y * img.naturalHeight, CROP.w * img.naturalWidth, CROP.h * img.naturalHeight,
      0, 0, W, H
    )
  );
  const figIdx: number[] = [];
  for (let i = 0; i < W * H; i++) {
    const m = Math.max(fig[i * 4], fig[i * 4 + 1], fig[i * 4 + 2]);
    if (m > 46) figIdx.push(i);
  }
  const AW = 190;
  const AH = 220;
  const arch = pixels(AW, AH, (c) => {
    c.scale(5, 5);
    c.lineWidth = 2;
    c.stroke(new Path2D("M2 43V19a17 17 0 0 1 34 0v24"));
    c.fill(new Path2D("M11 43V21a8 8 0 0 1 16 0v22"));
  });
  const archIdx: number[] = [];
  for (let i = 0; i < AW * AH; i++) if (arch[i * 4 + 3] > 128) archIdx.push(i);

  const out = new Float32Array(count * 10);
  for (let i = 0; i < count; i++) {
    const a = archIdx[(Math.random() * archIdx.length) | 0];
    const f = figIdx[(Math.random() * figIdx.length) | 0];
    const o = i * 10;
    out[o] = (((a % AW) + Math.random()) / AW - 0.5) * 1.45;
    out[o + 1] = (0.5 - (((a / AW) | 0) + Math.random()) / AH) * 1.68;
    out[o + 2] = (((f % W) + Math.random()) / W - 0.5) * ((2 * W) / H);
    out[o + 3] = (0.5 - (((f / W) | 0) + Math.random()) / H) * 2;
    for (let k = 0; k < 3; k++) out[o + 4 + k] = Math.min(1, (fig[f * 4 + k] / 255) * 1.12);
    for (let k = 0; k < 3; k++) out[o + 7 + k] = Math.random();
  }
  return out;
}

export default function ParticleStage() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const cv = canvas.current;
    const sec = section.current;
    if (!cv || !sec) return;
    let raf = 0;
    let alive = true;
    let visible = false;
    let cleanup = () => {};

    const start = (img: HTMLImageElement) => {
      const gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false });
      if (!gl) return setFailed(true);
      const small = window.innerWidth < 800;
      const count = small ? 26000 : 64000;
      const prog = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(prog, s);
      }
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFailed(true);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, buildPoints(img, count), gl.STATIC_DRAW);
      let off = 0;
      for (const [name, size] of [["aArch", 2], ["aFig", 2], ["aCol", 3], ["aRnd", 3]] as const) {
        const loc = gl.getAttribLocation(prog, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, off * 4);
        off += size;
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const u = (n: string) => gl.getUniformLocation(prog, n);
      const U = { p: u("uP"), t: u("uT"), size: u("uSize"), aspect: u("uAspect"), mouse: u("uMouse"), off: u("uOff"), scale: u("uScale") };

      let W = 1, H = 1, scale = 0.86, ox = 0, oy = 0;
      const mouse = { x: 9, y: 9 };
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        W = cv.clientWidth;
        H = cv.clientHeight;
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
        const aspect = W / H;
        const wide = W >= 800;
        // Wide: the figure stands on the right. Narrow: above the text.
        scale = wide ? 0.88 : Math.min(0.62, aspect * 1.05);
        ox = wide ? aspect * 0.42 : 0;
        oy = wide ? -0.1 : 0.26;
        gl.uniform1f(U.aspect, aspect);
        gl.uniform1f(U.scale, scale);
        gl.uniform2f(U.off, ox, oy);
        gl.uniform1f(U.size, dpr * Math.max(1.5, (H * scale) / 400));
      };
      const progress = () => {
        const r = sec.getBoundingClientRect();
        const travel = r.height - window.innerHeight;
        return Math.min(1, Math.max(0, (-r.top / Math.max(1, travel)) * 1.25));
      };
      let shown = reduce ? 1 : progress();
      const draw = (now: number) => {
        shown += ((reduce ? 1 : progress()) - shown) * 0.14;
        gl.uniform1f(U.p, shown);
        gl.uniform1f(U.t, reduce ? 0 : now / 1000);
        gl.uniform2f(U.mouse, mouse.x, mouse.y);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, count);
      };
      const loop = (now: number) => {
        draw(now);
        if (visible && !reduce) raf = requestAnimationFrame(loop);
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = cv.getBoundingClientRect();
        mouse.x = ((((e.clientX - r.left) / W) * 2 - 1) * (W / H) - ox) / scale;
        mouse.y = (1 - ((e.clientY - r.top) / H) * 2 - oy) / scale;
      };
      const onLeave = () => { mouse.x = mouse.y = 9; };
      const onResize = () => { resize(); draw(performance.now()); };
      const onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); setFailed(true); };
      resize();
      draw(0);
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) raf = requestAnimationFrame(loop);
      });
      io.observe(sec);
      window.addEventListener("resize", onResize);
      sec.addEventListener("pointermove", onMove);
      sec.addEventListener("pointerleave", onLeave);
      cv.addEventListener("webglcontextlost", onLost);
      cleanup = () => {
        io.disconnect();
        window.removeEventListener("resize", onResize);
        sec.removeEventListener("pointermove", onMove);
        sec.removeEventListener("pointerleave", onLeave);
        cv.removeEventListener("webglcontextlost", onLost);
      };
    };

    // Prepare the points shortly before the section is reached, not on page load.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        const img = new Image();
        img.onload = () => alive && start(img);
        img.onerror = () => alive && setFailed(true);
        img.src = SRC;
      },
      { rootMargin: "120% 0px" }
    );
    near.observe(sec);
    return () => {
      alive = false;
      near.disconnect();
      cancelAnimationFrame(raf);
      cleanup();
    };
  }, [reduce]);

  return (
    <section ref={section} className={`stage ${reduce ? "stage--still" : ""}`} aria-labelledby="stage-title">
      <div className="stage__pin">
        {failed ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP
          <img className="stage__fallback" src={SRC} alt="" />
        ) : (
          <canvas ref={canvas} className="stage__canvas" aria-hidden="true" />
        )}
        <div className="container stage__text">
          <h2 id="stage-title">More than a venue.</h2>
          <p>The auditorium is the space. The institution is the impact.</p>
        </div>
      </div>
    </section>
  );
}

import * as THREE from "three";

// Textures drawn on a canvas with the site's own fonts, so the 3D signage
// matches the HTML typography and nothing extra is downloaded.

const SERIF = '"Gambarino", Georgia, serif';
const SANS = '"Switzer", system-ui, sans-serif';

export async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load(`400 100px ${SERIF}`),
      document.fonts.load(`500 40px ${SANS}`),
    ]);
  } catch {
    /* fall back to system fonts */
  }
}

function make(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  // Letter-spaced text, centred on x.
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cx + widths[i] / 2, y);
    cx += widths[i] + spacing;
  });
}

/** Lettering for the band above the arcade. */
export function facadeSign() {
  return make(2048, 256, (ctx) => {
    ctx.fillStyle = "#F3EEE5";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `400 92px ${SERIF}`;
    spaced(ctx, "DR. ANNAJIRAO SIRUR AUDITORIUM", 1024, 128, 14);
  });
}

/** The glowing screen behind the stage curtain. */
export function stageScreen() {
  return make(2048, 1024, (ctx) => {
    const g = ctx.createRadialGradient(1024, 520, 60, 1024, 520, 1100);
    g.addColorStop(0, "#F7D9B5");
    g.addColorStop(0.45, "#C37547");
    g.addColorStop(1, "#2A1A10");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 2048, 1024);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#292A2B";
    ctx.font = `500 34px ${SANS}`;
    spaced(ctx, "DR. ANNAJIRAO SIRUR AUDITORIUM · DHARWAD", 1024, 300, 10);
    ctx.font = `400 300px ${SERIF}`;
    spaced(ctx, "DASA", 1024, 520, 40);
    ctx.font = `400 84px ${SERIF}`;
    ctx.fillText("Dharwad", 1024, 740);
  });
}

/** A framed panel on the foyer walls. */
export function foyerPanel(kind: "portrait" | "year" | "words") {
  return make(768, 1024, (ctx) => {
    ctx.fillStyle = kind === "year" ? "#413A1C" : "#E9E1D3";
    ctx.fillRect(0, 0, 768, 1024);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (kind === "portrait") {
      // Placeholder until the archival photograph is supplied.
      ctx.fillStyle = "#776B58";
      ctx.fillRect(84, 84, 600, 640);
      ctx.fillStyle = "#5F5545";
      ctx.beginPath();
      ctx.arc(384, 330, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(384, 724, 210, 230, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#292A2B";
      ctx.font = `400 46px ${SERIF}`;
      ctx.fillText("Dr. Annajirao Sirur", 384, 820);
      ctx.fillStyle = "#776B58";
      ctx.font = `500 22px ${SANS}`;
      spaced(ctx, "ARCHIVAL PHOTO TO COME", 384, 900, 4);
    } else if (kind === "year") {
      ctx.fillStyle = "#C37547";
      ctx.font = `400 250px ${SERIF}`;
      ctx.fillText("1912", 384, 430);
      ctx.fillStyle = "#F3EEE5";
      ctx.font = `400 46px ${SERIF}`;
      ctx.fillText("Dharwad becomes home", 384, 640);
      ctx.fillStyle = "#B89A72";
      ctx.font = `500 22px ${SANS}`;
      spaced(ctx, "A PHYSICIAN TRAINED IN CHENNAI", 384, 720, 4);
    } else {
      ctx.fillStyle = "#292A2B";
      ctx.font = `400 76px ${SERIF}`;
      ["Art.", "Education.", "Heritage.", "Community."].forEach((w, i) => ctx.fillText(w, 384, 280 + i * 120));
      ctx.fillStyle = "#9E5530";
      ctx.font = `500 22px ${SANS}`;
      spaced(ctx, "DASA · DHARWAD", 384, 860, 6);
    }
  });
}

/** Stone paving for the plaza. */
export function paving() {
  const t = make(512, 512, (ctx) => {
    ctx.fillStyle = "#6E5E48";
    ctx.fillRect(0, 0, 512, 512);
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? 32 : 0;
      for (let c = -1; c < 8; c++) {
        const shade = 92 + ((r * 7 + c * 13) % 5) * 6;
        ctx.fillStyle = `rgb(${shade + 28}, ${shade + 12}, ${shade - 8})`;
        ctx.fillRect(c * 64 + off + 2, r * 64 + 2, 60, 60);
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 14);
  return t;
}

/** Jaali: a traditional perforated stone screen. White = open, used as an alpha map. */
export function jaali() {
  // Same proportions as the 6.2 x 2.6 m panel, so the motif isn't squashed.
  const W = 1024;
  const H = 430;
  return make(W, H, (ctx) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    const cell = 72;
    for (let y = 0; y < H + cell; y += cell) {
      for (let x = 0; x < W + cell; x += cell) {
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        // Eight-petal opening, the classic jaali motif
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const r = i % 2 ? 13 : 27;
          ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        // Small diamond between petals
        ctx.beginPath();
        ctx.moveTo(x, y - 7);
        ctx.lineTo(x + 7, y);
        ctx.lineTo(x, y + 7);
        ctx.lineTo(x - 7, y);
        ctx.closePath();
        ctx.fill();
      }
    }
  });
}

/** Warm glazing with bronze mullions, for the bays behind the arches. */
export function glazing() {
  return make(256, 512, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#F6C88E");
    g.addColorStop(0.55, "#E9A060");
    g.addColorStop(1, "#B8693A");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = "#2B2118";
    ctx.fillRect(0, 0, 256, 10);
    ctx.fillRect(0, 502, 256, 10);
    ctx.fillRect(0, 0, 10, 512);
    ctx.fillRect(246, 0, 10, 512);
    ctx.fillRect(123, 0, 10, 512);
    ctx.fillRect(0, 170, 256, 7);
    ctx.fillRect(0, 340, 256, 7);
  });
}

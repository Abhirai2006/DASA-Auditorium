import * as THREE from "three";

// Textures drawn on a canvas with the site's own fonts, so the 3D signage
// matches the HTML typography and nothing extra is downloaded.

const SERIF = '"Fraunces Variable", Georgia, serif';
const SANS = '"Instrument Sans Variable", system-ui, sans-serif';

export async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load(`400 100px ${SERIF}`),
      document.fonts.load(`italic 400 100px ${SERIF}`),
      document.fonts.load(`600 40px ${SANS}`),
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
    ctx.font = `500 92px ${SERIF}`;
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
    ctx.font = `600 34px ${SANS}`;
    spaced(ctx, "DR. ANNAJIRAO SIRUR AUDITORIUM · DHARWAD", 1024, 300, 10);
    ctx.font = `400 300px ${SERIF}`;
    spaced(ctx, "DASA", 1024, 520, 40);
    ctx.font = `italic 400 84px ${SERIF}`;
    ctx.fillText("Opening 2027", 1024, 740);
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
      ctx.font = `500 46px ${SERIF}`;
      ctx.fillText("Dr. Annajirao Sirur", 384, 820);
      ctx.fillStyle = "#776B58";
      ctx.font = `600 22px ${SANS}`;
      spaced(ctx, "ARCHIVAL PHOTO TO COME", 384, 900, 4);
    } else if (kind === "year") {
      ctx.fillStyle = "#C37547";
      ctx.font = `italic 350 260px ${SERIF}`;
      ctx.fillText("1912", 384, 430);
      ctx.fillStyle = "#F3EEE5";
      ctx.font = `400 46px ${SERIF}`;
      ctx.fillText("Dharwad becomes home", 384, 640);
      ctx.fillStyle = "#B89A72";
      ctx.font = `600 22px ${SANS}`;
      spaced(ctx, "A PHYSICIAN TRAINED IN CHENNAI", 384, 720, 4);
    } else {
      ctx.fillStyle = "#292A2B";
      ctx.font = `400 76px ${SERIF}`;
      ["Art.", "Education.", "Heritage.", "Community."].forEach((w, i) => ctx.fillText(w, 384, 280 + i * 120));
      ctx.fillStyle = "#9E5530";
      ctx.font = `600 22px ${SANS}`;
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

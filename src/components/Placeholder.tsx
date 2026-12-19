import { ImageIcon } from "lucide-react";

// Styled stand-ins for photographs that DASA will supply. Each one is clearly
// labelled so nobody mistakes it for the real venue. Swap for <img> later.

type Tone = "terracotta" | "olive" | "taupe" | "charcoal" | "sand" | "ivory";
type Art = "arches" | "stage" | "seats" | "amphitheatre" | "room" | "gallery" | "portrait" | "facade";

const tones: Record<Tone, { bg: string; a: string; b: string }> = {
  terracotta: { bg: "#C37547", a: "#A9603A", b: "#E1A57E" },
  olive: { bg: "#413A1C", a: "#2F2A13", b: "#6A5F33" },
  taupe: { bg: "#776B58", a: "#5F5545", b: "#9B8D76" },
  charcoal: { bg: "#292A2B", a: "#1D1E1F", b: "#44423D" },
  sand: { bg: "#B89A72", a: "#9C7F59", b: "#D5BD9B" },
  ivory: { bg: "#E9E1D3", a: "#D8CCB7", b: "#F7F2EA" },
};

function ArtSvg({ art, tone }: { art: Art; tone: Tone }) {
  const t = tones[tone];
  const common = { className: "ph__art", preserveAspectRatio: "xMidYMid slice", "aria-hidden": true } as const;

  switch (art) {
    case "stage":
      return (
        <svg viewBox="0 0 400 300" {...common}>
          <rect width="400" height="300" fill={t.bg} />
          <path d="M0 0h70c-10 90-10 200 0 300H0z" fill={t.a} />
          <path d="M400 0h-70c10 90 10 200 0 300h70z" fill={t.a} />
          <path d="M60 0h280v26H60z" fill={t.a} />
          <ellipse cx="200" cy="232" rx="150" ry="18" fill={t.b} opacity=".5" />
          <path d="M200 30 120 232h160z" fill={t.b} opacity=".22" />
        </svg>
      );
    case "seats":
      return (
        <svg viewBox="0 0 400 300" {...common}>
          <rect width="400" height="300" fill={t.bg} />
          {Array.from({ length: 6 }).map((_, row) => (
            <g key={row} opacity={0.35 + row * 0.1}>
              {Array.from({ length: 12 + row }).map((__, i) => (
                <rect
                  key={i}
                  x={20 + i * (360 / (12 + row)) - row * 2}
                  y={70 + row * 36}
                  width={360 / (12 + row) - 6}
                  height="22"
                  rx="8"
                  fill={row % 2 ? t.a : t.b}
                />
              ))}
            </g>
          ))}
        </svg>
      );
    case "amphitheatre":
      return (
        <svg viewBox="0 0 400 300" {...common}>
          <rect width="400" height="300" fill={t.bg} />
          {[260, 220, 180, 140, 100].map((r, i) => (
            <path
              key={r}
              d={`M${200 - r} 300a${r} ${r * 0.62} 0 0 1 ${r * 2} 0`}
              fill="none"
              stroke={i % 2 ? t.a : t.b}
              strokeWidth="14"
              opacity={0.55}
            />
          ))}
          <ellipse cx="200" cy="298" rx="62" ry="26" fill={t.b} opacity=".7" />
          <circle cx="318" cy="64" r="22" fill={t.b} opacity=".6" />
        </svg>
      );
    case "room":
      return (
        <svg viewBox="0 0 400 300" {...common}>
          <rect width="400" height="300" fill={t.bg} />
          <path d="M60 40h280v220H60z" fill={t.a} opacity=".6" />
          <path d="M60 40 0 0v300l60-40zM340 40 400 0v300l-60-40z" fill={t.b} opacity=".25" />
          <rect x="150" y="80" width="100" height="120" rx="50" fill={t.b} opacity=".35" />
        </svg>
      );
    case "gallery":
      return (
        <svg viewBox="0 0 400 300" {...common}>
          <rect width="400" height="300" fill={t.bg} />
          <rect x="40" y="70" width="90" height="120" fill={t.b} opacity=".5" />
          <rect x="155" y="50" width="100" height="140" fill={t.a} opacity=".7" />
          <rect x="280" y="90" width="80" height="100" fill={t.b} opacity=".5" />
          <path d="M0 240h400v60H0z" fill={t.a} opacity=".5" />
        </svg>
      );
    case "portrait":
      return (
        <svg viewBox="0 0 400 500" {...common}>
          <rect width="400" height="500" fill={t.bg} />
          <rect x="40" y="40" width="320" height="420" fill="none" stroke={t.b} strokeWidth="2" opacity=".6" />
          <circle cx="200" cy="200" r="72" fill={t.a} opacity=".7" />
          <path d="M80 460c0-90 54-150 120-150s120 60 120 150z" fill={t.a} opacity=".7" />
        </svg>
      );
    case "facade":
      return (
        <svg viewBox="0 0 800 500" {...common}>
          <rect width="800" height="500" fill={t.bg} />
          <path d="M0 380h800v120H0z" fill={t.a} opacity=".6" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={90 + i * 108}
              y={i % 2 ? 150 : 120}
              width="76"
              height={i % 2 ? 230 : 260}
              rx="38"
              fill={i % 2 ? t.b : "#C37547"}
              opacity={i % 2 ? 0.3 : 0.55}
            />
          ))}
          <path d="M60 100h680v12H60z" fill={t.b} opacity=".35" />
        </svg>
      );
    case "arches":
    default:
      return (
        <svg viewBox="0 0 400 300" {...common}>
          <rect width="400" height="300" fill={t.bg} />
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={34 + i * 88}
              y={i % 2 ? 90 : 70}
              width="68"
              height="260"
              rx="34"
              fill={i % 2 ? t.a : t.b}
              opacity=".55"
            />
          ))}
        </svg>
      );
  }
}

export default function Placeholder({
  label,
  tone = "sand",
  art = "arches",
  className = "",
  showLabel = true,
}: {
  label: string;
  tone?: Tone;
  art?: Art;
  className?: string;
  showLabel?: boolean;
}) {
  return (
    <div className={`ph ${className}`} role="img" aria-label={`Photo placeholder: ${label}`}>
      <ArtSvg art={art} tone={tone} />
      {showLabel && (
        <div className="ph__label">
          <span>
            <ImageIcon size={13} strokeWidth={2} aria-hidden="true" />
            {label}
          </span>
        </div>
      )}
    </div>
  );
}

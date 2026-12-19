import type { EventItem } from "@/lib/events";
import { programmes } from "@/lib/site";

// Generated poster for an event until staff upload the real one in the admin.
// Colour and shape come from the event's category, so the grid stays varied.

const looks: Record<string, { bg: string; fg: string; shape: "sun" | "arch" | "waves" | "grid" | "circles" }> = {
  music: { bg: "#413A1C", fg: "#C37547", shape: "circles" },
  dance: { bg: "#C37547", fg: "#292A2B", shape: "waves" },
  theatre: { bg: "#292A2B", fg: "#C37547", shape: "arch" },
  storytelling: { bg: "#776B58", fg: "#F3EEE5", shape: "sun" },
  talks: { bg: "#B89A72", fg: "#413A1C", shape: "grid" },
  conferences: { bg: "#B89A72", fg: "#292A2B", shape: "grid" },
  festivals: { bg: "#C37547", fg: "#F3EEE5", shape: "sun" },
  "visual-arts": { bg: "#413A1C", fg: "#B89A72", shape: "grid" },
  workshops: { bg: "#292A2B", fg: "#B89A72", shape: "circles" },
  showcases: { bg: "#776B58", fg: "#C37547", shape: "arch" },
  community: { bg: "#413A1C", fg: "#C37547", shape: "waves" },
};

const words: Record<string, string> = {
  music: "Music",
  dance: "Dance",
  theatre: "Theatre",
  storytelling: "Stories",
  talks: "Talks",
  conferences: "Ideas",
  festivals: "Festival",
  "visual-arts": "Craft",
  workshops: "Learn",
  showcases: "Young",
  community: "Together",
};

function Shape({ shape, fg }: { shape: string; fg: string }) {
  switch (shape) {
    case "circles":
      return (
        <g fill="none" stroke={fg} strokeWidth="2" opacity=".75">
          {[30, 60, 90, 120, 150].map((r) => (
            <circle key={r} cx="80" cy="90" r={r} />
          ))}
        </g>
      );
    case "waves":
      return (
        <g fill="none" stroke={fg} strokeWidth="3" opacity=".7">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M-20 ${60 + i * 26} q60 -40 120 0 t120 0 t120 0 t120 0`} />
          ))}
        </g>
      );
    case "arch":
      return (
        <g fill={fg}>
          <path d="M110 300V140a80 80 0 0 1 160 0v160z" opacity=".85" />
          <path d="M150 300V160a40 40 0 0 1 80 0v140z" fill="#000" opacity=".2" />
        </g>
      );
    case "grid":
      return (
        <g fill={fg} opacity=".8">
          {Array.from({ length: 5 }).map((_, r) =>
            Array.from({ length: 7 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={20 + c * 50} y={20 + r * 46} width="18" height="18" rx={(r + c) % 2 ? 9 : 2} />
            ))
          )}
        </g>
      );
    case "sun":
    default:
      return (
        <g fill={fg}>
          <circle cx="280" cy="80" r="56" opacity=".9" />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect
              key={i}
              x="278"
              y="-6"
              width="4"
              height="28"
              transform={`rotate(${i * 30} 280 80)`}
              opacity=".6"
            />
          ))}
        </g>
      );
  }
}

export default function Poster({ event, showTag = true }: { event: EventItem; showTag?: boolean }) {
  const look = looks[event.category] ?? looks.music;
  const word = words[event.category] ?? "DASA";
  const name = programmes.find((p) => p.id === event.category)?.name ?? "Event";

  return (
    <div
      className="poster"
      style={{ background: look.bg }}
      role="img"
      aria-label={`Poster placeholder for ${event.title} (${name})`}
    >
      <svg className="poster__art" viewBox="0 0 380 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <Shape shape={look.shape} fg={look.fg} />
      </svg>
      {showTag && <span className="poster__tag">Poster placeholder</span>}
      <span className="poster__word" aria-hidden="true">
        {word}
      </span>
    </div>
  );
}

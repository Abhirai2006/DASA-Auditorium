// A quiet frame for photographs DASA will supply. Deliberately plain: it should
// read as "image to come", not as an illustration of the venue.

type Tone = "terracotta" | "olive" | "taupe" | "charcoal" | "sand" | "ivory";

export default function Placeholder({
  label,
  tone = "sand",
  className = "",
  showLabel = true,
}: {
  label: string;
  tone?: Tone;
  art?: string; // kept for compatibility; no longer drawn
  className?: string;
  showLabel?: boolean;
}) {
  const dark = tone === "olive" || tone === "charcoal" || tone === "taupe";
  return (
    <div
      className={`ph ${dark ? "ph--dark" : ""} ${className}`}
      role="img"
      aria-label={`Photograph to follow: ${label}`}
    >
      {showLabel && (
        <span className="ph__label">
          <span>{label}</span>
          <small>Photograph to follow</small>
        </span>
      )}
    </div>
  );
}

/** A still rendered from the 3D model, clearly captioned as an impression. */
export function Render({
  name,
  alt,
  className = "",
}: {
  name: "facade" | "arcade" | "doors" | "foyer" | "hall" | "seats" | "stage";
  alt: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, images are already optimised WebP
    <img
      className={`render ${className}`}
      src={`/images/render-${name}.webp`}
      alt={`${alt} (artistic impression)`}
      width={1600}
      height={1000}
      loading="lazy"
      decoding="async"
    />
  );
}

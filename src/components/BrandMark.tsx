// Temporary wordmark until DASA's approved logo is supplied.
// A simple arch drawn from the building's terracotta, plus the short name.

export function ArchMark({ className = "brand__mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 38 44" fill="none" aria-hidden="true">
      <path d="M2 43V19a17 17 0 0 1 34 0v24" stroke="currentColor" strokeWidth="2" />
      <path d="M11 43V21a8 8 0 0 1 16 0v22" fill="#C37547" />
    </svg>
  );
}

export default function BrandMark() {
  return (
    <span className="brand">
      <ArchMark />
      <span className="brand__text">
        <strong>DASA</strong>
        <small>Dharwad</small>
      </span>
    </span>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

// A short "curtain rise" on the first visit of a session.
// The motion itself is pure CSS, so the page is never left covered even if
// JavaScript fails. JS only skips it on repeat visits and removes it afterwards.
export default function Curtain() {
  const [show, setShow] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const seen = sessionStorage.getItem("dasa-curtain");
    // Repeat visit: hide at once, then unmount.
    if (seen && ref.current) ref.current.style.display = "none";
    sessionStorage.setItem("dasa-curtain", "1");
    const t = setTimeout(() => setShow(false), seen ? 0 : 2300);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div className="curtain-wrap" aria-hidden="true" ref={ref}>
      <div className="curtain">
        <div className="curtain__panel curtain__panel--l" />
        <div className="curtain__panel curtain__panel--r" />
      </div>
      <div className="curtain__mark">
        <span>DASA</span>
      </div>
    </div>
  );
}

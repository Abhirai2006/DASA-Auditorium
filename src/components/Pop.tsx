"use client";

import { useEffect, useRef } from "react";
import { from } from "@/lib/useFrame";

type Tag = "h1" | "h2" | "h3" | "p" | "span";

/**
 * Text whose letters (or words) fly in from different sides and settle.
 * Screen readers get the plain sentence; the pieces are hidden from them.
 */
export default function Pop({
  text, as: As = "h2", by = "letter", className = "", id, delay = 0,
}: {
  text: string; as?: Tag; by?: "letter" | "word"; className?: string; id?: string; delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("is-in");
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const words = text.split(" ");
  const total = by === "word" ? words.length : text.length;
  const starts = words.map((_, w) => words.slice(0, w).join(" ").length + (w ? 1 : 0));
  const piece = (s: string, i: number) => {
    const [x, y, r] = from(i, total);
    return (
      <span key={i} className="pop__l" style={{ "--x": `${x * 1.6}em`, "--y": `${y * 1.1}em`, "--r": `${r}deg`, "--i": i } as React.CSSProperties}>
        {s}
      </span>
    );
  };
  return (
    <As ref={ref as never} id={id} className={`pop ${className}`} style={{ "--d": `${delay}s` } as React.CSSProperties}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <span key={wi}>
            {wi > 0 && " "}
            <span className="pop__w">{by === "word" ? piece(w, wi) : [...w].map((ch, k) => piece(ch, starts[wi] + k))}</span>
          </span>
        ))}
      </span>
    </As>
  );
}

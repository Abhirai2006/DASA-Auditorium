"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return <span ref={ref}>{value}</span>;
}

// Seating is "approximately 400" per the content pack; the final figure is still to be confirmed.
export default function Stats() {
  return (
    <section className="stats-band" aria-label="DASA at a glance">
      <div className="container">
        <dl className="stats">
          <div className="stat">
            <dt className="stat__label">Seats in the main auditorium</dt>
            <dd className="stat__value">
              <small>~</small>
              <Count to={400} />
            </dd>
          </div>
          <div className="stat">
            <dt className="stat__label">Spaces to perform, rehearse, meet and exhibit</dt>
            <dd className="stat__value">
              <Count to={5} />
            </dd>
          </div>
          <div className="stat">
            <dt className="stat__label">Kinds of programmes, from music to masterclasses</dt>
            <dd className="stat__value">
              <Count to={11} />
            </dd>
          </div>
          <div className="stat">
            <dt className="stat__label">Opening year</dt>
            <dd className="stat__value">
              <Count to={2027} />
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import Placeholder from "./Placeholder";
import Reveal, { MaskedLines } from "./Reveal";
import { spaces } from "@/lib/site";

const art = {
  "main-auditorium": { art: "seats", tone: "terracotta" },
  amphitheatre: { art: "amphitheatre", tone: "sand" },
  "rehearsal-room": { art: "room", tone: "taupe" },
  "conference-room": { art: "room", tone: "charcoal" },
  "exhibition-space": { art: "gallery", tone: "ivory" },
} as const;

export default function Spaces() {
  const [active, setActive] = useState(spaces[0].id);
  const reduce = useReducedMotion();
  const current = spaces.find((s) => s.id === active) ?? spaces[0];
  const look = art[current.id as keyof typeof art];

  return (
    <section className="section section--dark" id="spaces" aria-labelledby="spaces-title">
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            <Reveal>
              <span className="eyebrow">Spaces</span>
            </Reveal>
            <MaskedLines
              as="h2"
              className="display h2"
              lines={[
                "Five spaces,",
                <>
                  one <em>stage</em> for Dharwad.
                </>,
              ]}
            />
            <span id="spaces-title" className="sr-only">
              Spaces
            </span>
          </div>
          <Reveal delay={0.1}>
            <p className="lead muted">
              An indoor auditorium and an open-air amphitheatre, with rooms to rehearse, meet and exhibit. Spaces
              can be made available for performances, cultural events, educational programmes and conferences.
            </p>
          </Reveal>
        </div>

        <div className="spaces__layout">
          <ul className="spaces__list">
            {spaces.map((s, i) => {
              const isOpen = s.id === active;
              const l = art[s.id as keyof typeof art];
              return (
                <li key={s.id} className={`space-item ${isOpen ? "space-item--active" : ""}`}>
                  <button
                    className="space-item__btn"
                    aria-expanded={isOpen}
                    aria-controls={`space-${s.id}`}
                    onClick={() => setActive(s.id)}
                    onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setActive(s.id)}
                  >
                    <span className="space-item__num">0{i + 1}</span>
                    <span className="space-item__name">{s.name}</span>
                    <span className="space-item__icon" aria-hidden="true">
                      <Plus size={18} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`space-${s.id}`}
                        className="space-item__panel"
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div className="space-item__panel-inner">
                          <span className="space-item__kind">{s.kind}</span>
                          <p className="space-item__summary">{s.summary}</p>
                          <ul className="space-item__uses" aria-label="Suited to">
                            {s.uses.map((u) => (
                              <li key={u}>{u}</li>
                            ))}
                          </ul>
                          <div className="space-item__mobile-media">
                            <Placeholder label={`${s.name} photo`} tone={l.tone} art={l.art} />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          <div className="spaces__stage" aria-hidden="true">
            <div className="spaces__frame">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={current.id}
                  style={{ position: "absolute", inset: 0 }}
                  initial={reduce ? false : { clipPath: "inset(100% 0 0 0)", scale: 1.08 }}
                  animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
                  exit={{ opacity: 1 }}
                  transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
                >
                  <Placeholder label={`${current.name} photo`} tone={look.tone} art={look.art} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="spaces__caption">
              <strong>{current.name}</strong>
              <span>{current.kind}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

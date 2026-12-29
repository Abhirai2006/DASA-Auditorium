"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import Reveal from "./Reveal";
import Booking from "./Booking";
import { spaces } from "@/lib/site";

export default function Spaces() {
  const [active, setActive] = useState<string | null>(spaces[0].id);
  const reduce = useReducedMotion();

  return (
    <section className="sec sec--terra" id="spaces" aria-labelledby="spaces-title">
      <div className="container">
        <Reveal className="head">
          <h2 id="spaces-title">Five spaces</h2>
        </Reveal>

        <ul className={`rooms ${active ? "has-open" : ""}`}>
          {spaces.map((s) => {
            const open = s.id === active;
            return (
              <li key={s.id} className={open ? "is-open" : ""}>
                <h3>
                  <button aria-expanded={open} aria-controls={`space-${s.id}`} onClick={() => setActive(open ? null : s.id)}>
                    <span>{s.name}</span>
                    <Plus size={26} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={`space-${s.id}`}
                      className="rooms__panel"
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduce ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div>
                        <p>{s.summary}</p>
                        <p className="rooms__kind">{s.kind}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>

        <Booking />
      </div>
    </section>
  );
}

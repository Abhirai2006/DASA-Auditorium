"use client";

import { ArrowDownRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Reveal, { MaskedLines } from "./Reveal";
import { programmes } from "@/lib/site";
import { scrollToId } from "./SmoothScroll";

/** Ask the What's On section to filter by a category, then scroll to it. */
export function showCategory(id: string) {
  window.dispatchEvent(new CustomEvent("dasa:filter", { detail: id }));
  scrollToId("whats-on");
}

export default function Programmes() {
  const reduce = useReducedMotion();
  // The hover fill grows from wherever the pointer enters the tile.
  const track = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--py", `${e.clientY - r.top}px`);
  };

  return (
    <section className="section" id="programmes" aria-labelledby="programmes-title">
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            <Reveal>
              <span className="eyebrow">Programmes</span>
            </Reveal>
            <MaskedLines
              as="h2"
              className="display h2"
              lines={[
                "Every art form,",
                <>
                  every <em>audience.</em>
                </>,
              ]}
            />
            <span id="programmes-title" className="sr-only">
              Programmes
            </span>
          </div>
          <Reveal delay={0.1}>
            <p className="lead muted">
              From classical music to school showcases, DASA&apos;s programme spans performance, learning and
              community. Choose a programme to see what&apos;s coming up.
            </p>
          </Reveal>
        </div>

        <div className="programmes__grid">
          {programmes.map((p, i) => (
              <motion.button
                key={p.id}
                className="programme"
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                transition={{ duration: 0.8, delay: (i % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
                onPointerEnter={track}
                onPointerMove={track}
                onClick={() => showCategory(p.id)}
                aria-label={`${p.name}: see upcoming events`}
              >
                <span className="programme__num">{String(i + 1).padStart(2, "0")}</span>
                <span className="programme__name">{p.name}</span>
                <span className="programme__blurb">{p.blurb}</span>
                <span className="programme__go" aria-hidden="true">
                  See events <ArrowDownRight size={14} />
                </span>
              </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

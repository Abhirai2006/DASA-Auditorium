"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import Placeholder from "./Placeholder";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import { legacy, principles } from "@/lib/site";

export function Legacy() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="sec" id="legacy" aria-labelledby="legacy-title">
      <div className="container">
        <SectionHead
          id="legacy-title"
          label="Legacy"
          title="Dr. Annajirao Sirur"
          intro={
            <p>
              DASA is named in honour of a physician who made Dharwad his home in 1912. The institution carries his
              name into a new chapter, rooted in the city&apos;s cultural and educational heritage.
            </p>
          }
        />

        <div className="legacy">
          <Reveal className="legacy__portrait">
            <Placeholder label="Archival portrait" tone="taupe" art="portrait" />
            <p className="caption">Dr. Annajirao Sirur. Archival photograph and caption to be supplied by the family.</p>
          </Reveal>

          <ol className="timeline" ref={ref}>
            <span className="timeline__track" aria-hidden="true" />
            <motion.span className="timeline__progress" aria-hidden="true" style={reduce ? { scaleY: 1 } : { scaleY }} />
            {legacy.map((item, i) => (
              <Reveal as="li" key={item.title} className="timeline__item" delay={i * 0.03}>
                <span className="timeline__year">{item.year}</span>
                <div>
                  <h3 className="timeline__title">{item.title}</h3>
                  <p className="timeline__body">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Principles() {
  return (
    <section className="sec sec--olive" aria-labelledby="principles-title">
      <div className="container">
        <SectionHead
          id="principles-title"
          label="Principles"
          title="Inclusive, independent, non-partisan."
          intro={
            <p>
              DASA welcomes people of all beliefs and backgrounds. It has no affiliation to, and does not endorse,
              any political party or religious organisation.
            </p>
          }
        />
        <ul className="principles">
          {principles.map((p, i) => (
            <Reveal as="li" key={p.title} className="principle" delay={i * 0.06}>
              <span className="principle__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

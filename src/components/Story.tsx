"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Compass, HandHeart, Scale, Sparkles } from "lucide-react";
import Placeholder from "./Placeholder";
import Reveal, { MaskedLines } from "./Reveal";
import { audiences, legacy, principles } from "@/lib/site";

export function Welcome() {
  return (
    <section className="section section--olive" aria-labelledby="welcome-title">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Who DASA is for</span>
        </Reveal>
        <MaskedLines
          as="h2"
          className="display h2"
          lines={[
            "A place that",
            <>
              <em>welcomes</em> everyone.
            </>,
          ]}
        />
        <span id="welcome-title" className="sr-only">
          Who DASA is for
        </span>
        <ul className="welcome__cloud">
          {audiences.map((a, i) => (
            <Reveal as="li" key={a} className="welcome__word" delay={i * 0.04} y={16}>
              {a}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Legacy() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="section" id="legacy" aria-labelledby="legacy-title">
      <div className="container">
        <div className="legacy__layout">
          <div className="legacy__portrait">
            <Reveal>
              <span className="eyebrow">Legacy</span>
            </Reveal>
            <MaskedLines
              as="h2"
              className="display h2"
              lines={[
                "In honour of",
                <>
                  <em>Dr. Annajirao</em>
                </>,
                <>
                  <em>Sirur.</em>
                </>,
              ]}
            />
            <span id="legacy-title" className="sr-only">
              Legacy: Dr. Annajirao Sirur
            </span>
            <Reveal delay={0.1} style={{ marginTop: 40 }}>
              <Placeholder label="Portrait or archival photo" tone="taupe" art="portrait" />
              <p className="legacy__caption">
                Archival photograph of Dr. Annajirao Sirur, with caption, to be supplied.
              </p>
            </Reveal>
          </div>

          <ol className="timeline" ref={ref}>
            <span className="timeline__track" aria-hidden="true" />
            <motion.span
              className="timeline__progress"
              aria-hidden="true"
              style={reduce ? { scaleY: 1 } : { scaleY }}
            />
            {legacy.map((item, i) => (
              <TimelineItem key={item.title} item={item} index={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function TimelineItem({ item, index }: { item: (typeof legacy)[number]; index: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      className="timeline__item"
      initial={reduce ? false : { opacity: 0, x: 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "0px 0px -25% 0px" }}
      transition={{ duration: 0.8, delay: index * 0.03, ease: [0.22, 1, 0.36, 1] }}
      onViewportEnter={(e) => e?.target.classList.add("timeline__item--on")}
    >
      <span className="timeline__dot" aria-hidden="true" />
      <div className="timeline__year">{item.year}</div>
      <h3 className="timeline__title">{item.title}</h3>
      <p className="timeline__body">{item.body}</p>
    </motion.li>
  );
}

const icons = [HandHeart, Scale, Sparkles, Compass];

export function Principles() {
  return (
    <section className="section section--dark" aria-labelledby="principles-title">
      <div className="container">
        <div className="section-head section-head--split">
          <div>
            <Reveal>
              <span className="eyebrow">Vision &amp; principles</span>
            </Reveal>
            <MaskedLines
              as="h2"
              className="display h2"
              lines={["What we", <><em>stand</em> for.</>]}
            />
            <span id="principles-title" className="sr-only">
              Vision and principles
            </span>
          </div>
          <Reveal delay={0.1}>
            <p className="lead muted">
              A vibrant, inclusive and professionally managed cultural institution, bringing together art,
              education, heritage and community.
            </p>
          </Reveal>
        </div>

        <ul className="principles__grid">
          {principles.map((p, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Reveal as="li" className="principle" key={p.title} delay={i * 0.08}>
                <span className="principle__icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </Reveal>
            );
          })}
        </ul>

        <MaskedLines
          as="p"
          className="display manifesto"
          lines={[
            "A cultural institution.",
            <>
              A platform for <em>opportunity.</em>
            </>,
            "A catalyst for community development.",
          ]}
        />
      </div>
    </section>
  );
}

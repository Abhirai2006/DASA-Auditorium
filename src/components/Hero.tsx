"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Placeholder from "./Placeholder";
import { site } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  // Wait for the curtain on a first visit; start straight away otherwise.
  const [start] = useState(() =>
    typeof window !== "undefined" && !sessionStorage.getItem("dasa-curtain") ? 1.25 : 0.15
  );

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  // Stage light follows the pointer.
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const line = (text: React.ReactNode, i: number) => (
    <span className="line" key={i}>
      <motion.span
        initial={reduce ? false : { y: "110%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.1, delay: start + i * 0.1, ease }}
      >
        {text}
      </motion.span>
    </span>
  );

  const fadeUp = (d: number) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: start + d, ease },
  });

  return (
    <section className="hero" id="top" ref={ref} onPointerMove={onMove} aria-labelledby="hero-title">
      <motion.div className="hero__bg" style={reduce ? undefined : { y: bgY }}>
        <Placeholder label="Exterior render / venue film" tone="olive" art="facade" />
      </motion.div>
      <div className="hero__spot" aria-hidden="true" />

      <motion.div className="container hero__content" style={reduce ? undefined : { y: contentY, opacity: fade }}>
        <motion.div className="hero__kicker" {...fadeUp(0)}>
          <span>{site.region}</span>
          <span className="hero__pill">
            <i aria-hidden="true" />
            {site.openingLabel}
          </span>
        </motion.div>

        <h1 className="display h1 hero__title" id="hero-title">
          {line("More than", 0)}
          {line(
            <>
              a <em>venue.</em>
            </>,
            1
          )}
        </h1>

        <div className="hero__bottom">
          <motion.p className="hero__name" {...fadeUp(0.35)}>
            <strong>{site.name}</strong>
            The auditorium is the space; the institution is the impact.
          </motion.p>
          <motion.p className="hero__positioning" {...fadeUp(0.45)}>
            {site.positioning.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </motion.p>
          <motion.div className="hero__actions" {...fadeUp(0.55)}>
            <a className="btn" href="#whats-on">
              What&apos;s on <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="btn btn--ghost" href="#enquire">
              Hire the venue
            </a>
          </motion.div>
        </div>
      </motion.div>

      <span className="hero__scroll" aria-hidden="true">
        Scroll
      </span>
    </section>
  );
}

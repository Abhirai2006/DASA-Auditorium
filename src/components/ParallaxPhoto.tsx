"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { Photo } from "@/lib/photos";

/**
 * A photo that wipes into view from the bottom as it enters the screen, then
 * drifts slightly slower than the page (parallax). Static for reduced motion.
 */
export default function ParallaxPhoto({
  photo,
  className = "",
  strength = 12,
  alt,
}: {
  photo: Photo;
  className?: string;
  strength?: number; // % of drift
  alt?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);

  return (
    <motion.div
      ref={ref}
      className={`pphoto ${className}`}
      initial={reduce ? false : { clipPath: "inset(100% 0 0 0)" }}
      whileInView={{ clipPath: "inset(0% 0 0 0)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.img
        src={photo.src}
        alt={alt ?? photo.alt}
        width={photo.w}
        height={photo.h}
        loading="lazy"
        decoding="async"
        style={reduce ? undefined : { y, scale: 1 + (strength * 2) / 100 }}
      />
    </motion.div>
  );
}

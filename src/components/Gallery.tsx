"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { photos } from "@/lib/photos";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import { galleryItems } from "@/lib/site";
import { lockScroll } from "./SmoothScroll";

export default function Gallery() {
  const [index, setIndex] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const count = galleryItems.length;

  const open = (i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setIndex(i);
  };
  const close = useCallback(() => {
    setIndex(null);
    lastFocus.current?.focus();
  }, []);
  const go = useCallback(
    (delta: number) => {
      setDir(delta);
      setIndex((i) => (i === null ? i : (i + delta + count) % count));
    },
    [count]
  );

  useEffect(() => {
    const isOpen = index !== null;
    lockScroll(isOpen);
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // Only re-run when the lightbox opens or closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index === null, close, go]);

  return (
    <section className="sec" id="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <SectionHead
          id="gallery-title"
          label="Gallery"
          title="Performances & people"
          intro={<p>Representative photographs of the performances and activities DASA will host. DASA&apos;s own photographs, including the building, will replace them.</p>}
        />

        <div className="gallery__grid">
          {galleryItems.map((g, i) => (
            <Reveal
              key={g.photo}
              delay={(i % 4) * 0.05}
              className={`gallery__item gallery__item--${g.ratio}`}
              style={{ position: "relative" }}
            >
              <button
                onClick={() => open(i)}
                aria-label={`Open photo: ${photos[g.photo].alt}`}
                style={{ position: "absolute", inset: 0, width: "100%", textAlign: "left" }}
                className="gallery__item"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
                <img className="photo" src={photos[g.photo].src} alt="" loading="lazy" decoding="async" />
                <span className="gallery__zoom" aria-hidden="true">
                  <Maximize2 size={16} />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {index !== null && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="lightbox__top">
              <span>
                {photos[galleryItems[index].photo].alt}. Photo: {photos[galleryItems[index].photo].credit} / Unsplash
              </span>
              <button ref={closeRef} className="icon-btn" onClick={close} aria-label="Close gallery">
                <X size={18} />
              </button>
            </div>
            <div className="lightbox__stage">
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div
                  key={index}
                  className="lightbox__frame"
                  initial={reduce ? false : { opacity: 0, x: 60 * dir }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: -60 * dir }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  drag={reduce ? false : "x"}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.4}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -80) go(1);
                    else if (info.offset.x > 80) go(-1);
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
                  <img className="photo photo--contain" src={photos[galleryItems[index].photo].src} alt={photos[galleryItems[index].photo].alt} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="lightbox__controls">
              <button className="icon-btn" onClick={() => go(-1)} aria-label="Previous photo">
                <ChevronLeft size={18} />
              </button>
              <span aria-live="polite">
                {index + 1} / {count}
              </span>
              <button className="icon-btn" onClick={() => go(1)} aria-label="Next photo">
                <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

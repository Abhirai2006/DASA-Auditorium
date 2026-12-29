"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useGallery } from "@/lib/content";
import Showcase from "./Showcase";
import { lockScroll } from "./SmoothScroll";

export default function Gallery() {
  const [index, setIndex] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const film = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = film.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && el.classList.add("is-in"), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const boxRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const galleryItems = useGallery();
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
      if (e.key === "Tab") {
        // Keep keyboard focus inside the viewer while it is open.
        const all = [...(boxRef.current?.querySelectorAll<HTMLElement>("button") ?? [])];
        if (!all.length) return;
        const at = all.indexOf(document.activeElement as HTMLElement);
        const next = e.shiftKey ? (at <= 0 ? all.length - 1 : at - 1) : at === all.length - 1 ? 0 : at + 1;
        e.preventDefault();
        all[next].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // Only re-run when the lightbox opens or closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index === null, close, go]);

  return (
    <section className="gallery" id="gallery" aria-labelledby="gallery-title">
      <Showcase photo={galleryItems[0]} onOpen={() => open(0)} />
      <ul ref={film} className="film" tabIndex={0} aria-label="Photographs, scroll sideways for more">
        {galleryItems.map((g, i) =>
          i === 0 ? null : (
            <li key={g.src} style={{ "--i": i - 1 } as React.CSSProperties}>
              <button onClick={() => open(i)} data-cue="Open" aria-label={`Open photo: ${g.caption}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
                <img src={g.src} alt="" loading="lazy" decoding="async" />
              </button>
            </li>
          )
        )}
      </ul>
      {galleryItems.some((g) => g.credit?.endsWith("/ Unsplash")) && (
        <p className="container film__note">Representative photographs. DASA&apos;s own will replace them.</p>
      )}

      <AnimatePresence>
        {index !== null && (
          <motion.div
            ref={boxRef}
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
                {galleryItems[index].caption}
                {galleryItems[index].credit ? `. Photo: ${galleryItems[index].credit}` : ""}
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
                  <img className="photo photo--contain" src={galleryItems[index].src} alt={galleryItems[index].caption} />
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

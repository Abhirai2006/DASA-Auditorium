"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import BrandMark from "./BrandMark";
import { nav, site } from "@/lib/site";
import { lockScroll } from "./SmoothScroll";

export default function Header({ onHome = true }: { onHome?: boolean }) {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const lastY = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  // Solid background after the hero; hide while scrolling down, show on the way up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      // Stay transparent over the photo hero; go solid once past it.
      const hero = document.querySelector<HTMLElement>(".hero");
      const overHero = hero ? hero.getBoundingClientRect().bottom > 80 : false;
      setSolid(y > 60 && !overHero);
      setHidden(y > 640 && y > lastY.current + 4);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view.
  useEffect(() => {
    if (!onHome) return;
    const sections = nav
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [onHome]);

  // Menu: lock scroll, close on Escape, return focus to the toggle.
  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const classes = [
    "header",
    solid && "header--solid",
    hidden && !open && "header--hidden",
    open && "header--menu-open",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={classes}>
        <div className="container header__inner">
          <Link href={onHome ? "#top" : "/"} aria-label={`${site.shortBrand}, home`} onClick={() => setOpen(false)}>
            <BrandMark />
          </Link>

          <nav className="nav" aria-label="Main">
            {nav.map((n) => (
              <a key={n.id} href={href(n.id)} aria-current={active === n.id ? "true" : undefined}>
                {n.label}
              </a>
            ))}
          </nav>

          <div className="header__cta">
            <a className="btn" href={href("enquire")}>
              Enquire <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          <button
            ref={toggleRef}
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
            <span className="menu-toggle__icon" aria-hidden="true" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at 92% 4%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at 92% 4%)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          >
            <nav aria-label="Mobile">
              {[...nav, { id: "enquire", label: "Enquire" }].map((n, i) => (
                <motion.a
                  key={n.id}
                  href={href(n.id)}
                  onClick={() => setOpen(false)}
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  {n.label}
                </motion.a>
              ))}
            </nav>
            <div className="mobile-menu__foot">
              <span>{site.name}</span>
              <span>{site.region}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

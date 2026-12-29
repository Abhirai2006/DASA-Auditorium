"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Pop from "./Pop";
import Rangoli from "./Rangoli";
import Reveal from "./Reveal";
import { site } from "@/lib/site";

// Copy follows the content pack, in the client's own words where possible.
export default function About() {
  // Holds in place while the next section slides over it, even when taller than the screen.
  const sec = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    const fit = () => (el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);
  return (
    <div className="lap">
    <section ref={sec} className="sec about__sec" aria-labelledby="about-title" id="about">
      <div className="about__float">
        <div data-drift="-0.14">
          <Rangoli className="about__rangoli" />
        </div>
      </div>
      <div className="container about">
        <Pop className="about__lead" id="about-title" by="word" text="A cultural institution for Dharwad, open to everyone" />
        <Reveal className="about__text" delay={0.08}>
          <p>
            The {site.name} is a professionally managed auditorium, a cultural platform and a community-facing
            institution. It uses arts, culture and education to create access, nurture talent, preserve heritage and
            strengthen communities.
          </p>
          <p>
            It is inclusive, independent and non-partisan. Its doors are open to artists and artisans, students and
            schools, families, senior citizens and audiences from Dharwad and the neighbouring districts.
          </p>
          <Link className="link-arrow" href="/trust/">
            About the trust <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <div className="about__funder">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/nnp-dark.png" alt="" width={900} height={379} loading="lazy" />
            <p>{site.supporterLine}</p>
          </div>
        </Reveal>
      </div>
    </section>
    </div>
  );
}

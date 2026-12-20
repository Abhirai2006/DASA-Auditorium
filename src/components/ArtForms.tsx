"use client";

import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import { scrollToId } from "./SmoothScroll";
import { photos, type PhotoKey } from "@/lib/photos";

// "Explore by art form": a row of photo cards. Each one filters What's On.
const forms: { id: string; label: string; photo: PhotoKey }[] = [
  { id: "music", label: "Music", photo: "musicSitar" },
  { id: "dance", label: "Dance", photo: "danceSolo" },
  { id: "theatre", label: "Theatre", photo: "theatreEnsemble" },
  { id: "storytelling", label: "Yakshagana & storytelling", photo: "yakshaganaPortrait" },
  { id: "showcases", label: "School & college showcases", photo: "schoolDance" },
  { id: "workshops", label: "Workshops & masterclasses", photo: "workshopTabla" },
  { id: "visual-arts", label: "Visual arts & crafts", photo: "craftsClay" },
];

function showCategory(id: string) {
  window.dispatchEvent(new CustomEvent("dasa:filter", { detail: id }));
  scrollToId("whats-on");
}

export default function ArtForms() {
  return (
    <section className="sec" aria-labelledby="artforms-title">
      <div className="container">
        <SectionHead
          id="artforms-title"
          label="Programme"
          title="Explore by art form"
          intro={
            <p>
              Classical, folk and contemporary music and dance, theatre and Yakshagana, exhibitions, workshops, and a
              stage for schools and colleges.
            </p>
          }
        />
      </div>
      <div className="artforms" role="list">
        {forms.map((f, i) => {
          const ph = photos[f.photo];
          return (
            <Reveal key={f.id} role="listitem" className="artform-wrap" delay={(i % 4) * 0.06}>
              <button className="artform" onClick={() => showCategory(f.id)} aria-label={`${f.label}: see events`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
                <img src={ph.src} alt="" width={ph.w} height={ph.h} loading="lazy" decoding="async" />
                <span className="artform__label">
                  {f.label}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

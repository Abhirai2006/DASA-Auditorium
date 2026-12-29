import Link from "next/link";
import Reveal from "./Reveal";
import { photos, type PhotoKey } from "@/lib/photos";

// One strip of photographs; the one you point at (or tab to) opens out.
const forms: { id: string; label: string; photo: PhotoKey }[] = [
  { id: "dance", label: "Dance", photo: "danceDuet" },
  { id: "music", label: "Music", photo: "musicSitar" },
  { id: "storytelling", label: "Yakshagana", photo: "yakshaganaPortrait" },
  { id: "theatre", label: "Theatre", photo: "theatreEnsemble" },
  { id: "showcases", label: "Schools", photo: "schoolDance" },
  { id: "visual-arts", label: "Crafts", photo: "craftsPottery" },
];

export default function ArtForms() {
  return (
    <section className="sec sec--tight" aria-labelledby="forms-title">
      <div className="container">
        <Reveal className="head">
          <h2 id="forms-title">Find your art form</h2>
        </Reveal>
        <Reveal delay={0.08}>
          <ul className="strip">
            {forms.map((f) => {
              const ph = photos[f.photo];
              return (
                <li key={f.id}>
                  <Link href={`/whats-on/?category=${f.id}`} aria-label={`${f.label}: see events`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
                    <img src={ph.src} alt="" width={ph.w} height={ph.h} loading="lazy" decoding="async" />
                    <span>{f.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

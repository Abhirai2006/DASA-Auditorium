import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Pop from "./Pop";
import Rangoli from "./Rangoli";
import Reveal from "./Reveal";
import { site } from "@/lib/site";

// Copy follows the content pack, in the client's own words where possible.
export default function About() {
  return (
    <section className="sec about__sec" aria-labelledby="about-title" id="about">
      <Rangoli className="about__rangoli" />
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
  );
}

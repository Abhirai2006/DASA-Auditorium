import Link from "next/link";
import { photos } from "@/lib/photos";
import Reveal from "./Reveal";
import ParallaxPhoto from "./ParallaxPhoto";
import SectionHead from "./SectionHead";
import { site, spaces } from "@/lib/site";

// Copy follows the content pack, in the client's own words where possible.
export default function About() {
  return (
    <section className="sec" aria-labelledby="about-title" id="about">
      <div className="container">
        <SectionHead
          id="about-title"
          label="About"
          title="A cultural institution for Dharwad."
          intro={
            <>
              <p>
                The {site.name} is a professionally managed auditorium, a cultural platform and a community-facing
                institution. It uses arts, culture and education to create access, nurture talent, preserve heritage and
                strengthen communities.
              </p>
              <p>
                Its doors are open to artists and artisans, students and schools, families, senior citizens and
                audiences from Dharwad and the neighbouring districts.
              </p>
            </>
          }
        />

        <div className="about__body">
          <div className="about__figure about__collage">
            <ParallaxPhoto photo={photos.musicConcert} className="collage__a" strength={8} />
            <ParallaxPhoto photo={photos.danceSolo} className="collage__b" strength={16} />
            <ParallaxPhoto photo={photos.schoolChoir} className="collage__c" strength={22} />
            <p className="caption collage__caption">Representative photographs from Unsplash.</p>
          </div>

          <Reveal className="about__facts" delay={0.1}>
            <dl>
              {spaces.map((s) => (
                <div key={s.id}>
                  <dt>{s.name}</dt>
                  <dd>{s.kind}</dd>
                </div>
              ))}
            </dl>
            <div className="funder">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/nnp-dark.png" alt={site.supporter} width={900} height={379} />
              <p>{site.supporterLine}</p>
              <Link className="link-arrow" href="/trust/">
                About the trust
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

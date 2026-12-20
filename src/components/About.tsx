import { photos } from "@/lib/photos";
import Reveal from "./Reveal";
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
          <Reveal className="about__figure">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export; pre-sized WebP */}
            <img
              className="photo"
              src={photos.musicConcert.src}
              alt={photos.musicConcert.alt}
              width={photos.musicConcert.w}
              height={photos.musicConcert.h}
              loading="lazy"
            />
            <p className="caption">Representative photograph: {photos.musicConcert.credit} / Unsplash.</p>
          </Reveal>

          <Reveal className="about__facts" delay={0.1}>
            <dl>
              {spaces.map((s) => (
                <div key={s.id}>
                  <dt>{s.name}</dt>
                  <dd>{s.kind}</dd>
                </div>
              ))}
              <div>
                <dt>Supported by</dt>
                <dd>{site.supporter}</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

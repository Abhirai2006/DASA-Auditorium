import Placeholder from "./Placeholder";
import Reveal, { MaskedLines } from "./Reveal";
import Stats from "./Stats";
import { programmes, site } from "@/lib/site";

export function Marquee() {
  const items = programmes.map((p) => p.name);
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[...items, ...items].map((t, i) => (
          <span className="marquee__item" key={i}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

const pillars = [
  {
    title: "A cultural institution",
    body: "Vibrant, inclusive and professionally managed, bringing together art, education, heritage and community.",
  },
  {
    title: "A platform for opportunity",
    body: "Where artists perform, exhibit, learn, collaborate and earn, and where young talent is nurtured.",
  },
  {
    title: "A catalyst for community",
    body: "Preserving local traditions, supporting creative livelihoods and making culture more accessible.",
  },
];

export default function About() {
  return (
    <>
      <section className="section" id="about" aria-labelledby="about-title">
        <div className="container">
          <div className="about__grid">
            <div>
              <Reveal>
                <span className="eyebrow">About DASA</span>
              </Reveal>
              <MaskedLines
                as="h2"
                className="display about__quote"
                lines={[
                  "The auditorium",
                  <>
                    is the <em>space.</em>
                  </>,
                  "The institution",
                  <>
                    is the <em>impact.</em>
                  </>,
                ]}
              />
              <span id="about-title" className="sr-only">
                About DASA
              </span>
              <Reveal className="about__body" delay={0.1}>
                <p>
                  {site.name} is a professionally managed auditorium, a cultural platform and a
                  community-facing institution in Dharwad.
                </p>
                <p>
                  We use arts, culture and education to create access, nurture talent, preserve heritage,
                  support opportunities and strengthen communities, connecting artists, institutions,
                  educators, audiences and the people of Dharwad and its neighbouring districts.
                </p>
              </Reveal>
            </div>

            <Reveal className="about__media" delay={0.15}>
              <Placeholder label="Auditorium or foyer photo" tone="terracotta" art="stage" />
              <div className="about__media-tag">
                <strong>Rooted in Dharwad</strong>
                Named in honour of Dr. Annajirao Sirur, and shaped by the city&apos;s cultural and educational heritage.
              </div>
            </Reveal>
          </div>

          <div className="pillars">
            {pillars.map((p, i) => (
              <Reveal className="pillar" key={p.title} delay={i * 0.08}>
                <span className="pillar__num">0{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Stats />
    </>
  );
}

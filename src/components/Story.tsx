import Reveal from "./Reveal";
import { legacy } from "@/lib/site";

export function Legacy() {
  return (
    <section className="sec" id="legacy" aria-labelledby="legacy-title">
      <div className="container legacy2">
        <Reveal className="legacy2__head">
          <h2 id="legacy-title">Dr. Annajirao Sirur</h2>
          <p>
            DASA is named in honour of a physician who made Dharwad his home in 1912. The institution carries his name
            into a new chapter, rooted in the city&apos;s cultural and educational heritage.
          </p>
        </Reveal>
        <ol className="legacy2__list">
          {legacy.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.04}>
              <h3>
                {/^\d+$/.test(item.year) ? `${item.year}. ` : ""}
                {item.title}
              </h3>
              <p>{item.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

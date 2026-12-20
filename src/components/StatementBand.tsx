import ParallaxPhoto from "./ParallaxPhoto";
import Reveal from "./Reveal";
import type { Photo } from "@/lib/photos";

/** Full-width photo with one large line of text: breaks up the long ivory sections. */
export default function StatementBand({ photo, line, sub }: { photo: Photo; line: string; sub?: string }) {
  return (
    <section className="statement" aria-label={line}>
      <ParallaxPhoto photo={photo} className="statement__photo" strength={14} alt="" />
      <div className="statement__shade" aria-hidden="true" />
      <div className="container statement__text">
        <Reveal y={40}>
          <p className="statement__line">{line}</p>
        </Reveal>
        {sub && (
          <Reveal delay={0.12}>
            <p className="statement__sub">{sub}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}

import Reveal from "./Reveal";

/** Editorial section header: a small label in the margin column, headline and intro beside it. */
export default function SectionHead({
  id,
  label,
  title,
  intro,
  children,
}: {
  id: string;
  label: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="sec-head">
      <Reveal className="sec-head__label">
        <span>{label}</span>
      </Reveal>
      <div className="sec-head__main">
        <Reveal>
          <h2 id={id} className="sec-head__title">
            {title}
          </h2>
        </Reveal>
        {intro && (
          <Reveal delay={0.08}>
            <div className="sec-head__intro">{intro}</div>
          </Reveal>
        )}
        {children}
      </div>
    </header>
  );
}

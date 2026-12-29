import Reveal from "./Reveal";

/** Section header: headline on the left, a short intro beside it. */
export default function SectionHead({ id, title, intro }: { id: string; title: React.ReactNode; intro?: React.ReactNode }) {
  return (
    <Reveal className="head">
      <h2 id={id}>{title}</h2>
      {intro && <div className="head__intro">{intro}</div>}
    </Reveal>
  );
}

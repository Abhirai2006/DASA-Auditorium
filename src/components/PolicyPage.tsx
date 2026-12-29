import Header from "./Header";
import { Footer } from "./Visit";

/** Plain reading layout for the privacy, terms and accessibility pages. */
export default function PolicyPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Header onHome={false} />
      <main id="main" className="page">
        <h1 className="container page__title">{title}</h1>
        <div className="container">
          <div className="policy">{children}</div>
        </div>
      </main>
      <Footer onHome={false} />
    </>
  );
}

/** A fact only DASA can supply. Search the project for <Blank to find every one before launch. */
export function Blank({ children }: { children: React.ReactNode }) {
  return <mark className="blank">[{children}]</mark>;
}

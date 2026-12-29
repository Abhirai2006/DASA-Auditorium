import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import { Footer } from "@/components/Visit";
import { pageMeta } from "@/lib/meta";
import { principles, site } from "@/lib/site";

export const metadata: Metadata = pageMeta("The trust", `About the ${site.trustName}.`, "/trust/");

// Trustee names are still to come from DASA; the list shows a placeholder until then.
const trustees: { name: string; role?: string }[] = [];

export default function TrustPage() {
  return (
    <>
      <Header onHome={false} />
      <main id="main">
        <section className="event-hero trust-hero">
          <div className="container">
            <Link className="back-link" href="/">
              <ArrowLeft size={16} aria-hidden="true" /> Home
            </Link>
            <h1 className="display trust-hero__title">{site.trustName}</h1>
          </div>
        </section>

        <section className="sec">
          <div className="container trust">
            <div className="trust__block">
              <h2>Registration</h2>
              <p>The trust is registered under Sections 12A and 80G of the Income Tax Act.</p>
            </div>

            <div className="trust__block">
              <h2>History</h2>
              <p>
                The auditorium was built in 2000 on the Karnatak College campus and handed over to Karnatak University
                in 2005.
              </p>
            </div>

            <div className="trust__block">
              <h2>What we stand for</h2>
              <dl className="trust__principles">
                {principles.map((p) => (
                  <div key={p.title}>
                    <dt>{p.title}</dt>
                    <dd>{p.body}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="trust__block">
              <h2>Trustees</h2>
              {trustees.length ? (
                <ul className="trust__list">
                  {trustees.map((t) => (
                    <li key={t.name}>
                      <strong>{t.name}</strong>
                      {t.role && <span>{t.role}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="trust__tbc">Trustee names to be added.</p>
              )}
            </div>

          </div>
        </section>
      </main>
      <Footer onHome={false} />
    </>
  );
}

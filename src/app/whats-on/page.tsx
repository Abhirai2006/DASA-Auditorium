import type { Metadata } from "next";
import Header from "@/components/Header";
import WhatsOn from "@/components/WhatsOn";
import Folk from "@/components/Folk";
import ToTop from "@/components/ToTop";
import { Footer } from "@/components/Visit";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta(
  "What's on",
  "The full programme at DASA, Dharwad: music, dance, theatre, talks, exhibitions and workshops, with a calendar.",
  "/whats-on/"
);

export default function WhatsOnPage() {
  return (
    <>
      <Header onHome={false} />
      <main id="main" className="page">
        <div className="container page__folkhead">
          <h1 className="page__title">What’s on</h1>
          <Folk kinds={["drummer", "dancer", "sitar", "yaksha", "potter"]} color="#97402a" gap="#f3eee5" size={0.8} />
        </div>
        <WhatsOn />
        <WhatsOn presenter="hirer" />
      </main>
      <Footer onHome={false} />
      <ToTop />
    </>
  );
}

import Header from "@/components/Header";
import Journey from "@/components/journey/Journey";
import About, { Marquee } from "@/components/About";
import Spaces from "@/components/Spaces";
import Programmes from "@/components/Programmes";
import WhatsOn from "@/components/WhatsOn";
import { Legacy, Principles, Welcome } from "@/components/Story";
import Gallery from "@/components/Gallery";
import { Footer, Hire, Visit } from "@/components/Visit";
import ToTop from "@/components/ToTop";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Journey />
        <Marquee />
        <About />
        <Spaces />
        <Programmes />
        <WhatsOn />
        <Welcome />
        <Legacy />
        <Principles />
        <Gallery />
        <Hire />
        <Visit />
      </main>
      <Footer />
      <ToTop />
    </>
  );
}

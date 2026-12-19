import Curtain from "@/components/Curtain";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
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
      <Curtain />
      <Header />
      <main id="main">
        <Hero />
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

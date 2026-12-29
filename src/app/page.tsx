import Header from "@/components/Header";
import Announcement from "@/components/Announcement";
import Hero from "@/components/Hero";
import Programme from "@/components/Programme";
import ParticleStage from "@/components/ParticleStage";
import About from "@/components/About";
import ArtForms from "@/components/ArtForms";
import Spaces from "@/components/Spaces";
import { Legacy } from "@/components/Story";
import Gallery from "@/components/Gallery";
import { Footer, Visit } from "@/components/Visit";

export default function Home() {
  return (
    <>
      <Announcement />
      <Header />
      <main id="main">
        <Hero />
        <Programme />
        <ParticleStage />
        <About />
        <ArtForms />
        <Spaces />
        <Legacy />
        <Gallery />
        <Visit />
      </main>
      <Footer />
    </>
  );
}

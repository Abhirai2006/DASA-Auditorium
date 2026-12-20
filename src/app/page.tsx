import Header from "@/components/Header";
import Announcement from "@/components/Announcement";
import Hero from "@/components/Hero";
import FeaturedCarousel from "@/components/FeaturedCarousel";
import ArtForms from "@/components/ArtForms";
import About from "@/components/About";
import Spaces from "@/components/Spaces";
import WhatsOn from "@/components/WhatsOn";
import { Legacy, Principles } from "@/components/Story";
import Gallery from "@/components/Gallery";
import { Footer, Hire, Visit } from "@/components/Visit";
import ToTop from "@/components/ToTop";

export default function Home() {
  return (
    <>
      <Announcement />
      <Header />
      <main id="main">
        <Hero />
        <FeaturedCarousel />
        <ArtForms />
        <About />
        <WhatsOn />
        <Spaces />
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

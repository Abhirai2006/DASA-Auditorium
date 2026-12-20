import Header from "@/components/Header";
import Journey from "@/components/journey/Journey";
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
      <Header />
      <main id="main">
        <Journey />
        <About />
        <Spaces />
        <WhatsOn />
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

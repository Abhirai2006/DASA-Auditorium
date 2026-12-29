import Header from "@/components/Header";
import Announcement from "@/components/Announcement";
import Wall from "@/components/Wall";
import ArtStage from "@/components/ArtStage";
import Programme from "@/components/Programme";
import About from "@/components/About";
import Walk from "@/components/Walk";
import Frieze from "@/components/Frieze";
import Gallery from "@/components/Gallery";
import { Footer, Visit } from "@/components/Visit";

export default function Home() {
  return (
    <>
      <Announcement />
      <Header />
      <main id="main">
        <Wall />
        <ArtStage />
        <Programme />
        <About />
        <Walk />
        <Frieze />
        <Gallery />
        <Visit />
      </main>
      <Footer />
    </>
  );
}

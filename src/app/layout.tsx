import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/instrument-sans/index.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: {
    default: "DASA Dharwad | Dr. Annajirao Sirur Auditorium",
    template: "%s | DASA Dharwad",
  },
  description:
    "Dr. Annajirao Sirur Auditorium, Dharwad: a cultural institution, a platform for opportunity and a catalyst for community development. Music, dance, theatre, talks, exhibitions and workshops.",
  openGraph: {
    title: "DASA Dharwad | Dr. Annajirao Sirur Auditorium",
    description:
      "More than a venue. A cultural institution for Dharwad, with an indoor auditorium, an open-air amphitheatre and spaces to rehearse, meet and exhibit.",
    type: "website",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  themeColor: "#292A2B",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        {children}
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./sleek.css";
import "./wall.css";
import Curtain from "@/components/Curtain";
import Touch from "@/components/Touch";
import SmoothScroll from "@/components/SmoothScroll";
import { pageMeta, SITE_URL } from "@/lib/meta";

const home = pageMeta(
  "DASA Dharwad | Dr. Annajirao Sirur Auditorium",
  "Dr. Annajirao Sirur Auditorium, Dharwad: a home for music, dance, theatre, talks, exhibitions and workshops.",
  "/"
);

export const metadata: Metadata = {
  ...home,
  metadataBase: new URL(SITE_URL),
  alternates: undefined, // set per page
  title: { default: "DASA Dharwad | Dr. Annajirao Sirur Auditorium", template: "%s | DASA Dharwad" },
};

export const viewport: Viewport = {
  themeColor: "#292A2B",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <noscript>
          <style>{".pop__l{opacity:1!important;transform:none!important}.wall__wait{display:none}.wall [data-l]{visibility:visible!important}.wall__side{opacity:1!important}.film li button{clip-path:none!important}"}</style>
        </noscript>
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        {children}
        <Curtain />
        <Touch />
      </body>
    </html>
  );
}

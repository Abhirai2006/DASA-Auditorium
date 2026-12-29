import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./sleek.css";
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
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}

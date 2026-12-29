import type { Metadata } from "next";

/** Public address of the site. Change this (or set NEXT_PUBLIC_SITE_URL) when DASA's own domain is live. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://portfolio.dasa-auditorium.workers.dev";

const image = { url: "/og.jpg", width: 1200, height: 630, alt: "Dr. Annajirao Sirur Auditorium, Dharwad" };

export function pageMeta(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "DASA Dharwad", type: "website", locale: "en_IN", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

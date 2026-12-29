import type { Metadata } from "next";
import Lost from "@/components/Lost";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return <Lost />;
}

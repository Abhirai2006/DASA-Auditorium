import type { Metadata } from "next";
import PolicyPage, { Blank } from "@/components/PolicyPage";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta(
  "Accessibility",
  "How the DASA website is made to work for everyone, and how to tell us about a problem.",
  "/accessibility/"
);

export default function AccessibilityPage() {
  return (
    <PolicyPage title="Accessibility">
      <p>We want everyone to be able to use this website. We aim to meet WCAG 2.2 at level AA.</p>

      <h2>What we have done</h2>
      <ul>
        <li>The site can be used with a keyboard alone, and shows clearly where you are.</li>
        <li>Text and background colours are chosen for good contrast.</li>
        <li>The moving photographs at the top of the homepage can be paused.</li>
        <li>If your device is set to reduce motion, the animations are turned off.</li>
      </ul>

      <h2>Access at the venue</h2>
      <p>
        <Blank>step-free access, seating, parking and toilets, to be confirmed by DASA</Blank>
      </p>

      <h2>Tell us about a problem</h2>
      <p>
        If something doesn&apos;t work for you, write to <Blank>DASA&apos;s contact email</Blank> and tell us which page
        you were on. We will try to help.
      </p>
    </PolicyPage>
  );
}

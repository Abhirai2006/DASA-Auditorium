"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Folk from "./Folk";
import Pop from "./Pop";
import Reveal from "./Reveal";
import { nav, site } from "@/lib/site";
import { useSettings } from "@/lib/content";
import { clamp, useFrame } from "@/lib/useFrame";

// Simple outline brand icons (the icon library no longer ships brand logos).
type IconProps = { size?: number; "aria-hidden"?: boolean | "true" };
const svgProps = (size = 18) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});
function Instagram({ size, ...rest }: IconProps) {
  return (
    <svg {...svgProps(size)} {...rest}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}
function Facebook({ size, ...rest }: IconProps) {
  return (
    <svg {...svgProps(size)} {...rest}>
      <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z" />
    </svg>
  );
}
function Youtube({ size, ...rest }: IconProps) {
  return (
    <svg {...svgProps(size)} {...rest}>
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <path d="m10 9 5 3-5 3z" fill="currentColor" />
    </svg>
  );
}

const digits = (s: string) => s.replace(/[^\d+]/g, "");

/** Address and contacts from Admin > Site details. Only what has been filled in is shown. */
export function Visit() {
  const st = useSettings();
  const rows = [
    st.address && { label: "Address", node: <span>{st.address}</span> },
    st.phone && { label: "Phone", node: <a href={`tel:${digits(st.phone)}`}>{st.phone}</a> },
    st.whatsapp && {
      label: "WhatsApp",
      node: (
        <a href={`https://wa.me/${digits(st.whatsapp).replace("+", "")}`} target="_blank" rel="noreferrer">
          {st.whatsapp}
        </a>
      ),
    },
    st.email && { label: "Email", node: <a href={`mailto:${st.email}`}>{st.email}</a> },
  ].filter(Boolean) as { label: string; node: React.ReactNode }[];

  return (
    <section className="sec edgeless" id="visit" aria-labelledby="visit-title">
      <div className="container visit2">
        <Pop id="visit-title" text="Visit us in Dharwad" />
        <Reveal className="visit2__side" delay={0.08}>
          {rows.length > 0 && (
            <dl>
              {rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.node}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="visit2__actions">
            {st.maps_url && (
              <a className="btn" href={st.maps_url} target="_blank" rel="noreferrer">
                Open in Maps <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
            <a className={`btn ${st.maps_url ? "btn--ghost" : ""}`} href="#enquire">
              Send an enquiry
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer({ onHome = true }: { onHome?: boolean }) {
  // The wall is uncovered from behind the page: its contents rise more slowly than the scroll.
  const lift = useRef<HTMLDivElement>(null);
  useFrame(lift, ({ vh, still }) => {
    const clip = lift.current?.parentElement;
    if (!clip || !lift.current) return;
    const r = clip.getBoundingClientRect();
    const k = still ? 1 : clamp((vh - r.top) / r.height);
    lift.current.style.transform = `translate3d(0,${(1 - k) * -26}%,0)`;
  });
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const st = useSettings();
  const socials = [
    { label: "Instagram", url: st.instagram, Icon: Instagram },
    { label: "Facebook", url: st.facebook, Icon: Facebook },
    { label: "YouTube", url: st.youtube, Icon: Youtube },
  ].filter((s) => s.url);
  return (
    <footer className="footer brick edge edge--brick">
      <div className="footer__clip">
      <div ref={lift}>
      <div className="footer__top">
        <Folk className="footer__folk" kinds={["kolata", "drummer", "dancer", "yaksha", "piper", "child"]} size={0.8} />
        <div className="footer__giant painted" aria-hidden="true">
          DASA
        </div>
      </div>
      <div className="container">
        <div className="footer__row">
          <p className="footer__cta">See you at DASA.</p>
          <ul className="footer__nav">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={href(n.id)}>{n.label}</a>
              </li>
            ))}
            <li>
              <Link href="/trust/">The trust</Link>
            </li>
          </ul>
        </div>
        <div className="footer__funder">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/nnp-light.png" alt="" width={900} height={379} loading="lazy" />
          <p>{site.supporterLine}</p>
          {socials.length > 0 && (
            <div className="socials">
              {socials.map(({ label, url, Icon }) => (
                <a key={label} href={url} target="_blank" rel="noreferrer" aria-label={label}>
                  <Icon size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="footer__bottom">
          <span>© {site.trustName}</span>
          <ul>
            <li>
              <Link href="/privacy/">Privacy and cookies</Link>
            </li>
            <li>
              <Link href="/terms/">Terms of use</Link>
            </li>
            <li>
              <Link href="/accessibility/">Accessibility</Link>
            </li>
          </ul>
        </div>
      </div>
      </div>
      </div>
    </footer>
  );
}

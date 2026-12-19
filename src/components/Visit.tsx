import { Check, Mail, MapPin, MessageCircle, Phone, ArrowUpRight } from "lucide-react";
import { ArchMark } from "./BrandMark";
import EnquiryForm from "./EnquiryForm";
import Reveal, { MaskedLines } from "./Reveal";
import { nav, site } from "@/lib/site";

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

const hireUses = [
  "Performances",
  "Cultural events",
  "Educational programmes",
  "Conferences",
  "Partner-led activities",
];

export function Hire() {
  return (
    <section className="section" id="enquire" aria-labelledby="enquire-title">
      <div className="container">
        <div className="hire__layout">
          <div className="hire__intro">
            <Reveal>
              <span className="eyebrow">Hire &amp; enquiries</span>
            </Reveal>
            <MaskedLines
              as="h2"
              className="display h2"
              lines={["Bring your", <><em>event</em> to DASA.</>]}
            />
            <span id="enquire-title" className="sr-only">
              Hire and enquiries
            </span>
            <Reveal delay={0.1}>
              <p className="lead muted">
                DASA&apos;s spaces may be made available for suitable programmes. Tell us what you have in mind
                and the team will be in touch.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <ul className="hire__uses">
                {hireUses.map((u) => (
                  <li key={u}>
                    <Check size={18} aria-hidden="true" />
                    {u}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <EnquiryForm
              mode="main"
              title="Make an enquiry"
              intro="For venue hire and general questions. For a specific event, use the form on that event's page."
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Value({ value, fallback }: { value: string | null; fallback: string }) {
  return value ? <span>{value}</span> : <span className="tbc">{fallback}</span>;
}

export function Visit() {
  const c = site.contact;
  return (
    <section className="section section--dark" id="visit" aria-labelledby="visit-title">
      <div className="container">
        <div className="visit__layout">
          <div>
            <Reveal>
              <span className="eyebrow">Visit</span>
            </Reveal>
            <MaskedLines as="h2" className="display h2" lines={["Find us in", <><em>Dharwad.</em></>]} />
            <span id="visit-title" className="sr-only">
              Visit
            </span>
            <Reveal delay={0.1}>
              <ul className="contact-list">
                <li className="contact-item">
                  <span className="contact-item__icon" aria-hidden="true">
                    <MapPin size={18} />
                  </span>
                  <div>
                    <small>Address</small>
                    <Value value={c.address} fallback={`${site.region} · full address to be added`} />
                  </div>
                </li>
                <li className="contact-item">
                  <span className="contact-item__icon" aria-hidden="true">
                    <Phone size={18} />
                  </span>
                  <div>
                    <small>Phone</small>
                    <Value value={c.phone} fallback="To be added" />
                  </div>
                </li>
                <li className="contact-item">
                  <span className="contact-item__icon" aria-hidden="true">
                    <MessageCircle size={18} />
                  </span>
                  <div>
                    <small>WhatsApp</small>
                    <Value value={c.whatsapp} fallback="To be added" />
                  </div>
                </li>
                <li className="contact-item">
                  <span className="contact-item__icon" aria-hidden="true">
                    <Mail size={18} />
                  </span>
                  <div>
                    <small>Email</small>
                    <Value value={c.email} fallback="To be added" />
                  </div>
                </li>
              </ul>
            </Reveal>
          </div>

          <Reveal className="map-card" delay={0.1}>
            <svg className="map-lines" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <g fill="none" stroke="rgba(243,238,229,.09)" strokeWidth="1">
                {Array.from({ length: 14 }).map((_, i) => (
                  <path key={`h${i}`} d={`M0 ${i * 32} H600`} />
                ))}
                {Array.from({ length: 20 }).map((_, i) => (
                  <path key={`v${i}`} d={`M${i * 32} 0 V420`} />
                ))}
              </g>
              <g fill="none" stroke="rgba(184,154,114,.35)" strokeWidth="6" strokeLinecap="round">
                <path d="M-20 300 C 120 260, 200 330, 320 250 S 520 150, 640 190" />
                <path d="M180 -20 C 220 120, 260 160, 300 250 S 360 380, 340 460" />
              </g>
              <g fill="none" stroke="rgba(243,238,229,.12)" strokeWidth="3">
                <path d="M-20 120 C 140 140, 300 80, 640 110" />
                <path d="M460 -20 C 430 140, 480 260, 420 460" />
              </g>
            </svg>
            <div className="map-card__pin">
              <span aria-hidden="true">
                <ArchMark className="" />
              </span>
              <small>DASA · Dharwad</small>
            </div>
            <div className="map-card__foot">
              <span>Map placeholder: Google Maps link to be added</span>
              {c.mapsUrl && (
                <a className="btn btn--light" href={c.mapsUrl} target="_blank" rel="noreferrer">
                  Open in Maps <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer({ onHome = true }: { onHome?: boolean }) {
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const s = site.social;
  const socials = [
    { label: "Instagram", url: s.instagram, Icon: Instagram },
    { label: "Facebook", url: s.facebook, Icon: Facebook },
    { label: "YouTube", url: s.youtube, Icon: Youtube },
  ];
  return (
    <>
      <section className="supporter" aria-label="Supported by">
        <div className="container supporter__inner">
          <p className="supporter__text">
            DASA is made possible with the support of <em>{site.supporter}</em>.
          </p>
          <div className="supporter__logo">
            <strong>{site.supporter}</strong>
            <small>Logo placeholder</small>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="footer__top">
            <div>
              <p className="display footer__cta">
                See you at <em style={{ color: "var(--sandstone)" }}>DASA.</em>
              </p>
              <a className="btn btn--light" href={href("enquire")}>
                Make an enquiry <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div>
              <h4>Explore</h4>
              <ul>
                {nav.map((n) => (
                  <li key={n.id}>
                    <a href={href(n.id)}>{n.label}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>{site.name}</h4>
              <ul>
                <li>{site.region}</li>
                <li>{site.openingLabel}</li>
                <li>Independent &amp; non-partisan</li>
              </ul>
              <h4 style={{ marginTop: 28 }}>Follow</h4>
              <div className="socials">
                {socials.map(({ label, url, Icon }) =>
                  url ? (
                    <a key={label} href={url} target="_blank" rel="noreferrer" aria-label={label}>
                      <Icon size={18} />
                    </a>
                  ) : (
                    <span key={label} title={`${label} link to be added`} aria-label={`${label} (link to be added)`}>
                      <Icon size={18} aria-hidden="true" />
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="footer__giant" aria-hidden="true">
            DASA
          </div>

          <div className="footer__bottom">
            <span>
              © {new Date().getFullYear()} {site.name}, {site.city}
            </span>
            <span>Supported by {site.supporter}</span>
          </div>
          <p className="footer__credits">
            The 3D building is an artistic impression, not the final architecture. 3D models:{" "}
            <a href="https://sketchfab.com/3d-models/sitar-0c947b6d9811403c8330eab1c2d4b247" target="_blank" rel="noreferrer">
              &ldquo;Sitar&rdquo;
            </a>{" "}
            by scottpacker54 and{" "}
            <a
              href="https://sketchfab.com/3d-models/indian-harmonium-8c691db40a3e47da8c14952e345b6615"
              target="_blank"
              rel="noreferrer"
            >
              &ldquo;Indian Harmonium&rdquo;
            </a>{" "}
            by anandmohan662, via Sketchfab, licensed{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
            .
          </p>
        </div>
      </footer>
    </>
  );
}

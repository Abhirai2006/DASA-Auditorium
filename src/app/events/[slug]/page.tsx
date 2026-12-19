import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  ExternalLink,
  MapPin,
  Tag,
  Users,
} from "lucide-react";
import Header from "@/components/Header";
import Poster from "@/components/Poster";
import EnquiryForm from "@/components/EnquiryForm";
import EventCard, { categoryName } from "@/components/EventCard";
import Reveal from "@/components/Reveal";
import { Footer } from "@/components/Visit";
import ToTop from "@/components/ToTop";
import { events, formatDateRange, formatTimeRange, getEvent, sortByDate } from "@/lib/events";

// Static export: every event page is generated at build time.
export const dynamicParams = false;

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) return {};
  return {
    title: event.title,
    description: event.shortDescription,
  };
}

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) notFound();

  const more = sortByDate(events)
    .filter((e) => e.slug !== event.slug)
    .slice(0, 3);

  const facts = [
    { Icon: CalendarDays, label: "Date", value: formatDateRange(event) },
    { Icon: Clock, label: "Time", value: formatTimeRange(event) },
    { Icon: MapPin, label: "Venue", value: event.space },
    { Icon: Tag, label: "Programme", value: categoryName(event.category) },
    event.organiser && { Icon: Users, label: "Presented by", value: event.organiser },
    event.accessibilityNotes && { Icon: Accessibility, label: "Access & audience", value: event.accessibilityNotes },
  ].filter(Boolean) as { Icon: typeof Clock; label: string; value: string }[];

  return (
    <>
      <Header onHome={false} />
      <main id="main">
        <section className="event-hero">
          <div className="container">
            <Link className="back-link" href="/#whats-on">
              <ArrowLeft size={16} aria-hidden="true" /> All events
            </Link>
            <div className="event-hero__grid">
              <div>
                <Reveal>
                  <div className="event-hero__meta">
                    <span className="chip">{categoryName(event.category)}</span>
                    <span className="chip">{formatDateRange(event)}</span>
                    {event.sample && <span className="badge-sample">Sample event</span>}
                  </div>
                </Reveal>
                <Reveal delay={0.05}>
                  <h1 className="display">{event.title}</h1>
                </Reveal>
                <Reveal delay={0.1}>
                  <p className="event-hero__lead">{event.shortDescription}</p>
                </Reveal>
                <Reveal delay={0.15}>
                  <div className="event-hero__actions">
                    <a className="btn" href="#event-enquiry">
                      Enquire about this event <ArrowRight size={16} aria-hidden="true" />
                    </a>
                    {event.registrationUrl && (
                      <a
                        className="btn btn--ghost"
                        href={event.registrationUrl}
                        target={event.registrationUrl.startsWith("http") ? "_blank" : undefined}
                        rel="noreferrer"
                      >
                        Register / tickets <ExternalLink size={16} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </Reveal>
              </div>
              <Reveal className="event-hero__poster" delay={0.1}>
                <Poster event={event} />
              </Reveal>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="event-body">
              <div>
                <Reveal>
                  <span className="eyebrow">Event details</span>
                </Reveal>
                <Reveal delay={0.05}>
                  <ul className="fact-list" style={{ marginTop: 28 }}>
                    {facts.map(({ Icon, label, value }) => (
                      <li key={label}>
                        <Icon size={18} aria-hidden="true" />
                        <b>{label}</b>
                        <span>{value}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
                <Reveal delay={0.1}>
                  <div className="prose">
                    {event.description.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </Reveal>
              </div>

              <Reveal delay={0.1} className="event-form-wrap">
                <EnquiryForm
                  mode="event"
                  eventTitle={event.title}
                  title="Enquire about this event"
                  intro="Questions about timings, tickets, group bookings or access? Send them here."
                />
              </Reveal>
            </div>

            {more.length > 0 && (
              <div className="more-events">
                <div className="whatson__bar">
                  <h2 className="display h3">More at DASA</h2>
                  <Link className="link-arrow" href="/#whats-on">
                    See all events <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
                <div className="events-grid">
                  {more.map((e) => (
                    <EventCard key={e.slug} event={e} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer onHome={false} />
      <ToTop />
    </>
  );
}

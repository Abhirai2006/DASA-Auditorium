import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import Poster from "./Poster";
import { formatDay, formatTimeRange, type EventItem } from "@/lib/events";
import { programmes } from "@/lib/site";

export function categoryName(id: string) {
  return programmes.find((p) => p.id === id)?.name ?? id;
}

export default function EventCard({ event }: { event: EventItem }) {
  const d = formatDay(event.date);
  return (
    <article className="event-card">
      <div className="event-card__media">
        <Poster event={event} />
        <div className="event-card__date" aria-hidden="true">
          <b>{d.day}</b>
          <span>{d.month}</span>
        </div>
        {event.sample && (
          <span className="event-card__sample badge-sample" title="Sample event for the design preview">
            Sample
          </span>
        )}
      </div>
      <div className="event-card__body">
        <span className="event-card__cat">{categoryName(event.category)}</span>
        <h3 className="event-card__title">
          <Link href={`/event/?slug=${event.slug}`}>{event.title}</Link>
        </h3>
        <ul className="event-card__facts">
          <li>
            <Clock size={14} aria-hidden="true" />
            <span>
              {d.weekday} {d.day} {d.month}
              {event.endDate ? ` – ${formatDay(event.endDate).day} ${formatDay(event.endDate).month}` : ""} ·{" "}
              {formatTimeRange(event)}
            </span>
          </li>
          <li>
            <MapPin size={14} aria-hidden="true" />
            <span>{event.space}</span>
          </li>
          {event.presentedBy === "hirer" && event.organiser && (
            <li className="event-card__org">Organised by {event.organiser}</li>
          )}
        </ul>
      </div>
    </article>
  );
}

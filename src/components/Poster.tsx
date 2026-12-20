import type { EventItem } from "@/lib/events";
import { photoFor } from "@/lib/photos";

// Event image. Until DASA's team uploads a poster in the admin, each event
// shows a representative photograph for its programme category.
export default function Poster({ event }: { event: EventItem; showTag?: boolean }) {
  const ph = photoFor(event.category);
  if (event.poster)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote poster from Supabase storage
      <img className="poster" src={event.poster} alt={`Poster for ${event.title}`} loading="lazy" decoding="async" />
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export; images are pre-sized WebP
    <img className="poster" src={ph.src} alt={ph.alt} width={ph.w} height={ph.h} loading="lazy" decoding="async" />
  );
}

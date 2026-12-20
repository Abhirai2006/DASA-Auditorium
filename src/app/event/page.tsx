import { Suspense } from "react";
import type { Metadata } from "next";
import EventView from "./EventView";

export const metadata: Metadata = { title: "Event" };

// One static page for every event: the slug comes from ?slug=…, and the event
// is read from Supabase in the browser, so new events need no rebuild.
export default function EventPage() {
  return (
    <Suspense fallback={null}>
      <EventView />
    </Suspense>
  );
}

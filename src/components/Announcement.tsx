"use client";

import { useSettings } from "@/lib/content";

/** Optional banner set from Admin → Site details. Hidden when empty. */
export default function Announcement() {
  const text = useSettings().announcement?.trim();
  if (!text) return null;
  return (
    <div className="announcement" role="status">
      {text}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { events as sampleEvents, type EventItem } from "./events";
import { heroSlides as sampleHero, photos } from "./photos";
import { galleryItems as sampleGallery, site } from "./site";

// Live content from Supabase, with the bundled samples as a fallback while the
// database is empty or unreachable, so the site never shows blank sections.

export type Slide = { src: string; label: string; credit?: string | null };
export type GalleryPhoto = { src: string; caption: string; credit?: string | null };
export type Settings = Record<string, string>;

type DbEvent = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  end_date: string | null;
  start_time: string;
  end_time: string | null;
  space: string;
  short_description: string;
  description: string;
  poster_url: string | null;
  registration_url: string | null;
  organiser: string | null;
  presented_by?: "dasa" | "hirer" | null;
  accessibility_notes: string | null;
};

export function fromDbEvent(e: DbEvent): EventItem {
  return {
    id: e.id,
    slug: e.slug,
    title: e.title,
    category: e.category,
    date: e.date,
    endDate: e.end_date ?? undefined,
    startTime: e.start_time,
    endTime: e.end_time ?? undefined,
    space: e.space,
    shortDescription: e.short_description,
    description: e.description.split(/\n\s*\n/).filter(Boolean),
    poster: e.poster_url ?? undefined,
    registrationUrl: e.registration_url ?? undefined,
    organiser: e.organiser ?? undefined,
    presentedBy: e.presented_by === "hirer" ? "hirer" : "dasa",
    accessibilityNotes: e.accessibility_notes ?? undefined,
  };
}

const cache = new Map<string, Promise<unknown>>();
function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) cache.set(key, load().catch(() => null));
  return cache.get(key) as Promise<T>;
}

function useLive<T>(key: string, load: () => Promise<T | null>, fallback: T): T {
  const [value, setValue] = useState<T>(fallback);
  useEffect(() => {
    let alive = true;
    once(key, load).then((v) => {
      if (alive && v) setValue(v as T);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load is stable per key
  }, [key]);
  return value;
}

export function useEvents(): EventItem[] {
  return useLive(
    "events",
    async () => {
      const { data, error } = await supabase().from("events").select("*").eq("published", true).order("date");
      if (error || !data?.length) return null;
      return (data as DbEvent[]).map(fromDbEvent);
    },
    sampleEvents
  );
}

export function useHeroSlides(): Slide[] {
  return useLive(
    "hero",
    async () => {
      const { data, error } = await supabase().from("hero_slides").select("*").order("sort");
      if (error || !data?.length) return null;
      return data.map((s) => ({ src: s.image_url, label: s.label, credit: s.credit }));
    },
    sampleHero.map((s) => ({ src: photos[s.photo].src, label: s.label, credit: `${photos[s.photo].credit} / Unsplash` }))
  );
}

export function useGallery(): GalleryPhoto[] {
  return useLive(
    "gallery",
    async () => {
      const { data, error } = await supabase().from("gallery").select("*").order("sort");
      if (error || !data?.length) return null;
      return data.map((g) => ({ src: g.image_url, caption: g.caption, credit: g.credit }));
    },
    sampleGallery.map((g) => ({
      src: photos[g.photo].src,
      caption: photos[g.photo].alt,
      credit: `${photos[g.photo].credit} / Unsplash`,
    }))
  );
}

const fallbackSettings: Settings = {
  address: site.contact.address ?? "",
  maps_url: site.contact.mapsUrl ?? "",
  phone: site.contact.phone ?? "",
  whatsapp: site.contact.whatsapp ?? "",
  email: site.contact.email ?? "",
  instagram: site.social.instagram ?? "",
  facebook: site.social.facebook ?? "",
  youtube: site.social.youtube ?? "",
  announcement: "",
};

export function useSettings(): Settings {
  return useLive(
    "settings",
    async () => {
      const { data, error } = await supabase().from("settings").select("key,value");
      if (error || !data?.length) return null;
      return { ...fallbackSettings, ...Object.fromEntries(data.map((r) => [r.key, r.value])) };
    },
    fallbackSettings
  );
}

export const SETTING_KEYS: { key: string; label: string; hint?: string }[] = [
  { key: "announcement", label: "Announcement banner", hint: "Shown at the top of the site. Leave empty to hide." },
  { key: "address", label: "Full address" },
  { key: "maps_url", label: "Google Maps link" },
  { key: "phone", label: "Phone" },
  { key: "whatsapp", label: "WhatsApp number" },
  { key: "email", label: "Public email" },
  { key: "instagram", label: "Instagram link" },
  { key: "facebook", label: "Facebook link" },
  { key: "youtube", label: "YouTube link" },
];

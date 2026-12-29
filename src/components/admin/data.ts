import { MEDIA_BUCKET, supabase } from "@/lib/supabase";

// Shapes of the rows the admin reads and writes, and the photo upload helpers.

export type Tab = "today" | "events" | "art" | "gallery" | "details" | "enquiries";

export type EventRow = {
  id?: string;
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
  presented_by: "dasa" | "hirer";
  accessibility_notes: string | null;
  published: boolean;
};

export type PhotoRow = {
  id: string;
  image_url: string;
  sort: number;
  credit: string | null;
  caption?: string;
  label?: string;
};

export type Enquiry = {
  id: string;
  kind: "main" | "event";
  name: string;
  phone: string;
  email: string;
  event_title: string | null;
  data: Record<string, unknown>;
  status: "new" | "replied" | "archived";
  created_at: string;
};

/** Set while a form holds changes that are not saved yet. */
export const draft = {
  open: false,
  set(open: boolean) {
    draft.open = open;
  },
};

/** Shrink and convert a photo to WebP in the browser before uploading. */
async function compress(file: File, maxW = 1920): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`${file.name} could not be read as a photo. Use a JPG, PNG or WebP file.`);
  });
  const scale = Math.min(1, maxW / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/webp", 0.8)
  );
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const blob = await compress(file);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const sb = supabase();
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: "image/webp" });
  if (error) throw error;
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Remove an uploaded file when its record is deleted or replaced. */
export async function removeImage(url: string | null | undefined) {
  if (!url) return;
  const marker = `/object/public/${MEDIA_BUCKET}/`;
  const i = url.indexOf(marker);
  if (i === -1) return; // not one of ours
  await supabase().storage.from(MEDIA_BUCKET).remove([url.slice(i + marker.length)]);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

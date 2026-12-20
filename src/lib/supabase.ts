import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The project URL and publishable key are public by design: they ship in the
// browser, and row-level security in supabase/schema.sql protects the data.
// Never put the secret (service role) key here.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://mwaofyehaohzlolejwjl.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_3pvYortwXrznaANE_TUdZA_iRrG8t6B";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  client ??= createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}

export const MEDIA_BUCKET = "media";

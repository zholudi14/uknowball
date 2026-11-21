// Supabase client with the secret key, for server code only (API routes).
// It skips row level security, so never import this from a Client Component.
// SUPABASE_SECRET_KEY has no NEXT_PUBLIC_ prefix, so it never reaches the browser.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY;


export const ADMIN_CONFIGURED = Boolean(SUPABASE_URL && SECRET_KEY);


export function create_admin_client(): SupabaseClient {
  if (!ADMIN_CONFIGURED) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY to use the admin client");
  }

  return createClient(SUPABASE_URL!, SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

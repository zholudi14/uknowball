// Supabase client for Client Components (runs in the browser).

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;


// False until the Supabase keys are set (.env.local / Vercel env vars).
// Without them the site still works, just without accounts.
export const SUPABASE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_KEY);


let client: SupabaseClient | null = null;


// One shared client for the whole browser tab.
export function create_client(): SupabaseClient {
  if (!SUPABASE_CONFIGURED) {
    throw new Error("Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }

  client ??= createBrowserClient(SUPABASE_URL!, SUPABASE_KEY!);

  return client;
}

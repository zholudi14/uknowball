// Supabase client for Client Components (runs in the browser).

import { createBrowserClient } from "@supabase/ssr";


export function create_client() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

// Refreshes the Supabase auth session on every request.
// Used by src/proxy.ts.

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";


export async function update_session(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase_url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabase_key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Supabase isn't configured yet (no .env.local): skip.
  if (!supabase_url || !supabase_key) {
    return response;
  }

  const supabase = createServerClient(supabase_url, supabase_key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },

      setAll(cookies_to_set) {
        cookies_to_set.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookies_to_set.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Do not put code between createServerClient and getClaims().
  await supabase.auth.getClaims();

  return response;
}

// Finishes a login. Both the email magic link and Google send the player
// here with a one-time ?code=, which is swapped for a session cookie.

import { NextResponse, type NextRequest } from "next/server";

import { create_client } from "@/lib/supabase/server";


// Only allow redirects to pages on this site (never to another domain).
function safe_next(value: string | null) {
  if (value && value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }

  return "/";
}


export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safe_next(searchParams.get("next"));

  if (code) {
    const supabase = await create_client();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=1`);
}

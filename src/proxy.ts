import type { NextRequest } from "next/server";

import { update_session } from "@/lib/supabase/proxy_session";


export async function proxy(request: NextRequest) {
  return await update_session(request);
}


export const config = {
  matcher: [
    // Run on everything except static files and images.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

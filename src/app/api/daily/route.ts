// GET /api/daily: today's set (made now on the first visit of the day).
//
// Sends only photos and options, never answers. A logged-in player also gets
// the rounds they already answered today, so a reload continues the game.

import { next_reset } from "@/lib/daily/day";
import { public_rounds, reveal, today_daily, type Daily } from "@/lib/daily/store";
import type { DailyView } from "@/lib/daily/types";
import { ADMIN_CONFIGURED, create_admin_client } from "@/lib/supabase/admin";
import { create_client } from "@/lib/supabase/server";


export async function GET() {
  if (!ADMIN_CONFIGURED) {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }


  const admin = create_admin_client();
  let daily: Daily;

  try {
    daily = await today_daily(admin);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "daily" }, { status: 500 });
  }


  // Logged in: the answers saved so far.
  const supabase = await create_client();
  const { data: { user } } = await supabase.auth.getUser();

  let reveals: DailyView["reveals"] = null;

  if (user) {
    const { data: play } = await admin
      .from("daily_plays")
      .select("answers")
      .eq("user_id", user.id)
      .eq("day", daily.day)
      .maybeSingle();

    const answers = (play?.answers ?? []) as string[];

    reveals = answers.map((choice, i) => reveal(daily.rounds[i], choice));
  }


  const view: DailyView = {
    day: daily.day,
    number: daily.number,
    resets_at: next_reset().toISOString(),
    rounds: public_rounds(daily.rounds),
    reveals,
  };

  // Per player (saved answers), so never cached.
  return Response.json(view, { headers: { "Cache-Control": "private, no-store" } });
}

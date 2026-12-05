// POST /api/daily/answer { day, round, choice }: checks one answer.
//
// Logged in: answer_daily() saves it (one play per day, rounds in order) and,
// after the last round, adds the score and updates the streak.
// Guest: nothing is saved; the answer is only checked. Their progress stays
// in their browser.
//
// Answers: the reveal (right brand, description, credit) or { error }.

import { helsinki_day, previous_day } from "@/lib/daily/day";
import { get_daily, reveal } from "@/lib/daily/store";
import type { AnswerRequest, AnswerResponse } from "@/lib/daily/types";
import { ADMIN_CONFIGURED, create_admin_client } from "@/lib/supabase/admin";
import { create_client } from "@/lib/supabase/server";


type ErrorCode = "unavailable" | "request" | "day_over" | "failed";


function fail(error: ErrorCode, status: number) {
  return Response.json({ error }, { status });
}


export async function POST(request: Request) {
  if (!ADMIN_CONFIGURED) {
    return fail("unavailable", 503);
  }


  let body: Partial<AnswerRequest>;

  try {
    body = await request.json();
  } catch {
    return fail("request", 400);
  }

  const { day, round, choice } = body;

  if (typeof day !== "string" || !Number.isInteger(round) || typeof choice !== "string") {
    return fail("request", 400);
  }


  // Today's set, or yesterday's for a game started before midnight.
  const today = helsinki_day();

  if (day !== today && day !== previous_day(today)) {
    return fail("day_over", 409);
  }


  const supabase = await create_client();
  const { data: { user } } = await supabase.auth.getUser();


  // Logged in: the database checks and saves it.
  if (user) {
    const { data, error } = await supabase.rpc("answer_daily", { p_day: day, p_round: round, p_choice: choice });

    if (error) {
      if (error.message.includes("day over")) {
        return fail("day_over", 409);
      }

      console.error("daily answer:", error.message);
      return fail("failed", 400);
    }

    return Response.json(data as AnswerResponse);
  }


  // Guest: only check it.
  const daily = await get_daily(create_admin_client(), day).catch(() => null);
  const stored = daily?.rounds[round!];

  if (!stored || !stored.options.includes(choice)) {
    return fail("request", 400);
  }

  return Response.json(reveal(stored, choice) satisfies AnswerResponse);
}

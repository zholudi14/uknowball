// Reads and creates daily sets in public.dailies (server only, secret key).
//
// The set of a day is made on the first request of that day and then never
// changes, so every player gets the same photos and options.

import type { SupabaseClient } from "@supabase/supabase-js";

import { helsinki_day } from "./day";
import { make_daily } from "./make_daily";
import { sample_pool, upload_pool } from "./pool";
import type { PublicRound, Reveal, StoredRound } from "./types";


export type Daily = {
  day: string;
  number: number;
  rounds: StoredRound[];
};


export async function get_daily(admin: SupabaseClient, day: string): Promise<Daily | null> {
  const { data, error } = await admin
    .from("dailies")
    .select("day, number, rounds")
    .eq("day", day)
    .maybeSingle();

  if (error) {
    throw new Error(`daily: read failed: ${error.message}`);
  }

  return data as Daily | null;
}


// Today's set (Helsinki date), made now if this is the day's first request.
export async function today_daily(admin: SupabaseClient): Promise<Daily> {
  const day = helsinki_day();
  const existing = await get_daily(admin, day);

  if (existing) {
    return existing;
  }


  // When each garment was last in a daily, and the latest set number.
  const { data: past, error } = await admin
    .from("dailies")
    .select("day, number, rounds")
    .order("day", { ascending: true });

  if (error) {
    throw new Error(`daily: history read failed: ${error.message}`);
  }

  const last_used = new Map<string, string>();
  let last_number = 0;

  for (const daily of (past ?? []) as Daily[]) {
    last_number = Math.max(last_number, daily.number);

    for (const round of daily.rounds) {
      last_used.set(round.group, daily.day);
    }
  }


  const uploads = await upload_pool(admin);
  const rounds = make_daily([...sample_pool(), ...uploads], uploads, last_used);


  // Two first visits at the same moment: one insert wins, the other is ignored.
  const { error: insert_error } = await admin
    .from("dailies")
    .upsert({ day, number: last_number + 1, rounds }, { onConflict: "day", ignoreDuplicates: true });

  if (insert_error) {
    throw new Error(`daily: insert failed: ${insert_error.message}`);
  }


  const saved = await get_daily(admin, day);

  if (!saved) {
    throw new Error("daily: set missing after insert");
  }

  return saved;
}


// What the browser may see before answering.
export function public_rounds(rounds: StoredRound[]): PublicRound[] {
  return rounds.map((round) => ({ image: round.image, options: round.options }));
}


export function reveal(round: StoredRound, choice: string): Reveal {
  return {
    choice,
    correct: choice === round.answer,
    answer: round.answer,
    piece: round.piece,
    credit: round.credit,
    submission_id: round.submission_id,
  };
}

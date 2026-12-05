// Picks the photos of a new daily set and builds their rounds (server only).
//
// One photo per slot in DAILY_MODES (1 everyday, 2 luxury, 2 avant-garde).
// For each slot, best first:
//   1. photos never shown in a daily before, player uploads first
//      (so new uploads get seen soon), the rest in random order;
//   2. once a mode has shown everything: the photo shown longest ago.
// A garment is never shown twice in one set (same group = same garment).

import { make_round } from "@/lib/game/options";
import type { GameItem, Mode } from "@/lib/game/types";

import { shuffle } from "./shuffle";
import { DAILY_MODES, type StoredRound } from "./types";


// last_used: group -> the latest day ("2026-12-06") it was in a daily.
export function make_daily(pool: GameItem[], uploads: GameItem[], last_used: Map<string, string>): StoredRound[] {
  const used_today = new Set<string>();
  const rounds: StoredRound[] = [];


  for (const mode of DAILY_MODES) {
    const item = pick(pool.filter((item) => item.modes.includes(mode)), last_used, used_today)
      // A mode with nothing left today: any photo, so the set is still complete.
      ?? pick(pool, last_used, used_today);

    if (!item) {
      throw new Error("daily: not enough photos for a set");
    }

    used_today.add(item.group);
    rounds.push(to_round(item, item.modes.includes(mode) ? mode : item.modes[0], uploads));
  }


  return rounds;
}


function pick(candidates: GameItem[], last_used: Map<string, string>, used_today: Set<string>): GameItem | null {
  const open = shuffle(candidates.filter((item) => !used_today.has(item.group)));

  const fresh = open.filter((item) => !last_used.has(item.group));

  if (fresh.length > 0) {
    return fresh.find((item) => item.submission_id) ?? fresh[0];
  }

  // Shown longest ago first. Same day: the shuffle above decides.
  const oldest = open.sort((a, b) => last_used.get(a.group)!.localeCompare(last_used.get(b.group)!));

  return oldest[0] ?? null;
}


function to_round(item: GameItem, mode: Mode, uploads: GameItem[]): StoredRound {
  const { answer, options } = make_round(item, mode, uploads);

  return {
    item_id: item.id,
    group: item.group,
    mode,
    image: item.image,
    options,
    answer,
    piece: item.piece,
    credit: item.credit ?? null,
    submission_id: item.submission_id ?? null,
  };
}

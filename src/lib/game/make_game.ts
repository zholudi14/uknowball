// Builds one game: a set of rounds for a mode, each with 4 brand options.
//
// The pool is the sample items plus approved player uploads for the mode
// (fetched from /api/pool). Up to PLAYER_ROUNDS rounds per game are player
// photos, so new uploads get seen even while the sample set is much bigger.

import { SAMPLE_ITEMS } from "@/data/sample_items";

import type { GameItem, Mode, Round } from "./types";


export const ROUNDS_PER_GAME = 5;
const OPTIONS_PER_ROUND = 4;

// Player photos per game, at most (fewer if there aren't enough).
const PLAYER_ROUNDS = 2;


function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];

  // Fisher-Yates: every order is equally likely.
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}


function items_in(mode: Mode, uploads: GameItem[]): GameItem[] {
  return [...SAMPLE_ITEMS, ...uploads].filter((item) => item.modes.includes(mode));
}


// A mode's answer options are the brands with at least one photo in it,
// so every option can also be the right answer.
export function mode_brands(mode: Mode, uploads: GameItem[] = []): string[] {
  return [...new Set(items_in(mode, uploads).map((item) => item.brand))];
}


function pick_items(mode: Mode, uploads: GameItem[], count: number): GameItem[] {
  const used_groups = new Set<string>();
  const picked: GameItem[] = [];


  // Adds random items from the pool until the game has `limit` items.
  // Items of a group already used are skipped (no piece twice in one game).
  function take(pool: GameItem[], limit: number) {
    for (const item of shuffle(pool)) {
      if (picked.length >= limit) {
        return;
      }

      if (used_groups.has(item.group)) {
        continue;
      }

      used_groups.add(item.group);
      picked.push(item);
    }
  }


  // Player photos first, then fill up from everything.
  take(uploads.filter((item) => item.modes.includes(mode)), Math.min(PLAYER_ROUNDS, count));
  take(items_in(mode, uploads), count);


  // Mix them, so player photos aren't always the first rounds.
  return shuffle(picked);
}


export function make_game(mode: Mode, uploads: GameItem[] = []): Round[] {
  const brands = mode_brands(mode, uploads);

  return pick_items(mode, uploads, ROUNDS_PER_GAME).map((item) => {
    const wrong = shuffle(brands.filter((brand) => brand !== item.brand))
      .slice(0, OPTIONS_PER_ROUND - 1);

    return {
      item,
      options: shuffle([item.brand, ...wrong]),
    };
  });
}

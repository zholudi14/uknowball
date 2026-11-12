// Builds one game: a set of rounds for a mode, each with 4 brand options.

import { MODE_BRANDS } from "@/data/brands";
import { SAMPLE_ITEMS } from "@/data/sample_items";

import type { Item, Mode, Round } from "./types";


export const ROUNDS_PER_GAME = 5;
const OPTIONS_PER_ROUND = 4;


function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];

  // Fisher-Yates: every order is equally likely.
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}


function pick_items(mode: Mode, count: number): Item[] {
  const used_groups = new Set<string>();
  const picked: Item[] = [];

  for (const item of shuffle(SAMPLE_ITEMS.filter((item) => item.modes.includes(mode)))) {
    if (used_groups.has(item.group)) {
      continue;
    }

    used_groups.add(item.group);
    picked.push(item);

    if (picked.length === count) {
      break;
    }
  }

  return picked;
}


export function make_game(mode: Mode): Round[] {
  const mode_brands: readonly string[] = MODE_BRANDS[mode];

  return pick_items(mode, ROUNDS_PER_GAME).map((item) => {
    const wrong = shuffle(mode_brands.filter((brand) => brand !== item.brand))
      .slice(0, OPTIONS_PER_ROUND - 1);

    return {
      item,
      options: shuffle([item.brand, ...wrong]),
    };
  });
}

// Builds one game: a set of rounds for a mode, each with 4 brand options.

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


function items_in(mode: Mode): Item[] {
  return SAMPLE_ITEMS.filter((item) => item.modes.includes(mode));
}


// A mode's answer options are the brands with at least one photo in it,
// so every option can also be the right answer.
export function mode_brands(mode: Mode): string[] {
  return [...new Set(items_in(mode).map((item) => item.brand))];
}


function pick_items(mode: Mode, count: number): Item[] {
  const used_groups = new Set<string>();
  const picked: Item[] = [];

  for (const item of shuffle(items_in(mode))) {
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
  const brands = mode_brands(mode);

  return pick_items(mode, ROUNDS_PER_GAME).map((item) => {
    const wrong = shuffle(brands.filter((brand) => brand !== item.brand))
      .slice(0, OPTIONS_PER_ROUND - 1);

    return {
      item,
      options: shuffle([item.brand, ...wrong]),
    };
  });
}

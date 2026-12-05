// Answer options for one round: the right brand plus 3 wrong ones.
//
// Wrong options make sense for the photo: they come from brands in the same
// mode that make the same kind of piece (sneakers -> brands that make
// footwear, jeans -> brands that make trousers). See wrong_options().
//
// Server only (src/lib/daily builds the daily set with it): it reads
// SAMPLE_ITEMS, which hold the answers.

import { brand_makes } from "@/data/brands";
import { SAMPLE_ITEMS } from "@/data/sample_items";
import { shuffle } from "@/lib/daily/shuffle";
import { collab_name } from "@/lib/uploads/types";

import type { GameItem, Mode, Round } from "./types";


const OPTIONS_PER_ROUND = 4;


function items_in(mode: Mode, uploads: GameItem[]): GameItem[] {
  return [...SAMPLE_ITEMS, ...uploads].filter((item) => item.modes.includes(mode));
}


// A mode's answer options are the brands with at least one photo in it,
// so every option can also be the right answer.
export function mode_brands(mode: Mode, uploads: GameItem[] = []): string[] {
  return [...new Set(items_in(mode, uploads).map((item) => item.brand))];
}


// Brands with a photo in any mode.
function all_brands(uploads: GameItem[]): string[] {
  return [...new Set([...SAMPLE_ITEMS, ...uploads].map((item) => item.brand))];
}


// `count` wrong brands for a photo (3 for a normal round), best fit first:
//   1. brands in this mode that make this kind of piece,
//   2. if that's not enough: brands from other modes that make it,
//   3. last resort: any brand in this mode.
export function wrong_options(item: GameItem, mode: Mode, uploads: GameItem[] = [], count = OPTIONS_PER_ROUND - 1): string[] {
  // Collab brands also made this piece, so they can't be wrong options.
  const answers = new Set([item.brand, ...(item.collab ?? [])]);
  const others = (brands: string[]) => brands.filter((brand) => !answers.has(brand));
  const makes_it = (brand: string) => brand_makes(brand, item.category);

  const in_mode = others(mode_brands(mode, uploads));

  const tiers = [
    in_mode.filter(makes_it),
    others(all_brands(uploads)).filter(makes_it),
    in_mode,
  ];

  const picked: string[] = [];

  for (const tier of tiers) {
    for (const brand of shuffle(tier)) {
      if (picked.length === count) {
        return picked;
      }

      if (!picked.includes(brand)) {
        picked.push(brand);
      }
    }
  }

  return picked;
}


// One round's options. A normal piece gets 3 wrong brands.
// A collab of n brands gets 3 made-up collabs of n other brands each,
// so every option reads "A × B" and the format doesn't give the answer away.
export function make_round(item: GameItem, mode: Mode, uploads: GameItem[]): Round {
  const size = 1 + (item.collab?.length ?? 0);
  const answer = collab_name(item.brand, item.collab);

  const brands = wrong_options(item, mode, uploads, (OPTIONS_PER_ROUND - 1) * size);
  const wrong: string[] = [];

  for (let i = 0; i + size <= brands.length; i += size) {
    const [main, ...rest] = brands.slice(i, i + size);

    wrong.push(collab_name(main, rest));
  }

  return { item, answer, options: shuffle([answer, ...wrong]) };
}

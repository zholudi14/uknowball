// Shared types for the game.

import type { Brand } from "@/data/brands";


export const MODES = ["avant-garde", "luxury", "everyday"] as const;

export type Mode = (typeof MODES)[number];


export type Item = {
  id: string;

  // Path inside /public, e.g. "/images/test/cdg_03.webp".
  image: string;

  // One of the names in src/data/brands.ts.
  brand: Brand;

  // Short description, shown after answering, e.g. "jumper dress, 1983-84".
  piece: string;

  // Several photos of the same garment share a group,
  // so one game never shows the same piece twice.
  group: string;

  modes: Mode[];
};


// An item as the game uses it: a sample item, or an approved player upload
// (served by /api/pool). Upload brands come from the brands table, so any name.
export type GameItem = Omit<Item, "brand"> & {
  brand: string;

  // Uploader's username, shown as "Photo by @username". Sample items have none.
  credit?: string;
};


export type Round = {
  item: GameItem;

  // 4 brand names in random order, one of them is item.brand.
  options: string[];
};


export function is_mode(value: string): value is Mode {
  return (MODES as readonly string[]).includes(value);
}

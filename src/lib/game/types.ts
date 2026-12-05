// Shared types for the game.

import type { Brand } from "@/data/brands";

import type { Category } from "./categories";


export const MODES = ["avant-garde", "luxury", "everyday"] as const;

export type Mode = (typeof MODES)[number];


export type Item = {
  id: string;

  // Path inside /public, e.g. "/images/test/p_3f9a1c2b7d.webp" (random name, so it never hints at the brand).
  image: string;

  // One of the names in src/data/brands.ts.
  brand: Brand;

  // Short description, shown after answering, e.g. "jumper dress, 1983-84".
  piece: string;

  // What kind of piece it is. Answer options only come from brands that make it.
  category: Category;

  // Several photos of the same garment share a group,
  // so one game never shows the same piece twice.
  group: string;

  modes: Mode[];
};


// An item as the game uses it: a sample item, or an approved player upload
// (served by /api/pool). Upload brands come from the brands table, so any name.
export type GameItem = Omit<Item, "brand" | "category"> & {
  brand: string;

  // Uploads approved before categories existed have none.
  category: Category | null;

  // Player uploads only: uploader's username ("Photo by @username") and the
  // submission id, so the photo can be reported. Sample items have neither.
  credit?: string;
  submission_id?: string;

  // Collaborations: the other brands (brand is the main one).
  // The round's options then read "brand × collab", and these brands are
  // never part of a wrong option.
  collab?: string[];
};


export type Round = {
  item: GameItem;

  // 4 options in random order, one of them is `answer`.
  // A collab round's options are all "A × B" pairs (see make_game.ts).
  options: string[];

  // The right option: item.brand, or "brand × collab" for a collab piece.
  answer: string;
};


export function is_mode(value: string): value is Mode {
  return (MODES as readonly string[]).includes(value);
}

// Shared types for the game.


export const MODES = ["avant-garde", "luxury", "everyday"] as const;

export type Mode = (typeof MODES)[number];


export type Item = {
  id: string;

  // Path inside /public, e.g. "/images/test/cdg_03.webp".
  image: string;

  // Must match a name in src/data/brands.ts exactly.
  brand: string;

  // Short description, shown after answering, e.g. "jumper dress, 1983-84".
  piece: string;

  // Several photos of the same garment share a group,
  // so one game never shows the same piece twice.
  group: string;

  modes: Mode[];
};


export type Round = {
  item: Item;

  // 4 brand names in random order, one of them is item.brand.
  options: string[];
};


export function is_mode(value: string): value is Mode {
  return (MODES as readonly string[]).includes(value);
}

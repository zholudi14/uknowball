// Shared types for the game.


export type Item = {
  id: string;

  // Path inside /public, e.g. "/images/samples/item_01.webp".
  // null = no photo yet, the game shows a placeholder.
  image: string | null;

  // Must match a name in src/data/brands.ts exactly.
  brand: string;

  // Short description, e.g. "bomber jacket". Not shown during the round.
  piece: string;
};


export type Round = {
  item: Item;

  // 4 brand names in random order, one of them is item.brand.
  options: string[];
};

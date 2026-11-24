// What kind of piece a photo shows. Used to pick believable answer options:
// a sneaker photo only gets brands that make footwear, a jeans photo only
// brands that make trousers, and so on (see make_game.ts).
//
// The same list is a check constraint on submissions.category
// (supabase/migrations/20261124000000_categories.sql).

import type { Dictionary } from "@/lib/i18n/dictionary";


export const CATEGORIES = [
  "tops",          // tees, shirts, polos, knitwear, sweatshirts
  "bottoms",       // jeans, trousers, skirts, shorts
  "outerwear",     // jackets, coats, capes, parkas
  "dress",         // dresses, gowns, jumpsuits, full looks
  "tailoring",     // suits
  "footwear",      // shoes, boots, sneakers, sandals
  "bags",
  "accessories",   // hats, belts, ties, scarves, jewellery
] as const;


export type Category = (typeof CATEGORIES)[number];


export function is_category(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}


// "Jacket or coat", "Shoes, boots or sneakers", ... in the site language.
export function category_name(t: Dictionary, category: Category): string {
  return t[`category_${category}`];
}

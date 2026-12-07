// Every brand uknowball knows about (the upload form will offer these).
//
// Answer options (see src/lib/game/make_game.ts) come from the brands that
// have at least one photo in the mode, so every option can also be the answer,
// and that make the kind of piece in the photo (BRAND_CATEGORIES below).

import type { Category } from "@/lib/game/categories";


export const BRANDS = [
  // Avant-garde
  "Ann Demeulemeester",
  "Bernhard Willhelm",
  "Boris Bidjan Saberi",
  "Carol Christian Poell",
  "Comme des Garçons",
  "Courrèges",
  "Dirk Bikkembergs",
  "Dries Van Noten",
  "Gareth Pugh",
  "Helmut Lang",
  "Hussein Chalayan",
  "Iris van Herpen",
  "Issey Miyake",
  "Jean Paul Gaultier",
  "Junya Watanabe",
  "Kansai Yamamoto",
  "Kiko Kostadinov",
  "Maison Margiela",
  "Marine Serre",
  "Mihara Yasuhiro",
  "Mitsuhiro Matsuda",
  "Number (N)ine",
  "Paco Rabanne",
  "Raf Simons",
  "Rick Owens",
  "Romeo Gigli",
  "Sacai",
  "Thom Browne",
  "Undercover",
  "Viktor & Rolf",
  "Walter Van Beirendonck",
  "Yohji Yamamoto",
  "Yoshiki Hishinuma",

  // Luxury
  "Alaïa",
  "Alexander McQueen",
  "Balenciaga",
  "Burberry",
  "Chanel",
  "Christian Lacroix",
  "Dior",
  "Dior Homme",
  "Emilio Pucci",
  "Fendi",
  "Givenchy",
  "Gucci",
  "Halston",
  "Hermès",
  "Lanvin",
  "Miu Miu",
  "Moschino",
  "Mugler",
  "Oscar de la Renta",
  "Pierre Cardin",
  "Prada",
  "Schiaparelli",
  "Valentino",
  "Versace",
  "Vivienne Westwood",
  "Yves Saint Laurent",

  // Everyday
  "Adidas",
  "Asics",
  "Barbour",
  "Birkenstock",
  "Carhartt",
  "Champion",
  "Clarks",
  "Columbia",
  "Converse",
  "Dickies",
  "Dr. Martens",
  "Fred Perry",
  "L.L.Bean",
  "Lacoste",
  "Lee",
  "Levi's",
  "New Balance",
  "Patagonia",
  "Ralph Lauren",
  "Red Wing",
  "Schott",
  "The North Face",
  "Timberland",
  "Vans",
  "Wrangler",

  // Streetwear and techwear: known brands, but in no mode for now
  // (too loud for everyday, not luxury or avant-garde).
  "Bape",
  "C.P. Company",
  "Hysteric Glamour",
  "Kapital",
  "Stone Island",
  "Stussy",
  "Supreme",
] as const;


export type Brand = (typeof BRANDS)[number];


// What each brand is known for making. Answer options for a photo only come
// from brands that make that kind of piece, so a sneaker photo never offers
// Lacoste and a jeans photo never offers Birkenstock.
//
// This is what a brand is known for, not every licensed product it ever sold.
// Brands added later in the database but missing here are treated as making everything.

const RTW: Category[] = ["dress", "tops", "bottoms", "outerwear", "tailoring"];


export const BRAND_CATEGORIES: Record<Brand, Category[]> = {
  // Avant-garde
  "Ann Demeulemeester": [...RTW, "footwear"],
  "Bernhard Willhelm": ["dress", "tops", "bottoms", "outerwear", "footwear"],
  "Boris Bidjan Saberi": ["tops", "bottoms", "outerwear", "footwear"],
  "Carol Christian Poell": ["tops", "bottoms", "outerwear", "tailoring", "footwear"],
  "Comme des Garçons": [...RTW, "bags"],
  "Courrèges": ["dress", "tops", "bottoms", "outerwear", "footwear"],
  "Dirk Bikkembergs": ["tops", "bottoms", "outerwear", "tailoring", "footwear"],
  "Dries Van Noten": [...RTW, "footwear"],
  "Gareth Pugh": ["dress", "outerwear", "tailoring"],
  "Helmut Lang": [...RTW, "footwear"],
  "Hussein Chalayan": ["dress", "outerwear", "tailoring"],
  "Iris van Herpen": ["dress", "footwear"],
  "Issey Miyake": ["dress", "tops", "bottoms", "outerwear", "bags"],
  "Jean Paul Gaultier": RTW,
  "Junya Watanabe": ["dress", "tops", "bottoms", "outerwear"],
  "Kansai Yamamoto": ["dress", "tops", "outerwear"],
  "Kiko Kostadinov": ["tops", "bottoms", "outerwear", "tailoring", "footwear"],
  "Maison Margiela": [...RTW, "footwear", "bags"],
  "Marine Serre": ["dress", "tops", "bottoms", "outerwear", "accessories"],
  "Mihara Yasuhiro": ["tops", "bottoms", "outerwear", "footwear"],
  "Mitsuhiro Matsuda": ["tops", "outerwear", "tailoring"],
  "Number (N)ine": ["tops", "bottoms", "outerwear", "footwear"],
  "Paco Rabanne": ["dress", "bags", "accessories"],
  "Raf Simons": ["tops", "bottoms", "outerwear", "tailoring", "footwear"],
  "Rick Owens": ["dress", "tops", "bottoms", "outerwear", "footwear"],
  "Romeo Gigli": ["dress", "outerwear", "tailoring"],
  "Sacai": ["dress", "tops", "bottoms", "outerwear", "footwear"],
  "Thom Browne": ["tops", "bottoms", "outerwear", "tailoring", "footwear"],
  "Undercover": ["dress", "tops", "bottoms", "outerwear", "footwear"],
  "Viktor & Rolf": ["dress", "outerwear", "tailoring"],
  "Walter Van Beirendonck": ["tops", "outerwear", "tailoring", "footwear"],
  "Yohji Yamamoto": [...RTW, "footwear"],
  "Yoshiki Hishinuma": ["dress", "tops", "outerwear"],

  // Luxury
  "Alaïa": ["dress", "tops", "bottoms", "footwear", "bags"],
  "Alexander McQueen": [...RTW, "footwear", "bags", "accessories"],
  "Balenciaga": [...RTW, "footwear", "bags"],
  "Burberry": ["outerwear", "tops", "tailoring", "accessories", "bags"],
  "Chanel": [...RTW, "footwear", "bags", "accessories"],
  "Christian Lacroix": ["dress", "tailoring"],
  "Dior": [...RTW, "footwear", "bags", "accessories"],
  "Dior Homme": ["tops", "bottoms", "outerwear", "tailoring", "footwear"],
  "Emilio Pucci": ["dress", "tops", "accessories"],
  "Fendi": ["dress", "outerwear", "bags", "accessories"],
  "Givenchy": ["dress", "outerwear", "tailoring", "footwear", "bags"],
  "Gucci": [...RTW, "footwear", "bags", "accessories"],
  "Halston": ["dress", "tailoring"],
  "Hermès": ["outerwear", "footwear", "bags", "accessories"],
  "Lanvin": ["dress", "tailoring", "footwear"],
  "Miu Miu": ["dress", "tops", "bottoms", "footwear", "bags"],
  "Moschino": [...RTW, "bags"],
  "Mugler": ["dress", "outerwear", "tailoring"],
  "Oscar de la Renta": ["dress"],
  "Pierre Cardin": ["dress", "outerwear", "tailoring"],
  "Prada": [...RTW, "footwear", "bags"],
  "Schiaparelli": ["dress", "tailoring", "accessories"],
  "Valentino": ["dress", "tailoring", "footwear", "bags"],
  "Versace": [...RTW, "accessories"],
  "Vivienne Westwood": [...RTW, "footwear", "accessories"],
  "Yves Saint Laurent": [...RTW, "footwear", "bags"],

  // Everyday
  "Adidas": ["tops", "footwear"],
  "Asics": ["footwear"],
  "Barbour": ["outerwear"],
  "Birkenstock": ["footwear"],
  "Carhartt": ["tops", "bottoms", "outerwear"],
  "Champion": ["tops"],
  "Clarks": ["footwear"],
  "Columbia": ["outerwear"],
  "Converse": ["footwear"],
  "Dickies": ["tops", "bottoms", "outerwear"],
  "Dr. Martens": ["footwear"],
  "Fred Perry": ["tops"],
  "L.L.Bean": ["tops", "outerwear", "footwear", "bags"],
  "Lacoste": ["tops"],
  "Lee": ["bottoms", "outerwear"],
  "Levi's": ["tops", "bottoms", "outerwear"],
  "New Balance": ["footwear"],
  "Patagonia": ["tops", "outerwear"],
  "Ralph Lauren": ["tops", "bottoms", "outerwear", "tailoring"],
  "Red Wing": ["footwear"],
  "Schott": ["outerwear"],
  "The North Face": ["outerwear"],
  "Timberland": ["footwear"],
  "Vans": ["footwear"],
  "Wrangler": ["bottoms", "outerwear"],

  // Streetwear
  "Bape": ["tops", "outerwear", "footwear"],
  "C.P. Company": ["tops", "outerwear"],
  "Hysteric Glamour": ["tops", "bottoms", "outerwear"],
  "Kapital": ["tops", "bottoms", "outerwear"],
  "Stone Island": ["tops", "outerwear"],
  "Stussy": ["tops", "outerwear"],
  "Supreme": ["tops", "outerwear", "accessories"],
};


// Does this brand make this kind of piece? Unknown brands or an unknown
// category (older uploads) count as yes.
export function brand_makes(brand: string, category: Category | null | undefined): boolean {
  if (!category) {
    return true;
  }

  const categories = BRAND_CATEGORIES[brand as Brand] as Category[] | undefined;

  return !categories || categories.includes(category);
}

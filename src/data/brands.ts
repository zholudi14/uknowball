// All brands the game knows about.
// Wrong answer options are picked from these lists.


export const BRANDS = [
  "Alexander McQueen",
  "Ann Demeulemeester",
  "Balenciaga",
  "Bape",
  "Barbour",
  "Boris Bidjan Saberi",
  "C.P. Company",
  "Carhartt",
  "Carol Christian Poell",
  "Champion",
  "Comme des Garçons",
  "Dickies",
  "Dior Homme",
  "Dries Van Noten",
  "Helmut Lang",
  "Hysteric Glamour",
  "Issey Miyake",
  "Jean Paul Gaultier",
  "Junya Watanabe",
  "Kapital",
  "Levi's",
  "Maison Margiela",
  "Miu Miu",
  "Moschino",
  "Number (N)ine",
  "Patagonia",
  "Prada",
  "Raf Simons",
  "Rick Owens",
  "Stone Island",
  "Stussy",
  "Supreme",
  "Undercover",
  "Vivienne Westwood",
  "Yohji Yamamoto",
] as const;


export type Brand = (typeof BRANDS)[number];


// Brands that fit each mode. Wrong answers in a round come from the
// round's mode, so the options are plausible and not a giveaway.
// Every brand that is a right answer in a mode must also be listed here,
// otherwise it would only ever appear when it is the right answer.
export const MODE_BRANDS = {
  "avant-garde": [
    "Ann Demeulemeester",
    "Boris Bidjan Saberi",
    "Carol Christian Poell",
    "Comme des Garçons",
    "Dries Van Noten",
    "Helmut Lang",
    "Issey Miyake",
    "Jean Paul Gaultier",
    "Junya Watanabe",
    "Maison Margiela",
    "Number (N)ine",
    "Raf Simons",
    "Rick Owens",
    "Undercover",
    "Yohji Yamamoto",
  ],
  "luxury": [
    "Alexander McQueen",
    "Balenciaga",
    "C.P. Company",
    "Dior Homme",
    "Miu Miu",
    "Moschino",
    "Prada",
    "Rick Owens",
    "Stone Island",
    "Vivienne Westwood",
  ],
  "everyday": [
    "Bape",
    "Balenciaga",
    "Barbour",
    "Carhartt",
    "Champion",
    "Comme des Garçons",
    "Dickies",
    "Hysteric Glamour",
    "Kapital",
    "Levi's",
    "Patagonia",
    "Raf Simons",
    "Rick Owens",
    "Stussy",
    "Supreme",
  ],
} satisfies Record<string, Brand[]>;

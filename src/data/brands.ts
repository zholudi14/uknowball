// All brands the game knows about.
// Wrong answer options are picked from this list.


export const BRANDS = [
  "Alexander McQueen",
  "Ann Demeulemeester",
  "Balenciaga",
  "Bape",
  "Boris Bidjan Saberi",
  "C.P. Company",
  "Carol Christian Poell",
  "Comme des Garçons",
  "Dior Homme",
  "Dries Van Noten",
  "Helmut Lang",
  "Hysteric Glamour",
  "Issey Miyake",
  "Jean Paul Gaultier",
  "Junya Watanabe",
  "Kapital",
  "Maison Margiela",
  "Miu Miu",
  "Moschino",
  "Number (N)ine",
  "Prada",
  "Raf Simons",
  "Rick Owens",
  "Stone Island",
  "Undercover",
  "Vivienne Westwood",
  "Yohji Yamamoto",
] as const;


export type Brand = (typeof BRANDS)[number];


// Brands that fit each mode. Wrong answers in a round come from the
// round's mode, so the options are plausible and not a giveaway.
export const MODE_BRANDS = {
  "avant-garde": [
    "Ann Demeulemeester",
    "Boris Bidjan Saberi",
    "Carol Christian Poell",
    "Comme des Garçons",
    "Helmut Lang",
    "Issey Miyake",
    "Junya Watanabe",
    "Maison Margiela",
    "Number (N)ine",
    "Raf Simons",
    "Rick Owens",
    "Undercover",
    "Yohji Yamamoto",
  ],
  "luxury": [],
  "everyday": [],
} satisfies Record<string, Brand[]>;

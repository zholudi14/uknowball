// Sample items for the game, using the test photos in public/images/test.
// Each item: one photo, its brand, a short description, and the modes it fits.

import type { Item } from "@/lib/game/types";


export const SAMPLE_ITEMS: Item[] = [
  // Comme des Garçons
  {
    id: "cdg_03",
    image: "/images/test/cdg_03.webp",
    brand: "Comme des Garçons",
    piece: "dress in red, white and blue",
    group: "cdg_red_white_blue_dress",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_04",
    image: "/images/test/cdg_04.webp",
    brand: "Comme des Garçons",
    piece: "jumper dress, 1983-84",
    group: "cdg_jumper_dress",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_06",
    image: "/images/test/cdg_06.webp",
    brand: "Comme des Garçons",
    piece: "white ruffled dress, 1997",
    group: "cdg_white_dress",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_07",
    image: "/images/test/cdg_07.webp",
    brand: "Comme des Garçons",
    piece: "\"Lumps and Bumps\" gingham look, SS 1997",
    group: "cdg_lumps_and_bumps",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_09",
    image: "/images/test/cdg_09.webp",
    brand: "Comme des Garçons",
    piece: "cage dresses, Met exhibition",
    group: "cdg_cage_dresses",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_11",
    image: "/images/test/cdg_11.webp",
    brand: "Comme des Garçons",
    piece: "printed tee with sequined sleeves, 2008",
    group: "cdg_hairstyles_tee",
    modes: ["avant-garde", "everyday"],
  },


  // Rick Owens
  {
    id: "rick_owens_01",
    image: "/images/test/rick_owens_01.webp",
    brand: "Rick Owens",
    piece: "woman's leather jacket, 2008",
    group: "rick_jacket_2008",
    modes: ["avant-garde", "luxury"],
  },
  {
    id: "rick_owens_02",
    image: "/images/test/rick_owens_02.webp",
    brand: "Rick Owens",
    piece: "cashmere knit jumpsuit, Sphinx, 2015",
    group: "rick_sphinx_jumpsuit",
    modes: ["avant-garde", "luxury"],
  },
  {
    id: "rick_owens_04",
    image: "/images/test/rick_owens_04.webp",
    brand: "Rick Owens",
    piece: "Cargo Basket sneaker boots",
    group: "rick_cargo_basket",
    modes: ["luxury"],
  },
  {
    id: "rick_owens_05",
    image: "/images/test/rick_owens_05.webp",
    brand: "Rick Owens",
    piece: "hooded down coat",
    group: "rick_hooded_puffer",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_06",
    image: "/images/test/rick_owens_06.webp",
    brand: "Rick Owens",
    piece: "sculptural puffer",
    group: "rick_sculptural_puffer",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_07",
    image: "/images/test/rick_owens_07.webp",
    brand: "Rick Owens",
    piece: "quilted cocoon cape",
    group: "rick_cocoon_cape",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_08",
    image: "/images/test/rick_owens_08.webp",
    brand: "Rick Owens",
    piece: "Dunk high sneakers",
    group: "rick_dunks",
    modes: ["luxury", "everyday"],
  },


  // Raf Simons
  {
    id: "raf_simons_01",
    image: "/images/test/raf_simons_01.webp",
    brand: "Raf Simons",
    piece: "black cotton cape, AW 1999-2000",
    group: "raf_cape",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_05",
    image: "/images/test/raf_simons_05.webp",
    brand: "Raf Simons",
    piece: "black cotton cape, AW 1999-2000",
    group: "raf_cape",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_02",
    image: "/images/test/raf_simons_02.webp",
    brand: "Raf Simons",
    piece: "Bodysnatcher trousers, AW 2004-05",
    group: "raf_bodysnatcher",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_06",
    image: "/images/test/raf_simons_06.webp",
    brand: "Raf Simons",
    piece: "Bodysnatcher trousers, AW 2004-05",
    group: "raf_bodysnatcher",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_03",
    image: "/images/test/raf_simons_03.webp",
    brand: "Raf Simons",
    piece: "Spiderweb sweater, AW 1998",
    group: "raf_spiderweb",
    modes: ["avant-garde", "everyday"],
  },
  {
    id: "raf_simons_04",
    image: "/images/test/raf_simons_04.webp",
    brand: "Raf Simons",
    piece: "Spiderweb sweater, AW 1998",
    group: "raf_spiderweb",
    modes: ["avant-garde", "everyday"],
  },

  // --- Added from Wikimedia Commons (museum and owner photos) ---


  // Dries Van Noten
  {
    id: "dries_van_noten_01",
    image: "/images/test/dries_van_noten_01.webp",
    brand: "Dries Van Noten",
    piece: "printed silk coat, 2008",
    group: "dries_van_noten_01",
    modes: ["avant-garde"],
  },
  {
    id: "dries_van_noten_02",
    image: "/images/test/dries_van_noten_02.webp",
    brand: "Dries Van Noten",
    piece: "printed silk dress, 2008",
    group: "dries_van_noten_02",
    modes: ["avant-garde"],
  },
  {
    id: "dries_van_noten_03",
    image: "/images/test/dries_van_noten_03.webp",
    brand: "Dries Van Noten",
    piece: "tulip-print coat",
    group: "dries_van_noten_03",
    modes: ["avant-garde"],
  },
  {
    id: "dries_van_noten_04",
    image: "/images/test/dries_van_noten_04.webp",
    brand: "Dries Van Noten",
    piece: "layered ensemble",
    group: "dries_van_noten_04",
    modes: ["avant-garde"],
  },
  {
    id: "dries_van_noten_05",
    image: "/images/test/dries_van_noten_05.webp",
    brand: "Dries Van Noten",
    piece: "jacquard ensemble",
    group: "dries_van_noten_05",
    modes: ["avant-garde"],
  },


  // Maison Margiela
  {
    id: "maison_margiela_01",
    image: "/images/test/maison_margiela_01.webp",
    brand: "Maison Margiela",
    piece: "red coat over white dress, AW 1997-98",
    group: "maison_margiela_01",
    modes: ["avant-garde"],
  },
  {
    id: "maison_margiela_02",
    image: "/images/test/maison_margiela_02.webp",
    brand: "Maison Margiela",
    piece: "top made from white cotton gloves, 2001",
    group: "maison_margiela_02",
    modes: ["avant-garde"],
  },
  {
    id: "maison_margiela_03",
    image: "/images/test/maison_margiela_03.webp",
    brand: "Maison Margiela",
    piece: "Artisanal top made from nylon stockings, AW 2005",
    group: "maison_margiela_03",
    modes: ["avant-garde"],
  },
  {
    id: "maison_margiela_04",
    image: "/images/test/maison_margiela_04.webp",
    brand: "Maison Margiela",
    piece: "fringed dress, 2009",
    group: "maison_margiela_04",
    modes: ["avant-garde"],
  },
  {
    id: "maison_margiela_05",
    image: "/images/test/maison_margiela_05.webp",
    brand: "Maison Margiela",
    piece: "sequin and fringe evening dress, SS 2012",
    group: "maison_margiela_05",
    modes: ["avant-garde"],
  },


  // Issey Miyake
  {
    id: "issey_miyake_01",
    image: "/images/test/issey_miyake_01.webp",
    brand: "Issey Miyake",
    piece: "black pleated polyester ensemble, 2004",
    group: "issey_miyake_01",
    modes: ["avant-garde"],
  },
  {
    id: "issey_miyake_02",
    image: "/images/test/issey_miyake_02.webp",
    brand: "Issey Miyake",
    piece: "Gunpowder dress with Cai Guo-Qiang, 1998",
    group: "issey_miyake_02",
    modes: ["avant-garde"],
  },
  {
    id: "issey_miyake_03",
    image: "/images/test/issey_miyake_03.webp",
    brand: "Issey Miyake",
    piece: "sheer layered gown",
    group: "issey_miyake_03",
    modes: ["avant-garde"],
  },
  {
    id: "issey_miyake_04",
    image: "/images/test/issey_miyake_04.webp",
    brand: "Issey Miyake",
    piece: "indigo batik dress, Summer 1984",
    group: "issey_miyake_04",
    modes: ["avant-garde"],
  },
  {
    id: "issey_miyake_05",
    image: "/images/test/issey_miyake_05.webp",
    brand: "Issey Miyake",
    piece: "two pleated polyester outfits, 1995",
    group: "issey_miyake_05",
    modes: ["avant-garde"],
  },


  // Jean Paul Gaultier
  {
    id: "jean_paul_gaultier_01",
    image: "/images/test/jean_paul_gaultier_01.webp",
    brand: "Jean Paul Gaultier",
    piece: "optical-stripe pantsuit, SS 1996",
    group: "jean_paul_gaultier_01",
    modes: ["avant-garde"],
  },
  {
    id: "jean_paul_gaultier_02",
    image: "/images/test/jean_paul_gaultier_02.webp",
    brand: "Jean Paul Gaultier",
    piece: "cone-bra dress",
    group: "jean_paul_gaultier_02",
    modes: ["avant-garde"],
  },
  {
    id: "jean_paul_gaultier_03",
    image: "/images/test/jean_paul_gaultier_03.webp",
    brand: "Jean Paul Gaultier",
    piece: "cage corset",
    group: "jean_paul_gaultier_03",
    modes: ["avant-garde"],
  },
  {
    id: "jean_paul_gaultier_04",
    image: "/images/test/jean_paul_gaultier_04.webp",
    brand: "Jean Paul Gaultier",
    piece: "striped sailor sweater and wide trousers",
    group: "jean_paul_gaultier_04",
    modes: ["avant-garde"],
  },
  {
    id: "jean_paul_gaultier_05",
    image: "/images/test/jean_paul_gaultier_05.webp",
    brand: "Jean Paul Gaultier",
    piece: "double-breasted navy coat dress",
    group: "jean_paul_gaultier_05",
    modes: ["avant-garde"],
  },


  // Yohji Yamamoto
  {
    id: "yohji_yamamoto_01",
    image: "/images/test/yohji_yamamoto_01.webp",
    brand: "Yohji Yamamoto",
    piece: "wooden-slat top and skirt, AW 1991-92",
    group: "yohji_yamamoto_01",
    modes: ["avant-garde"],
  },
  {
    id: "yohji_yamamoto_02",
    image: "/images/test/yohji_yamamoto_02.webp",
    brand: "Yohji Yamamoto",
    piece: "printed dress",
    group: "yohji_yamamoto_02",
    modes: ["avant-garde"],
  },
  {
    id: "yohji_yamamoto_03",
    image: "/images/test/yohji_yamamoto_03.webp",
    brand: "Yohji Yamamoto",
    piece: "polyester gown, 1998",
    group: "yohji_yamamoto_03",
    modes: ["avant-garde"],
  },
  {
    id: "yohji_yamamoto_04",
    image: "/images/test/yohji_yamamoto_04.webp",
    brand: "Yohji Yamamoto",
    piece: "men's jacket in homage to Miró, AW 1991-92",
    group: "yohji_yamamoto_04",
    modes: ["avant-garde"],
  },
  {
    id: "yohji_yamamoto_05",
    image: "/images/test/yohji_yamamoto_05.webp",
    brand: "Yohji Yamamoto",
    piece: "wool and silk jacket and skirt, AW 2003-04",
    group: "yohji_yamamoto_05",
    modes: ["avant-garde"],
  },


  // Alexander McQueen
  {
    id: "alexander_mcqueen_01",
    image: "/images/test/alexander_mcqueen_01.webp",
    brand: "Alexander McQueen",
    piece: "gilded feather coat, Savage Beauty",
    group: "alexander_mcqueen_01",
    modes: ["luxury"],
  },
  {
    id: "alexander_mcqueen_02",
    image: "/images/test/alexander_mcqueen_02.webp",
    brand: "Alexander McQueen",
    piece: "open-back tailored dress",
    group: "alexander_mcqueen_02",
    modes: ["luxury"],
  },
  {
    id: "alexander_mcqueen_03",
    image: "/images/test/alexander_mcqueen_03.webp",
    brand: "Alexander McQueen",
    piece: "embroidered silk dress",
    group: "alexander_mcqueen_03",
    modes: ["luxury"],
  },
  {
    id: "alexander_mcqueen_04",
    image: "/images/test/alexander_mcqueen_04.webp",
    brand: "Alexander McQueen",
    piece: "printed panel dress",
    group: "alexander_mcqueen_04",
    modes: ["luxury"],
  },


  // Vivienne Westwood
  {
    id: "vivienne_westwood_01",
    image: "/images/test/vivienne_westwood_01.webp",
    brand: "Vivienne Westwood",
    piece: "Pirates dress and sash, 1981",
    group: "vivienne_westwood_01",
    modes: ["luxury"],
  },
  {
    id: "vivienne_westwood_02",
    image: "/images/test/vivienne_westwood_02.webp",
    brand: "Vivienne Westwood",
    piece: "evening dress inspired by Elizabeth I, 1997",
    group: "vivienne_westwood_02",
    modes: ["luxury"],
  },
  {
    id: "vivienne_westwood_03",
    image: "/images/test/vivienne_westwood_03.webp",
    brand: "Vivienne Westwood",
    piece: "Watteau evening dress, 1996",
    group: "vivienne_westwood_03",
    modes: ["luxury"],
  },
  {
    id: "vivienne_westwood_04",
    image: "/images/test/vivienne_westwood_04.webp",
    brand: "Vivienne Westwood",
    piece: "Anglomania check dress",
    group: "vivienne_westwood_04",
    modes: ["luxury"],
  },
  {
    id: "vivienne_westwood_05",
    image: "/images/test/vivienne_westwood_05.webp",
    brand: "Vivienne Westwood",
    piece: "tartan suit, 1998",
    group: "vivienne_westwood_05",
    modes: ["luxury"],
  },


  // Moschino
  {
    id: "moschino_01",
    image: "/images/test/moschino_01.webp",
    brand: "Moschino",
    piece: "sequined Florence-view jacket, Cruise Me Baby",
    group: "moschino_01",
    modes: ["luxury"],
  },
  {
    id: "moschino_02",
    image: "/images/test/moschino_02.webp",
    brand: "Moschino",
    piece: "green belted coat",
    group: "moschino_02",
    modes: ["luxury"],
  },
  {
    id: "moschino_03",
    image: "/images/test/moschino_03.webp",
    brand: "Moschino",
    piece: "leather flared skirt",
    group: "moschino_03",
    modes: ["luxury"],
  },


  // Balenciaga
  {
    id: "balenciaga_01",
    image: "/images/test/balenciaga_01.webp",
    brand: "Balenciaga",
    piece: "black boucle sack dress, 1957",
    group: "balenciaga_01",
    modes: ["luxury"],
  },
  {
    id: "balenciaga_02",
    image: "/images/test/balenciaga_02.webp",
    brand: "Balenciaga",
    piece: "black lace babydoll dress, 1958",
    group: "balenciaga_02",
    modes: ["luxury"],
  },
  {
    id: "balenciaga_03",
    image: "/images/test/balenciaga_03.webp",
    brand: "Balenciaga",
    piece: "embroidered strapless evening gown",
    group: "balenciaga_03",
    modes: ["luxury"],
  },
  {
    id: "balenciaga_04",
    image: "/images/test/balenciaga_04.webp",
    brand: "Balenciaga",
    piece: "two strapless evening gowns",
    group: "balenciaga_04",
    modes: ["luxury"],
  },


  // Levi's
  {
    id: "levi_s_01",
    image: "/images/test/levi_s_01.webp",
    brand: "Levi's",
    piece: "selvedge denim jeans",
    group: "levi_s_01",
    modes: ["everyday"],
  },
  {
    id: "levi_s_02",
    image: "/images/test/levi_s_02.webp",
    brand: "Levi's",
    piece: "brown duck work trousers",
    group: "levi_s_02",
    modes: ["everyday"],
  },
  {
    id: "levi_s_03",
    image: "/images/test/levi_s_03.webp",
    brand: "Levi's",
    piece: "distressed 501 jeans",
    group: "levi_s_03",
    modes: ["everyday"],
  },


  // Barbour
  {
    id: "barbour_01",
    image: "/images/test/barbour_01.webp",
    brand: "Barbour",
    piece: "quilted cotton jacket",
    group: "barbour_01",
    modes: ["everyday"],
  },
];

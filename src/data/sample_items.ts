// Sample items for the game, using the test photos in public/images/test.
// Each item: one photo, its brand, a short description, what kind of piece it is
// (picks the answer options, see src/lib/game/categories.ts) and the modes it fits.

import type { Item } from "@/lib/game/types";


export const SAMPLE_ITEMS: Item[] = [
  // Comme des Garçons
  {
    id: "cdg_03",
    image: "/images/test/p_11f3f261bb.webp",
    brand: "Comme des Garçons",
    piece: "dress in red, white and blue",
    category: "dress",
    group: "cdg_red_white_blue_dress",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_04",
    image: "/images/test/p_409f2fccf9.webp",
    brand: "Comme des Garçons",
    piece: "jumper dress, 1983-84",
    category: "dress",
    group: "cdg_jumper_dress",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_06",
    image: "/images/test/p_370e0e37cb.webp",
    brand: "Comme des Garçons",
    piece: "white ruffled dress, 1997",
    category: "dress",
    group: "cdg_white_dress",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_07",
    image: "/images/test/p_4cf1977a71.webp",
    brand: "Comme des Garçons",
    piece: "\"Lumps and Bumps\" gingham look, SS 1997",
    category: "dress",
    group: "cdg_lumps_and_bumps",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_09",
    image: "/images/test/p_2857272022.webp",
    brand: "Comme des Garçons",
    piece: "cage dresses, Met exhibition",
    category: "dress",
    group: "cdg_cage_dresses",
    modes: ["avant-garde"],
  },
  {
    id: "cdg_11",
    image: "/images/test/p_db4344ea32.webp",
    brand: "Comme des Garçons",
    piece: "printed tee with sequined sleeves, 2008",
    category: "tops",
    group: "cdg_hairstyles_tee",
    modes: ["avant-garde"],
  },


  // Rick Owens
  {
    id: "rick_owens_01",
    image: "/images/test/p_bf2bcf6b56.webp",
    brand: "Rick Owens",
    piece: "woman's leather jacket, 2008",
    category: "outerwear",
    group: "rick_jacket_2008",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_02",
    image: "/images/test/p_9445076c45.webp",
    brand: "Rick Owens",
    piece: "cashmere knit jumpsuit, Sphinx, 2015",
    category: "dress",
    group: "rick_sphinx_jumpsuit",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_04",
    image: "/images/test/p_36fbd99f28.webp",
    brand: "Rick Owens",
    piece: "Cargo Basket sneaker boots",
    category: "footwear",
    group: "rick_cargo_basket",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_05",
    image: "/images/test/p_7ab120e7d3.webp",
    brand: "Rick Owens",
    piece: "hooded down coat",
    category: "outerwear",
    group: "rick_hooded_puffer",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_06",
    image: "/images/test/p_257a7aac12.webp",
    brand: "Rick Owens",
    piece: "sculptural puffer",
    category: "outerwear",
    group: "rick_sculptural_puffer",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_07",
    image: "/images/test/p_5093caba79.webp",
    brand: "Rick Owens",
    piece: "quilted cocoon cape",
    category: "outerwear",
    group: "rick_cocoon_cape",
    modes: ["avant-garde"],
  },
  {
    id: "rick_owens_08",
    image: "/images/test/p_2a8d6f726d.webp",
    brand: "Rick Owens",
    piece: "Dunk high sneakers",
    category: "footwear",
    group: "rick_dunks",
    modes: ["avant-garde"],
  },


  // Raf Simons
  {
    id: "raf_simons_01",
    image: "/images/test/p_97ef0acc5c.webp",
    brand: "Raf Simons",
    piece: "black cotton cape, AW 1999-2000",
    category: "outerwear",
    group: "raf_cape",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_05",
    image: "/images/test/p_bd6493ae49.webp",
    brand: "Raf Simons",
    piece: "black cotton cape, AW 1999-2000",
    category: "outerwear",
    group: "raf_cape",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_02",
    image: "/images/test/p_d502df964a.webp",
    brand: "Raf Simons",
    piece: "Bodysnatcher trousers, AW 2004-05",
    category: "bottoms",
    group: "raf_bodysnatcher",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_06",
    image: "/images/test/p_67fa9d784c.webp",
    brand: "Raf Simons",
    piece: "Bodysnatcher trousers, AW 2004-05",
    category: "bottoms",
    group: "raf_bodysnatcher",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_03",
    image: "/images/test/p_3b82a2dc75.webp",
    brand: "Raf Simons",
    piece: "Spiderweb sweater, AW 1998",
    category: "tops",
    group: "raf_spiderweb",
    modes: ["avant-garde"],
  },
  {
    id: "raf_simons_04",
    image: "/images/test/p_c2b737deea.webp",
    brand: "Raf Simons",
    piece: "Spiderweb sweater, AW 1998",
    category: "tops",
    group: "raf_spiderweb",
    modes: ["avant-garde"],
  },

  // --- Added from Wikimedia Commons (museum and owner photos) ---


  // Dries Van Noten
  {
    id: "dries_van_noten_01",
    image: "/images/test/p_11e09a5476.webp",
    brand: "Dries Van Noten",
    piece: "printed silk coat, 2008",
    category: "outerwear",
    group: "dries_van_noten_01",
    modes: ["avant-garde"],
  },
  {
    id: "dries_van_noten_02",
    image: "/images/test/p_6f2ea15102.webp",
    brand: "Dries Van Noten",
    piece: "printed silk dress, 2008",
    category: "dress",
    group: "dries_van_noten_02",
    modes: ["avant-garde"],
  },
  {
    id: "dries_van_noten_03",
    image: "/images/test/p_ca3c365727.webp",
    brand: "Dries Van Noten",
    piece: "tulip-print coat",
    category: "outerwear",
    group: "dries_van_noten_03",
    modes: ["avant-garde"],
  },
  {
    id: "dries_van_noten_04",
    image: "/images/test/p_16a61e9e63.webp",
    brand: "Dries Van Noten",
    piece: "layered ensemble",
    category: "dress",
    group: "dries_van_noten_04",
    modes: ["avant-garde"],
  },
  {
    id: "dries_van_noten_05",
    image: "/images/test/p_e909959862.webp",
    brand: "Dries Van Noten",
    piece: "jacquard ensemble",
    category: "dress",
    group: "dries_van_noten_05",
    modes: ["avant-garde"],
  },


  // Maison Margiela
  {
    id: "maison_margiela_01",
    image: "/images/test/p_16f4c035c6.webp",
    brand: "Maison Margiela",
    piece: "red coat over white dress, AW 1997-98",
    category: "outerwear",
    group: "maison_margiela_01",
    modes: ["avant-garde"],
  },
  {
    id: "maison_margiela_02",
    image: "/images/test/p_2f1dd4cfee.webp",
    brand: "Maison Margiela",
    piece: "top made from white cotton gloves, 2001",
    category: "tops",
    group: "maison_margiela_02",
    modes: ["avant-garde"],
  },
  {
    id: "maison_margiela_03",
    image: "/images/test/p_6acfae659e.webp",
    brand: "Maison Margiela",
    piece: "Artisanal top made from nylon stockings, AW 2005",
    category: "tops",
    group: "maison_margiela_03",
    modes: ["avant-garde"],
  },
  {
    id: "maison_margiela_04",
    image: "/images/test/p_a4021b69f0.webp",
    brand: "Maison Margiela",
    piece: "fringed dress, 2009",
    category: "dress",
    group: "maison_margiela_04",
    modes: ["avant-garde"],
  },
  {
    id: "maison_margiela_05",
    image: "/images/test/p_3d3fe5ea0f.webp",
    brand: "Maison Margiela",
    piece: "sequin and fringe evening dress, SS 2012",
    category: "dress",
    group: "maison_margiela_05",
    modes: ["avant-garde"],
  },


  // Issey Miyake
  {
    id: "issey_miyake_01",
    image: "/images/test/p_9a10b1096f.webp",
    brand: "Issey Miyake",
    piece: "black pleated polyester ensemble, 2004",
    category: "dress",
    group: "issey_miyake_01",
    modes: ["avant-garde"],
  },
  {
    id: "issey_miyake_02",
    image: "/images/test/p_4fbb601f2c.webp",
    brand: "Issey Miyake",
    piece: "Gunpowder dress with Cai Guo-Qiang, 1998",
    category: "dress",
    group: "issey_miyake_02",
    modes: ["avant-garde"],
  },
  {
    id: "issey_miyake_03",
    image: "/images/test/p_866f437561.webp",
    brand: "Issey Miyake",
    piece: "sheer layered gown",
    category: "dress",
    group: "issey_miyake_03",
    modes: ["avant-garde"],
  },
  {
    id: "issey_miyake_04",
    image: "/images/test/p_7174f29fa2.webp",
    brand: "Issey Miyake",
    piece: "indigo batik dress, Summer 1984",
    category: "dress",
    group: "issey_miyake_04",
    modes: ["avant-garde"],
  },
  {
    id: "issey_miyake_05",
    image: "/images/test/p_f89caa0e47.webp",
    brand: "Issey Miyake",
    piece: "two pleated polyester outfits, 1995",
    category: "dress",
    group: "issey_miyake_05",
    modes: ["avant-garde"],
  },


  // Jean Paul Gaultier
  {
    id: "jean_paul_gaultier_01",
    image: "/images/test/p_2800574c40.webp",
    brand: "Jean Paul Gaultier",
    piece: "optical-stripe pantsuit, SS 1996",
    category: "tailoring",
    group: "jean_paul_gaultier_01",
    modes: ["avant-garde"],
  },
  {
    id: "jean_paul_gaultier_02",
    image: "/images/test/p_f534963f8f.webp",
    brand: "Jean Paul Gaultier",
    piece: "cone-bra dress",
    category: "dress",
    group: "jean_paul_gaultier_02",
    modes: ["avant-garde"],
  },
  {
    id: "jean_paul_gaultier_03",
    image: "/images/test/p_7e52c693ad.webp",
    brand: "Jean Paul Gaultier",
    piece: "cage corset",
    category: "tops",
    group: "jean_paul_gaultier_03",
    modes: ["avant-garde"],
  },
  {
    id: "jean_paul_gaultier_04",
    image: "/images/test/p_a6293d765f.webp",
    brand: "Jean Paul Gaultier",
    piece: "striped sailor sweater and wide trousers",
    category: "dress",
    group: "jean_paul_gaultier_04",
    modes: ["avant-garde"],
  },
  {
    id: "jean_paul_gaultier_05",
    image: "/images/test/p_354d45c894.webp",
    brand: "Jean Paul Gaultier",
    piece: "double-breasted navy coat dress",
    category: "dress",
    group: "jean_paul_gaultier_05",
    modes: ["avant-garde"],
  },


  // Yohji Yamamoto
  {
    id: "yohji_yamamoto_01",
    image: "/images/test/p_da3cfd3a2c.webp",
    brand: "Yohji Yamamoto",
    piece: "wooden-slat top and skirt, AW 1991-92",
    category: "dress",
    group: "yohji_yamamoto_01",
    modes: ["avant-garde"],
  },
  {
    id: "yohji_yamamoto_02",
    image: "/images/test/p_136eaad973.webp",
    brand: "Yohji Yamamoto",
    piece: "printed dress",
    category: "dress",
    group: "yohji_yamamoto_02",
    modes: ["avant-garde"],
  },
  {
    id: "yohji_yamamoto_03",
    image: "/images/test/p_463dff2d1c.webp",
    brand: "Yohji Yamamoto",
    piece: "polyester gown, 1998",
    category: "dress",
    group: "yohji_yamamoto_03",
    modes: ["avant-garde"],
  },
  {
    id: "yohji_yamamoto_04",
    image: "/images/test/p_20168a1b52.webp",
    brand: "Yohji Yamamoto",
    piece: "men's jacket in homage to Miró, AW 1991-92",
    category: "outerwear",
    group: "yohji_yamamoto_04",
    modes: ["avant-garde"],
  },
  {
    id: "yohji_yamamoto_05",
    image: "/images/test/p_0f94361680.webp",
    brand: "Yohji Yamamoto",
    piece: "wool and silk jacket and skirt, AW 2003-04",
    category: "tailoring",
    group: "yohji_yamamoto_05",
    modes: ["avant-garde"],
  },


  // Alexander McQueen
  {
    id: "alexander_mcqueen_01",
    image: "/images/test/p_b4651b32af.webp",
    brand: "Alexander McQueen",
    piece: "gilded feather coat, Savage Beauty",
    category: "outerwear",
    group: "alexander_mcqueen_01",
    modes: ["luxury"],
  },
  {
    id: "alexander_mcqueen_02",
    image: "/images/test/p_085a390849.webp",
    brand: "Alexander McQueen",
    piece: "open-back tailored dress",
    category: "dress",
    group: "alexander_mcqueen_02",
    modes: ["luxury"],
  },
  {
    id: "alexander_mcqueen_03",
    image: "/images/test/p_8cac3aa175.webp",
    brand: "Alexander McQueen",
    piece: "embroidered silk dress",
    category: "dress",
    group: "alexander_mcqueen_03",
    modes: ["luxury"],
  },
  {
    id: "alexander_mcqueen_04",
    image: "/images/test/p_01a6d30c9f.webp",
    brand: "Alexander McQueen",
    piece: "printed panel dress",
    category: "dress",
    group: "alexander_mcqueen_04",
    modes: ["luxury"],
  },


  // Vivienne Westwood
  {
    id: "vivienne_westwood_01",
    image: "/images/test/p_9841388d3c.webp",
    brand: "Vivienne Westwood",
    piece: "Pirates dress and sash, 1981",
    category: "dress",
    group: "vivienne_westwood_01",
    modes: ["luxury"],
  },
  {
    id: "vivienne_westwood_02",
    image: "/images/test/p_c940635489.webp",
    brand: "Vivienne Westwood",
    piece: "evening dress inspired by Elizabeth I, 1997",
    category: "dress",
    group: "vivienne_westwood_02",
    modes: ["luxury"],
  },
  {
    id: "vivienne_westwood_03",
    image: "/images/test/p_cf62bed10a.webp",
    brand: "Vivienne Westwood",
    piece: "Watteau evening dress, 1996",
    category: "dress",
    group: "vivienne_westwood_03",
    modes: ["luxury"],
  },
  {
    id: "vivienne_westwood_04",
    image: "/images/test/p_a871fee54d.webp",
    brand: "Vivienne Westwood",
    piece: "Anglomania check dress",
    category: "dress",
    group: "vivienne_westwood_04",
    modes: ["luxury"],
  },
  {
    id: "vivienne_westwood_05",
    image: "/images/test/p_c22314baf9.webp",
    brand: "Vivienne Westwood",
    piece: "tartan suit, 1998",
    category: "tailoring",
    group: "vivienne_westwood_05",
    modes: ["luxury"],
  },


  // Moschino
  {
    id: "moschino_01",
    image: "/images/test/p_981a98da0c.webp",
    brand: "Moschino",
    piece: "sequined Florence-view jacket, Cruise Me Baby",
    category: "outerwear",
    group: "moschino_01",
    modes: ["luxury"],
  },
  {
    id: "moschino_02",
    image: "/images/test/p_fe9f05fe0e.webp",
    brand: "Moschino",
    piece: "green belted coat",
    category: "outerwear",
    group: "moschino_02",
    modes: ["luxury"],
  },
  {
    id: "moschino_03",
    image: "/images/test/p_ce8acf7838.webp",
    brand: "Moschino",
    piece: "leather flared skirt",
    category: "bottoms",
    group: "moschino_03",
    modes: ["luxury"],
  },


  // Balenciaga
  {
    id: "balenciaga_01",
    image: "/images/test/p_f49c8e9e0f.webp",
    brand: "Balenciaga",
    piece: "black boucle sack dress, 1957",
    category: "dress",
    group: "balenciaga_01",
    modes: ["luxury"],
  },
  {
    id: "balenciaga_02",
    image: "/images/test/p_970620f25f.webp",
    brand: "Balenciaga",
    piece: "black lace babydoll dress, 1958",
    category: "dress",
    group: "balenciaga_02",
    modes: ["luxury"],
  },
  {
    id: "balenciaga_03",
    image: "/images/test/p_18366150c0.webp",
    brand: "Balenciaga",
    piece: "embroidered strapless evening gown",
    category: "dress",
    group: "balenciaga_03",
    modes: ["luxury"],
  },
  {
    id: "balenciaga_04",
    image: "/images/test/p_99fc325bb4.webp",
    brand: "Balenciaga",
    piece: "two strapless evening gowns",
    category: "dress",
    group: "balenciaga_04",
    modes: ["luxury"],
  },


  // Levi's
  {
    id: "levi_s_01",
    image: "/images/test/p_518515ba4c.webp",
    brand: "Levi's",
    piece: "selvedge denim jeans",
    category: "bottoms",
    group: "levi_s_01",
    modes: ["everyday"],
  },
  {
    id: "levi_s_02",
    image: "/images/test/p_8c3c186dc2.webp",
    brand: "Levi's",
    piece: "brown duck work trousers",
    category: "bottoms",
    group: "levi_s_02",
    modes: ["everyday"],
  },
  {
    id: "levi_s_03",
    image: "/images/test/p_b8abbf690a.webp",
    brand: "Levi's",
    piece: "distressed 501 jeans",
    category: "bottoms",
    group: "levi_s_03",
    modes: ["everyday"],
  },


  // Barbour
  {
    id: "barbour_01",
    image: "/images/test/p_e6a6cc01e2.webp",
    brand: "Barbour",
    piece: "quilted cotton jacket",
    category: "outerwear",
    group: "barbour_01",
    modes: ["everyday"],
  },


  // --- Mode rework: everyday basics (one photo per brand) ---


  // Carhartt
  {
    id: "carhartt_01",
    image: "/images/test/p_471d249709.webp",
    brand: "Carhartt",
    piece: "hooded duck jacket",
    category: "outerwear",
    group: "carhartt_01",
    modes: ["everyday"],
  },


  // Dickies
  {
    id: "dickies_01",
    image: "/images/test/p_78bb1f498f.webp",
    brand: "Dickies",
    piece: "brown carpenter jeans",
    category: "bottoms",
    group: "dickies_01",
    modes: ["everyday"],
  },


  // Wrangler
  {
    id: "wrangler_01",
    image: "/images/test/p_42d371ff00.webp",
    brand: "Wrangler",
    piece: "rigid denim jeans",
    category: "bottoms",
    group: "wrangler_01",
    modes: ["everyday"],
  },


  // Converse
  {
    id: "converse_01",
    image: "/images/test/p_237ce177d0.webp",
    brand: "Converse",
    piece: "grey low-top sneakers",
    category: "footwear",
    group: "converse_01",
    modes: ["everyday"],
  },


  // Dr. Martens
  {
    id: "dr_martens_01",
    image: "/images/test/p_d5441e85af.webp",
    brand: "Dr. Martens",
    piece: "oxblood lace-up boots",
    category: "footwear",
    group: "dr_martens_01",
    modes: ["everyday"],
  },


  // Red Wing
  {
    id: "red_wing_01",
    image: "/images/test/p_ffc19a6707.webp",
    brand: "Red Wing",
    piece: "Iron Ranger boots",
    category: "footwear",
    group: "red_wing_01",
    modes: ["everyday"],
  },


  // L.L.Bean
  {
    id: "ll_bean_01",
    image: "/images/test/p_e6a653f962.webp",
    brand: "L.L.Bean",
    piece: "duck boots",
    category: "footwear",
    group: "ll_bean_01",
    modes: ["everyday"],
  },


  // Lee
  {
    id: "lee_01",
    image: "/images/test/p_83bb009bf5.webp",
    brand: "Lee",
    piece: "light blue jeans",
    category: "bottoms",
    group: "lee_01",
    modes: ["everyday"],
  },


  // Schott
  {
    id: "schott_01",
    image: "/images/test/p_71437251dd.webp",
    brand: "Schott",
    piece: "Perfecto leather biker jacket",
    category: "outerwear",
    group: "schott_01",
    modes: ["everyday"],
  },


  // Clarks
  {
    id: "clarks_01",
    image: "/images/test/p_aa9f4b7d8f.webp",
    brand: "Clarks",
    piece: "suede Desert Trek shoes",
    category: "footwear",
    group: "clarks_01",
    modes: ["everyday"],
  },


  // Ralph Lauren
  {
    id: "ralph_lauren_01",
    image: "/images/test/p_0b610e1147.webp",
    brand: "Ralph Lauren",
    piece: "striped button-down shirt",
    category: "tops",
    group: "ralph_lauren_01",
    modes: ["everyday"],
  },


  // Lacoste
  {
    id: "lacoste_01",
    image: "/images/test/p_f9a12c324d.webp",
    brand: "Lacoste",
    piece: "mint polo shirt",
    category: "tops",
    group: "lacoste_01",
    modes: ["everyday"],
  },


  // The North Face
  {
    id: "the_north_face_01",
    image: "/images/test/p_7f7d650cd2.webp",
    brand: "The North Face",
    piece: "down parka",
    category: "outerwear",
    group: "the_north_face_01",
    modes: ["everyday"],
  },


  // Birkenstock
  {
    id: "birkenstock_01",
    image: "/images/test/p_ff70b609aa.webp",
    brand: "Birkenstock",
    piece: "two-strap sandals",
    category: "footwear",
    group: "birkenstock_01",
    modes: ["everyday"],
  },


  // Patagonia
  {
    id: "patagonia_01",
    image: "/images/test/p_524cfcb109.webp",
    brand: "Patagonia",
    piece: "orange quilted puffer jacket",
    category: "outerwear",
    group: "patagonia_01",
    modes: ["everyday"],
  },


  // Columbia
  {
    id: "columbia_01",
    image: "/images/test/p_e92f776fbd.webp",
    brand: "Columbia",
    piece: "blue ski jacket",
    category: "outerwear",
    group: "columbia_01",
    modes: ["everyday"],
  },


  // --- Mode rework: luxury houses (one photo per brand) ---


  // Chanel
  {
    id: "chanel_01",
    image: "/images/test/p_03407f0ea5.webp",
    brand: "Chanel",
    piece: "bouclé suit, Fall-Winter 1972-73",
    category: "tailoring",
    group: "chanel_01",
    modes: ["luxury"],
  },


  // Dior
  {
    id: "dior_01",
    image: "/images/test/p_a11ef00c13.webp",
    brand: "Dior",
    piece: "pink silk dress, Spring 1948",
    category: "dress",
    group: "dior_01",
    modes: ["luxury"],
  },


  // Yves Saint Laurent
  {
    id: "yves_saint_laurent_01",
    image: "/images/test/p_0b76a4b11e.webp",
    brand: "Yves Saint Laurent",
    piece: "velvet and taffeta evening dress",
    category: "dress",
    group: "yves_saint_laurent_01",
    modes: ["luxury"],
  },


  // Givenchy
  {
    id: "givenchy_01",
    image: "/images/test/p_8f5b9bdd36.webp",
    brand: "Givenchy",
    piece: "sequin and net evening dress, Fall 1982",
    category: "dress",
    group: "givenchy_01",
    modes: ["luxury"],
  },


  // Gucci
  {
    id: "gucci_01",
    image: "/images/test/p_adad3d8c5a.webp",
    brand: "Gucci",
    piece: "evening ensemble, Fall 2004",
    category: "dress",
    group: "gucci_01",
    modes: ["luxury"],
  },


  // Versace
  {
    id: "versace_01",
    image: "/images/test/p_8d3287ef6b.webp",
    brand: "Versace",
    piece: "printed evening dress",
    category: "dress",
    group: "versace_01",
    modes: ["luxury"],
  },


  // Valentino
  {
    id: "valentino_01",
    image: "/images/test/p_7a193a1b44.webp",
    brand: "Valentino",
    piece: "red evening gown",
    category: "dress",
    group: "valentino_01",
    modes: ["luxury"],
  },


  // Pierre Cardin
  {
    id: "pierre_cardin_01",
    image: "/images/test/p_63d3812e70.webp",
    brand: "Pierre Cardin",
    piece: "pink heat-moulded dress, 1968",
    category: "dress",
    group: "pierre_cardin_01",
    modes: ["luxury"],
  },


  // Christian Lacroix
  {
    id: "christian_lacroix_01",
    image: "/images/test/p_740567c806.webp",
    brand: "Christian Lacroix",
    piece: "strapless rose-print dress, Spring-Summer 1988",
    category: "dress",
    group: "christian_lacroix_01",
    modes: ["luxury"],
  },


  // Mugler
  {
    id: "mugler_01",
    image: "/images/test/p_2ace159ac0.webp",
    brand: "Mugler",
    piece: "black sculpted evening dress",
    category: "dress",
    group: "mugler_01",
    modes: ["luxury"],
  },


  // Lanvin
  {
    id: "lanvin_01",
    image: "/images/test/p_0d0e2425d9.webp",
    brand: "Lanvin",
    piece: "striped silk day dress, 1928",
    category: "dress",
    group: "lanvin_01",
    modes: ["luxury"],
  },


  // Schiaparelli
  {
    id: "schiaparelli_01",
    image: "/images/test/p_57a3234c82.webp",
    brand: "Schiaparelli",
    piece: "embroidered purple dress, Summer 1939",
    category: "dress",
    group: "schiaparelli_01",
    modes: ["luxury"],
  },


  // Halston
  {
    id: "halston_01",
    image: "/images/test/p_af029cc28b.webp",
    brand: "Halston",
    piece: "tan ultrasuede shirt dress, 1972",
    category: "dress",
    group: "halston_01",
    modes: ["luxury"],
  },


  // Alaïa
  {
    id: "alaia_01",
    image: "/images/test/p_cb68725e2e.webp",
    brand: "Alaïa",
    piece: "black fitted gown",
    category: "dress",
    group: "alaia_01",
    modes: ["luxury"],
  },


  // Emilio Pucci
  {
    id: "emilio_pucci_01",
    image: "/images/test/p_6520d7d424.webp",
    brand: "Emilio Pucci",
    piece: "printed silk cocktail dress, 1970s",
    category: "dress",
    group: "emilio_pucci_01",
    modes: ["luxury"],
  },


  // Oscar de la Renta
  {
    id: "oscar_de_la_renta_01",
    image: "/images/test/p_ba7a7f310f.webp",
    brand: "Oscar de la Renta",
    piece: "one-shoulder cocktail dress, 1966",
    category: "dress",
    group: "oscar_de_la_renta_01",
    modes: ["luxury"],
  },


  // Fendi
  {
    id: "fendi_01",
    image: "/images/test/p_6f16637ad3.webp",
    brand: "Fendi",
    piece: "floral silk tie",
    category: "accessories",
    group: "fendi_01",
    modes: ["luxury"],
  },


  // Prada
  {
    id: "prada_01",
    image: "/images/test/p_d5eeff2a1f.webp",
    brand: "Prada",
    piece: "silver leather wedges, 2005",
    category: "footwear",
    group: "prada_01",
    modes: ["luxury"],
  },


  // Hermès
  {
    id: "hermes_01",
    image: "/images/test/p_cb1c5c4102.webp",
    brand: "Hermès",
    piece: "ostrich leather handbag",
    category: "bags",
    group: "hermes_01",
    modes: ["luxury"],
  },


  // Burberry
  {
    id: "burberry_01",
    image: "/images/test/p_77f450950c.webp",
    brand: "Burberry",
    piece: "cotton gabardine trench coat",
    category: "outerwear",
    group: "burberry_01",
    modes: ["luxury"],
  },


  // --- Mode rework: more avant-garde designers (one photo per brand) ---


  // Junya Watanabe
  {
    id: "junya_watanabe_01",
    image: "/images/test/p_27bdc1a66f.webp",
    brand: "Junya Watanabe",
    piece: "patchwork denim jacket, 2002",
    category: "outerwear",
    group: "junya_watanabe_01",
    modes: ["avant-garde"],
  },
  {
    id: "junya_watanabe_02",
    image: "/images/test/p_a40d81c49f.webp",
    brand: "Junya Watanabe",
    piece: "printed cotton ensemble, 2009",
    category: "dress",
    group: "junya_watanabe_02",
    modes: ["avant-garde"],
  },


  // Undercover
  {
    id: "undercover_01",
    image: "/images/test/p_31d4570736.webp",
    brand: "Undercover",
    piece: "satin dress with organza roses, SS 2024",
    category: "dress",
    group: "undercover_01",
    modes: ["avant-garde"],
  },


  // Hussein Chalayan
  {
    id: "hussein_chalayan_01",
    image: "/images/test/p_d90ddc5ada.webp",
    brand: "Hussein Chalayan",
    piece: "Airmail dress, 1993",
    category: "dress",
    group: "hussein_chalayan_01",
    modes: ["avant-garde"],
  },


  // Iris van Herpen
  {
    id: "iris_van_herpen_01",
    image: "/images/test/p_cf1f9389ca.webp",
    brand: "Iris van Herpen",
    piece: "3D-printed shell ensemble, AW 2011-12",
    category: "dress",
    group: "iris_van_herpen_01",
    modes: ["avant-garde"],
  },


  // Walter Van Beirendonck
  {
    id: "walter_van_beirendonck_01",
    image: "/images/test/p_98661f4504.webp",
    brand: "Walter Van Beirendonck",
    piece: "padded satin jacket, 2017",
    category: "outerwear",
    group: "walter_van_beirendonck_01",
    modes: ["avant-garde"],
  },


  // Viktor & Rolf
  {
    id: "viktor_rolf_01",
    image: "/images/test/p_9d9770ce57.webp",
    brand: "Viktor & Rolf",
    piece: "\"Smoking\" suit, 1998",
    category: "tailoring",
    group: "viktor_rolf_01",
    modes: ["avant-garde"],
  },


  // Gareth Pugh
  {
    id: "gareth_pugh_01",
    image: "/images/test/p_c62b12623c.webp",
    brand: "Gareth Pugh",
    piece: "inflatable look, SS 2007",
    category: "dress",
    group: "gareth_pugh_01",
    modes: ["avant-garde"],
  },


  // Thom Browne
  {
    id: "thom_browne_01",
    image: "/images/test/p_579f0ce496.webp",
    brand: "Thom Browne",
    piece: "wool twill coat, Fall-Winter 2017",
    category: "outerwear",
    group: "thom_browne_01",
    modes: ["avant-garde"],
  },


  // Courrèges
  {
    id: "courreges_01",
    image: "/images/test/p_85da114bd6.webp",
    brand: "Courrèges",
    piece: "yellow wool dress, 1967",
    category: "dress",
    group: "courreges_01",
    modes: ["avant-garde"],
  },


  // Romeo Gigli
  {
    id: "romeo_gigli_01",
    image: "/images/test/p_c307dce941.webp",
    brand: "Romeo Gigli",
    piece: "knit dress and shrug, 1990s",
    category: "dress",
    group: "romeo_gigli_01",
    modes: ["avant-garde"],
  },


  // Dirk Bikkembergs
  {
    id: "dirk_bikkembergs_01",
    image: "/images/test/p_eaf0a4ff26.webp",
    brand: "Dirk Bikkembergs",
    piece: "striped men's jacket, c. 1997",
    category: "outerwear",
    group: "dirk_bikkembergs_01",
    modes: ["avant-garde"],
  },


  // Sacai
  {
    id: "sacai_01",
    image: "/images/test/p_fb4dae1e97.webp",
    brand: "Sacai",
    piece: "pleated camouflage two-piece dress, FW 2017",
    category: "dress",
    group: "sacai_01",
    modes: ["avant-garde"],
  },


  // Bernhard Willhelm
  {
    id: "bernhard_willhelm_01",
    image: "/images/test/p_14118b50e0.webp",
    brand: "Bernhard Willhelm",
    piece: "pleated dress, SS 2013",
    category: "dress",
    group: "bernhard_willhelm_01",
    modes: ["avant-garde"],
  },


  // Marine Serre
  {
    id: "marine_serre_01",
    image: "/images/test/p_7b2d9acf50.webp",
    brand: "Marine Serre",
    piece: "cage look, SS 2021",
    category: "dress",
    group: "marine_serre_01",
    modes: ["avant-garde"],
  },


  // Kansai Yamamoto
  {
    id: "kansai_yamamoto_01",
    image: "/images/test/p_62ee08f293.webp",
    brand: "Kansai Yamamoto",
    piece: "striped jumpsuit made for David Bowie, 1973",
    category: "dress",
    group: "kansai_yamamoto_01",
    modes: ["avant-garde"],
  },


  // Mihara Yasuhiro
  {
    id: "mihara_yasuhiro_01",
    image: "/images/test/p_65ad3e5906.webp",
    brand: "Mihara Yasuhiro",
    piece: "denim sneakers with melted soles",
    category: "footwear",
    group: "mihara_yasuhiro_01",
    modes: ["avant-garde"],
  },


  // Paco Rabanne
  {
    id: "paco_rabanne_01",
    image: "/images/test/p_a276a56462.webp",
    brand: "Paco Rabanne",
    piece: "metal-plate tunic, 1967",
    category: "dress",
    group: "paco_rabanne_01",
    modes: ["avant-garde"],
  },


  // Mitsuhiro Matsuda
  {
    id: "mitsuhiro_matsuda_01",
    image: "/images/test/p_6d13f726b8.webp",
    brand: "Mitsuhiro Matsuda",
    piece: "men's suit, c. 1986",
    category: "tailoring",
    group: "mitsuhiro_matsuda_01",
    modes: ["avant-garde"],
  },


  // Yoshiki Hishinuma
  {
    id: "yoshiki_hishinuma_01",
    image: "/images/test/p_8cc07da240.webp",
    brand: "Yoshiki Hishinuma",
    piece: "Leaf ensemble, 2001",
    category: "dress",
    group: "yoshiki_hishinuma_01",
    modes: ["avant-garde"],
  },
];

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
];

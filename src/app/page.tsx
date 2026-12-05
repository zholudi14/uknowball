import fs from "node:fs";
import path from "node:path";

import { DailySection } from "@/components/daily_section";
import { Hero } from "@/components/hero";
import { HeroCollage } from "@/components/hero_collage";
import { HowToPlay } from "@/components/how_to_play";
import { ScrollFade } from "@/components/scroll_fade";
import { SAMPLE_ITEMS } from "@/data/sample_items";


// Every photo in public/images/test can appear in the hero collage.
function get_hero_images() {
  const folder = path.join(process.cwd(), "public", "images", "test");

  if (!fs.existsSync(folder)) {
    return [];
  }

  return fs
    .readdirSync(folder)
    .filter((file) => file.endsWith(".webp"))
    .sort()
    .map((file) => `/images/test/${file}`);
}


// Photos for the daily card's carousel: for now, the avant-garde pool.
// Only the image paths reach the browser (random names, no brands).
function get_card_images() {
  return SAMPLE_ITEMS
    .filter((item) => item.modes.includes("avant-garde"))
    .map((item) => item.image);
}


export default function Home() {
  const images = get_hero_images();

  return (
    <main className="flex flex-1 flex-col">
      <ScrollFade />

      <HeroCollage images={images} />

      <Hero />

      <DailySection images={get_card_images()} />

      <HowToPlay />
    </main>
  );
}

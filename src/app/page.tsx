import fs from "node:fs";
import path from "node:path";

import { GameModes } from "@/components/game_modes";
import { Hero } from "@/components/hero";
import { HeroCollage } from "@/components/hero_collage";
import { HowToPlay } from "@/components/how_to_play";
import { LeaderboardCarousel } from "@/components/leaderboard_carousel";
import { ScrollFade } from "@/components/scroll_fade";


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


export default function Home() {
  const images = get_hero_images();

  return (
    <main className="flex flex-1 flex-col">
      <ScrollFade />

      <HeroCollage images={images} />

      <Hero />

      <GameModes />

      <LeaderboardCarousel />

      <HowToPlay />
    </main>
  );
}

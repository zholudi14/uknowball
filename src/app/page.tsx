import fs from "node:fs";
import path from "node:path";

import { SecondaryButton } from "@/components/secondary_button";
import { TeaserSlideshow } from "@/components/teaser_slideshow";


// Every photo in public/images/test is shown in the teaser.
function get_teaser_images() {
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
  const images = get_teaser_images();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 pb-16">
      <TeaserSlideshow images={images} />

      <SecondaryButton>Play</SecondaryButton>
    </main>
  );
}

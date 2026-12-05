"use client";

// Second screen of the home page: the three game modes and, under them,
// the rotating leaderboard widget. Fades in as the hero fades out.
// Choosing a mode opens its game page without reloading the site.

import { useRouter } from "next/navigation";

import { GameModeCard } from "@/components/game_mode_card";
import { LeaderboardCarousel } from "@/components/leaderboard_carousel";
import { useLanguage } from "@/lib/i18n/language_provider";


export function GameModes() {
  const { t } = useLanguage();
  const router = useRouter();

  // The photo that represents each style. Modes without a game yet are disabled.
  const modes = [
    { number: "I", slug: "avant-garde", name: t.mode_avant_garde, description: t.mode_avant_garde_text, image: "/images/test/p_2857272022.webp", ready: true },
    { number: "II", slug: "luxury", name: t.mode_luxury, description: t.mode_luxury_text, image: "/images/test/p_03407f0ea5.webp", ready: true },
    { number: "III", slug: "everyday", name: t.mode_everyday, description: t.mode_everyday_text, image: "/images/test/p_b8abbf690a.webp", ready: true },
  ];


  return (
    <section
      id="modes"
      className="flex min-h-svh flex-col items-center justify-center gap-12 px-6 py-24"
      style={{
        opacity: "calc(1 - var(--hero-fade, 1))",
        transform: "translateY(calc(var(--hero-fade, 1) * 40px))",
      }}
    >
      <h2 className="font-display font-light text-5xl sm:text-6xl text-blood text-center">
        {t.modes_title}
      </h2>

      <div className="flex flex-wrap justify-center gap-10">
        {modes.map((mode) => (
          <GameModeCard
            key={mode.number}
            number={mode.number}
            name={mode.name}
            description={mode.description}
            image={mode.image}
            badge={mode.ready ? undefined : t.mode_soon}
            onPlay={mode.ready ? () => router.push(`/play/${mode.slug}`) : undefined}
          />
        ))}
      </div>


      <LeaderboardCarousel />
    </section>
  );
}

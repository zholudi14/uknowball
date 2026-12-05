"use client";

// Second screen of the home page: today's set and, under it, the rotating
// leaderboard widget. Fades in as the hero fades out.

import { DailyCard } from "@/components/daily_card";
import { LeaderboardCarousel } from "@/components/leaderboard_carousel";
import { useLanguage } from "@/lib/i18n/language_provider";


export function DailySection({ images }: { images: string[] }) {
  const { t } = useLanguage();


  return (
    <section
      id="daily"
      className="flex min-h-svh flex-col items-center justify-center gap-12 px-6 py-24"
      style={{
        opacity: "calc(1 - var(--hero-fade, 1))",
        transform: "translateY(calc(var(--hero-fade, 1) * 40px))",
      }}
    >
      <h2 className="font-display font-light text-5xl sm:text-6xl text-blood text-center">
        {t.daily_title}
      </h2>

      <DailyCard images={images} />

      <LeaderboardCarousel />
    </section>
  );
}

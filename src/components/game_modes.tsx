"use client";

// The three game modes. Fades in as the hero fades out.

import { GameModeCard } from "@/components/game_mode_card";
import { useLanguage } from "@/lib/i18n/language_provider";


export function GameModes() {
  const { t } = useLanguage();

  // The photo that represents each style.
  const modes = [
    { number: "I", name: t.mode_avant_garde, description: t.mode_avant_garde_text, image: "/images/test/cdg_09.webp" },
    { number: "II", name: t.mode_luxury, description: t.mode_luxury_text, image: "/images/test/rick_owens_04.webp" },
    { number: "III", name: t.mode_everyday, description: t.mode_everyday_text, image: "/images/test/cdg_11.webp" },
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
          <GameModeCard key={mode.number} {...mode} />
        ))}
      </div>
    </section>
  );
}

"use client";

// First screen of the home page: a museum-label style card with the
// headline over the photo collage, a button down to the game modes,
// the rotating leaderboard widget, and a small scroll hint.
// Fades out as you scroll.
//
// Laptop and wider: card + button on the left, leaderboard on the right.
// Narrow screens: card, button, then the leaderboard underneath.

import Image from "next/image";

import { LeaderboardCarousel } from "@/components/leaderboard_carousel";
import { SecondaryButton } from "@/components/secondary_button";
import { useLanguage } from "@/lib/i18n/language_provider";


export function Hero() {
  const { t } = useLanguage();


  function go_to_modes() {
    document.getElementById("modes")?.scrollIntoView({ behavior: "smooth" });
  }


  return (
    <section
      className="relative flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center gap-10 px-6 pt-12 pb-28"
      style={{ opacity: "var(--hero-fade, 1)" }}
    >
      <div className="flex w-full flex-col items-center gap-10 lg:w-auto lg:flex-row lg:gap-12 xl:gap-16">
        <div className="flex flex-col items-center gap-10 lg:shrink-0">
          {/* Museum label, headed by the logo like a house mark */}
          <div className="flex max-w-xl lg:w-[32rem] xl:w-[36rem] flex-col items-center border border-blood bg-bone/85 px-8 py-10 sm:px-12 text-center text-blood backdrop-blur-sm">
            <Image
              src="/images/logo.png"
              alt="uknowball"
              width={3739}
              height={1581}
              className="h-auto w-48 sm:w-60"
            />

            <span aria-hidden="true" className="my-7 block h-px w-16 bg-blood" />

            <p className="text-sm uppercase tracking-[0.3em] font-light">
              {t.hero_kicker}
            </p>

            <h1 className="mt-4 font-display font-light text-6xl sm:text-7xl lg:text-6xl xl:text-7xl leading-none">
              {t.hero_title}
            </h1>

            <p className="mt-6 text-lg font-light leading-relaxed">
              {t.hero_text}
            </p>
          </div>


          <SecondaryButton onClick={go_to_modes}>
            {t.hero_cta}
          </SecondaryButton>
        </div>


        <LeaderboardCarousel className="lg:w-96 lg:shrink-0 xl:w-md" />
      </div>


      {/* Scroll hint */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 flex flex-col items-center gap-2 text-blood"
      >
        <span className="text-xs uppercase tracking-[0.3em] font-light">
          {t.hero_scroll}
        </span>

        <span className="block h-12 w-px bg-blood animate-[scroll-hint_1.8s_ease-in-out_infinite] motion-reduce:animate-none" />
      </div>
    </section>
  );
}

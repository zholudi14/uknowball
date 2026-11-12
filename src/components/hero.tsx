"use client";

// First screen of the home page: a museum-label style card with the
// headline over the photo collage, a button down to the game modes,
// and a small scroll hint. Fades out as you scroll.

import { SecondaryButton } from "@/components/secondary_button";
import { useLanguage } from "@/lib/i18n/language_provider";


export function Hero() {
  const { t } = useLanguage();


  function go_to_modes() {
    document.getElementById("modes")?.scrollIntoView({ behavior: "smooth" });
  }


  return (
    <section
      className="relative flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center gap-10 px-6 py-16"
      style={{ opacity: "var(--hero-fade, 1)" }}
    >
      {/* Museum label */}
      <div className="max-w-xl border border-blood bg-bone/85 px-8 py-10 sm:px-12 text-center text-blood backdrop-blur-sm">
        <p className="text-sm uppercase tracking-[0.3em] font-light">
          {t.hero_kicker}
        </p>

        <h1 className="mt-4 font-display font-light text-6xl sm:text-7xl leading-none">
          {t.hero_title}
        </h1>

        <p className="mt-6 text-lg font-light leading-relaxed">
          {t.hero_text}
        </p>
      </div>


      <SecondaryButton onClick={go_to_modes}>
        {t.hero_cta}
      </SecondaryButton>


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

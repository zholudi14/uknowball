"use client";

// Three short steps explaining the game.

import { useLanguage } from "@/lib/i18n/language_provider";


export function HowToPlay() {
  const { t } = useLanguage();

  const steps = [
    { number: "I", title: t.how_look, text: t.how_look_text },
    { number: "II", title: t.how_choose, text: t.how_choose_text },
    { number: "III", title: t.how_share, text: t.how_share_text },
  ];


  return (
    <section id="how" className="px-6 py-24">
      <h2 className="font-display font-light text-5xl sm:text-6xl text-blood text-center">
        {t.how_title}
      </h2>

      <ol className="mx-auto mt-14 grid max-w-5xl gap-10 sm:grid-cols-3">
        {steps.map((step) => (
          <li key={step.number} className="border-t border-blood pt-6 text-blood">
            <span className="font-display font-light text-4xl">{step.number}</span>

            <h3 className="mt-3 text-xl uppercase tracking-[0.2em] font-light">
              {step.title}
            </h3>

            <p className="mt-2 font-light leading-relaxed">
              {step.text}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

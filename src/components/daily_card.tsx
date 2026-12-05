"use client";

// The home page card for today's set: a slow carousel of photos, the set
// number, how far the player got, and one button into the game.
//
// For now the carousel shows 4 random photos from the avant-garde pool
// (picked in the browser, so every visit differs). Later: photos from
// earlier daily sets.
// The photos are black-and-white and turn to color when the card is hovered.

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Countdown } from "@/components/countdown";
import { SecondaryButton } from "@/components/secondary_button";
import { shuffle } from "@/lib/daily/shuffle";
import { useDaily } from "@/lib/daily/use_daily";
import { useLanguage } from "@/lib/i18n/language_provider";


const PHOTOS = 4;
const INTERVAL_MS = 3500;


export function DailyCard({ images }: { images: string[] }) {
  const { t } = useLanguage();
  const router = useRouter();
  const { state } = useDaily();

  const [photos, set_photos] = useState<string[]>([]);
  const [index, set_index] = useState(0);


  // Random photos after the page loads, so the server and browser render the same.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- random pick must wait for the browser
    set_photos(shuffle(images).slice(0, PHOTOS));
  }, [images]);


  useEffect(() => {
    if (photos.length < 2) {
      return;
    }

    const timer = setInterval(() => set_index((i) => (i + 1) % photos.length), INTERVAL_MS);

    return () => clearInterval(timer);
  }, [photos.length]);


  const ready = state.status === "ready";
  const total = ready ? state.view.rounds.length : 5;
  const answered = ready ? Math.min(state.reveals.length, total) : 0;
  const finished = ready && answered >= total;
  const score = ready ? state.reveals.filter((reveal) => reveal.correct).length : 0;

  let button = t.daily_play;

  if (finished) {
    button = t.daily_see_result;
  } else if (answered > 0) {
    button = t.daily_continue;
  }


  return (
    <article
      className="
        group/card flex w-full max-w-sm flex-col border border-blood bg-bone/60 p-5 text-blood
        transition-transform duration-300 hover:-translate-y-1
        motion-reduce:transition-none motion-reduce:hover:translate-y-0
      "
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-display font-light text-3xl">
          uknowball{ready && ` #${state.view.number}`}
        </span>

        <span className="text-xs uppercase tracking-[0.2em] font-light">{t.daily_today}</span>
      </div>


      {/* Photo carousel: all photos stacked, the current one faded in. */}
      <div className="relative mt-3 aspect-[3/4] w-full overflow-hidden border-8 border-bone bg-bone">
        {photos.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            sizes="352px"
            preload={i === 0}
            aria-hidden={i !== index}
            className="
              object-cover grayscale transition-[filter,opacity] duration-1000
              group-hover/card:grayscale-0 motion-reduce:transition-none
            "
            style={{ opacity: i === index ? 1 : 0 }}
          />
        ))}
      </div>

      {/* Which photo is showing */}
      <ol aria-hidden="true" className="mt-3 flex justify-center gap-1.5">
        {photos.map((src, i) => (
          <li key={src} className={`size-2 border border-blood ${i === index ? "bg-blood" : ""}`} />
        ))}
      </ol>


      <p className="mt-4 font-light leading-snug">{t.daily_text}</p>


      {/* Progress today */}
      {ready && answered > 0 && (
        <p className="mt-3 text-sm uppercase tracking-[0.2em] font-light">
          {finished
            ? `${t.daily_your_score} ${score} / ${total}`
            : `${t.game_round} ${answered + 1} / ${total}`}
        </p>
      )}

      {finished && <Countdown until={state.view.resets_at} className="mt-1 text-sm font-light" />}


      <SecondaryButton className="mt-5 w-full" onClick={() => router.push("/play")}>
        {button}
      </SecondaryButton>
    </article>
  );
}

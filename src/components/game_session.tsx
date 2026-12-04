"use client";

// One full game: 5 rounds, then a result screen.
// Each round shows a photo and 4 brands. After answering, the right brand
// is revealed with a short description of the piece.
// Keyboard: 1-4 to answer, Enter for the next round.
//
// Approved player uploads for the mode are fetched first (/api/pool) and
// mixed into the rounds; their uploader is credited after answering.

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ReportForm } from "@/components/report_form";
import { SecondaryButton } from "@/components/secondary_button";
import { useAuth } from "@/lib/auth/auth_provider";
import type { Profile } from "@/lib/auth/types";
import { create_client } from "@/lib/supabase/client";
import { make_game } from "@/lib/game/make_game";
import type { GameItem, Mode, Round } from "@/lib/game/types";
import { useLanguage } from "@/lib/i18n/language_provider";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { collab_name } from "@/lib/uploads/types";


type GameSessionProps = {
  mode: Mode;
};


const MODE_NAME_KEY: Record<Mode, keyof Dictionary> = {
  "avant-garde": "mode_avant_garde",
  "luxury": "mode_luxury",
  "everyday": "mode_everyday",
};


export function GameSession({ mode }: GameSessionProps) {
  const { t } = useLanguage();

  // Rounds are random, so they are made in the browser after the page loads.
  const [rounds, set_rounds] = useState<Round[] | null>(null);
  const [index, set_index] = useState(0);
  const [answers, set_answers] = useState<string[]>([]);

  // Player uploads for this mode, loaded once and reused for "Play again".
  const uploads = useRef<GameItem[]>([]);


  const start_game = useCallback(() => {
    set_rounds(make_game(mode, uploads.current));
    set_index(0);
    set_answers([]);
  }, [mode]);


  useEffect(() => {
    let cancelled = false;

    load_uploads(mode).then((items) => {
      if (!cancelled) {
        uploads.current = items;
        start_game();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [mode, start_game]);


  const finished = rounds !== null && index >= rounds.length;
  const round = rounds && !finished ? rounds[index] : null;
  const chosen = answers[index];
  const answered = chosen !== undefined;

  const results = rounds
    ? answers.map((answer, i) => answer === rounds[i].item.brand)
    : [];

  const score = results.filter(Boolean).length;


  const answer = useCallback((brand: string) => {
    if (!round || answered) {
      return;
    }

    set_answers((list) => [...list, brand]);
  }, [round, answered]);


  const next = useCallback(() => {
    if (answered) {
      set_index((value) => value + 1);
    }
  }, [answered]);


  // Keyboard shortcuts.
  useEffect(() => {
    function on_key(event: KeyboardEvent) {
      if (!round) {
        return;
      }

      // Typing in a form field (e.g. the report note) isn't a game shortcut,
      // and a focused button already handles its own Enter.
      const target = event.target as HTMLElement | null;

      if (target?.closest("input, textarea, select")) {
        return;
      }

      if (event.key === "Enter" && target?.closest("button, a")) {
        return;
      }

      const number = Number(event.key);

      if (number >= 1 && number <= round.options.length) {
        answer(round.options[number - 1]);
      }

      if (event.key === "Enter") {
        next();
      }
    }

    window.addEventListener("keydown", on_key);

    return () => window.removeEventListener("keydown", on_key);
  }, [round, answer, next]);


  const mode_name = String(t[MODE_NAME_KEY[mode]]);


  // Loading
  if (!rounds) {
    return (
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <p className="text-blood font-light">{t.game_loading}</p>
      </main>
    );
  }


  // Result screen
  if (finished) {
    return (
      <GameResult
        mode={mode}
        mode_name={mode_name}
        results={results}
        score={score}
        on_play_again={start_game}
      />
    );
  }


  // Round screen
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
      {/* Top bar: mode, round counter, progress, score */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-blood/40 pb-4 text-blood">
        <div>
          <p className="font-display font-light text-4xl leading-none">{mode_name}</p>

          <p className="mt-2 text-sm uppercase tracking-[0.25em] font-light">
            {t.game_round} {index + 1} / {rounds.length}
          </p>
        </div>

        <div className="flex items-center gap-6">
          <Progress results={results} total={rounds.length} current={index} />

          <p className="text-sm uppercase tracking-[0.25em] font-light">
            {t.game_score} {score}
          </p>
        </div>
      </div>


      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,22rem)_1fr]">
        {/* Photo */}
        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm border-8 border-bone bg-bone">
          <Image
            key={round!.item.id}
            src={round!.item.image}
            alt=""
            fill
            preload
            sizes="(min-width: 768px) 352px, 90vw"
            className="object-contain animate-[photo-in_500ms_ease-out_both]"
          />

          {/* Credit for player photos, shown once the answer is out. */}
          {answered && round!.item.credit && (
            <p className="absolute top-full -right-2 mt-4 text-sm font-light text-blood">
              {t.game_photo_by} @{round!.item.credit}
            </p>
          )}
        </div>


        {/* Question and options */}
        <div className="flex flex-col gap-4">
          <h1 className="font-display font-light text-4xl text-blood">
            {t.game_question}
          </h1>

          <ul className="flex flex-col gap-3">
            {round!.options.map((brand, i) => (
              <li key={brand}>
                <AnswerOption
                  brand={brand}
                  number={i + 1}
                  answered={answered}
                  is_correct={brand === round!.item.brand}
                  is_chosen={brand === chosen}
                  on_choose={() => answer(brand)}
                />
              </li>
            ))}
          </ul>


          {/* Reveal after answering */}
          <div aria-live="polite" className="min-h-28 text-blood">
            {answered && (
              <div className="flex flex-col items-start gap-4 animate-[photo-in_300ms_ease-out_both]">
                <p className="font-light leading-relaxed">
                  {chosen === round!.item.brand
                    ? t.game_correct
                    : `${t.game_wrong} ${collab_name(round!.item.brand, round!.item.collab)}.`}

                  {/* A collab gets its full name even when guessed right. */}
                  {chosen === round!.item.brand && round!.item.collab?.length
                    ? ` ${collab_name(round!.item.brand, round!.item.collab)}.`
                    : ""}
                  {" "}
                  <span className="italic">{round!.item.piece}</span>
                </p>

                <SecondaryButton onClick={next} autoFocus>
                  {index + 1 < rounds.length ? t.game_next : t.game_finish}
                </SecondaryButton>

                {/* Player photos can be reported (wrong brand, tag visible, ...). */}
                {round!.item.submission_id && (
                  <ReportForm key={round!.item.id} t={t} submission_id={round!.item.submission_id} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}


// Approved uploads for a mode. Any problem just means a game of sample photos.
async function load_uploads(mode: Mode): Promise<GameItem[]> {
  try {
    const response = await fetch(`/api/pool?mode=${mode}`, { signal: AbortSignal.timeout(5000) });

    if (!response.ok) {
      return [];
    }

    const { items } = (await response.json()) as { items?: GameItem[] };

    return items ?? [];
  } catch {
    return [];
  }
}


type AnswerOptionProps = {
  brand: string;
  number: number;
  answered: boolean;
  is_correct: boolean;
  is_chosen: boolean;
  on_choose: () => void;
};


// Before answering: a normal SecondaryButton.
// After: a still block showing the right answer (filled) and a wrong pick (crossed out).
function AnswerOption({ brand, number, answered, is_correct, is_chosen, on_choose }: AnswerOptionProps) {
  const label = (
    <span className="flex w-full items-center gap-4">
      <span className="text-sm opacity-60">{number}</span>

      <span>{brand}</span>
    </span>
  );

  if (!answered) {
    return (
      <SecondaryButton className="w-full text-left" onClick={on_choose}>
        {label}
      </SecondaryButton>
    );
  }

  let state = "border-blood/30 bg-bone/40 text-blood/50";

  if (is_correct) {
    state = "border-blood bg-blood text-bone";
  } else if (is_chosen) {
    state = "border-blood/60 bg-bone/40 text-blood/60 line-through";
  }

  return (
    <div className={`w-full border px-5 py-3 text-2xl font-thin ${state}`}>
      {label}
    </div>
  );
}


type ProgressProps = {
  results: boolean[];
  total: number;
  current?: number;
};


// One square per round: filled = right, crossed = wrong, outline = not played yet.
function Progress({ results, total, current }: ProgressProps) {
  return (
    <ol className="flex gap-1.5" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => {
        const result = results[i];

        let style = "border-blood/40";

        if (result === true) {
          style = "border-blood bg-blood";
        } else if (result === false || i === current) {
          style = "border-blood";
        }

        return (
          <li key={i} className={`relative size-4 overflow-hidden border ${style}`}>
            {result === false && (
              <span className="absolute left-1/2 -top-1/4 h-[150%] w-px bg-blood rotate-45" />
            )}
          </li>
        );
      })}
    </ol>
  );
}


type GameResultProps = {
  mode: Mode;
  mode_name: string;
  results: boolean[];
  score: number;
  on_play_again: () => void;
};


function GameResult({ mode, mode_name, results, score, on_play_again }: GameResultProps) {
  const { t } = useLanguage();
  const { configured, user, profile, set_profile } = useAuth();
  const [copied, set_copied] = useState(false);
  const [save_state, set_save_state] = useState<"idle" | "saved" | "error">("idle");
  const saved_once = useRef(false);


  // Logged in: save this game once (the server updates score and streak).
  useEffect(() => {
    if (!configured || !user || saved_once.current) {
      return;
    }

    saved_once.current = true;

    create_client()
      .rpc("record_game", { p_mode: mode, p_score: score, p_total: results.length })
      .then(({ data, error }) => {
        if (error) {
          set_save_state("error");
          return;
        }

        set_profile(data as Profile);
        set_save_state("saved");
      });
  }, [configured, user, mode, score, results.length, set_profile]);


  async function share() {
    const squares = results.map((right) => (right ? "■" : "□")).join("");
    const url = `${window.location.origin}/play/${mode}`;
    const text = `uknowball · ${mode_name} ${score}/${results.length}\n${squares}`;

    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }

      await navigator.clipboard.writeText(`${text}\n${url}`);
      set_copied(true);
      setTimeout(() => set_copied(false), 2000);
    } catch {
      // Share sheet closed or clipboard blocked: nothing to do.
    }
  }


  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-md flex-col items-center border border-blood bg-bone/85 px-8 py-12 text-center text-blood backdrop-blur-sm">
        <p className="text-sm uppercase tracking-[0.3em] font-light">{mode_name}</p>

        <h1 className="mt-3 font-display font-light text-5xl">{t.result_title}</h1>

        <p className="mt-8 font-display font-light text-8xl leading-none">
          {score}
          <span className="text-4xl"> / {results.length}</span>
        </p>

        <p className="mt-3 font-light">{t.result_text}</p>

        <div className="mt-6">
          <Progress results={results} total={results.length} />
        </div>


        {/* Saved to profile, or a nudge to log in */}
        {configured && (
          <p aria-live="polite" className="mt-6 text-sm font-light">
            {save_state === "saved" && profile && (
              <>
                {t.result_saved} {profile.current_streak} {t.profile_days}
              </>
            )}

            {save_state === "error" && t.result_save_error}

            {!user && (
              <Link
                href={`/login?next=/play/${mode}`}
                className="underline underline-offset-4 decoration-1 hover:decoration-2"
              >
                {t.result_login}
              </Link>
            )}
          </p>
        )}


        <div className="mt-10 flex w-full flex-col gap-3">
          <SecondaryButton className="w-full" onClick={share}>
            {copied ? t.result_copied : t.result_share}
          </SecondaryButton>

          <SecondaryButton className="w-full" onClick={on_play_again}>
            {t.result_again}
          </SecondaryButton>

          <Link
            href="/#modes"
            className="mt-2 font-light underline underline-offset-4 decoration-1 hover:decoration-2"
          >
            {t.result_back}
          </Link>
        </div>
      </div>
    </main>
  );
}

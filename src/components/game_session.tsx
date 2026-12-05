"use client";

// Today's daily game: 5 rounds, the same for every player, then a result screen.
// Each round shows a photo and 4 brands. The server checks the answer and only
// then sends the right brand, a short description and the uploader's credit.
// Keyboard: 1-4 to answer, Enter for the next round.
//
// Logged in: answers are saved on the server, so a reload (or another device)
// continues where the player stopped, and a finished set can't be played again.
// Guests: progress is kept in this browser (src/lib/daily/local.ts).

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Countdown } from "@/components/countdown";
import { ReportForm } from "@/components/report_form";
import { SecondaryButton } from "@/components/secondary_button";
import { useAuth } from "@/lib/auth/auth_provider";
import type { Profile } from "@/lib/auth/types";
import type { AnswerResponse, DailyView, Reveal } from "@/lib/daily/types";
import { useDaily } from "@/lib/daily/use_daily";
import { useLanguage } from "@/lib/i18n/language_provider";


export function GameSession() {
  const { t } = useLanguage();
  const { set_profile } = useAuth();
  const { state, add_reveal } = useDaily();

  // The round on screen. Starts at the first unanswered round once loaded.
  const [index, set_index] = useState<number | null>(null);

  // The option sent to the server, while waiting for its answer.
  const [pending, set_pending] = useState<string | null>(null);
  const [error, set_error] = useState<"failed" | "day_over" | null>(null);


  const ready = state.status === "ready";
  const view = ready ? state.view : null;
  const reveals = ready ? state.reveals : [];

  if (ready && index === null) {
    set_index(Math.min(state.reveals.length, state.view.rounds.length));
  }


  const total = view?.rounds.length ?? 0;
  const finished = view !== null && index !== null && index >= total;
  const round = view && index !== null && !finished ? view.rounds[index] : null;
  const revealed = index !== null ? reveals[index] : undefined;

  const results = reveals.map((reveal) => reveal.correct);
  const score = results.filter(Boolean).length;


  const answer = useCallback(async (choice: string) => {
    if (!view || index === null || !round || revealed || pending) {
      return;
    }

    set_pending(choice);
    set_error(null);

    try {
      const response = await fetch("/api/daily/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ day: view.day, round: index, choice }),
        signal: AbortSignal.timeout(10_000),
      });

      const data = (await response.json()) as AnswerResponse & { error?: string };

      if (!response.ok) {
        set_error(data.error === "day_over" ? "day_over" : "failed");
        return;
      }

      const { profile, ...reveal } = data;

      add_reveal(reveal as Reveal);

      if (profile) {
        set_profile(profile as Profile);
      }
    } catch {
      set_error("failed");
    } finally {
      set_pending(null);
    }
  }, [view, index, round, revealed, pending, add_reveal, set_profile]);


  const next = useCallback(() => {
    if (revealed) {
      set_index((value) => (value ?? 0) + 1);
    }
  }, [revealed]);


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


  // Loading or failed
  if (state.status !== "ready" || index === null) {
    return (
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <p className="text-blood font-light">
          {state.status === "error" ? t.daily_error : t.game_loading}
        </p>
      </main>
    );
  }


  // Result screen
  if (finished) {
    return <GameResult view={view!} results={results} score={score} signed_in={state.signed_in} />;
  }


  const chosen = revealed?.choice ?? pending ?? undefined;


  // Round screen
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
      {/* Top bar: set number, round counter, progress, score */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-blood/40 pb-4 text-blood">
        <div>
          <p className="font-display font-light text-4xl leading-none">uknowball #{view!.number}</p>

          <p className="mt-2 text-sm uppercase tracking-[0.25em] font-light">
            {t.game_round} {index + 1} / {total}
          </p>
        </div>

        <div className="flex items-center gap-6">
          <Progress results={results} total={total} current={index} />

          <p className="text-sm uppercase tracking-[0.25em] font-light">
            {t.game_score} {score}
          </p>
        </div>
      </div>


      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,22rem)_1fr]">
        {/* Photo */}
        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm border-8 border-bone bg-bone">
          <Image
            key={round!.image}
            src={round!.image}
            alt=""
            fill
            preload
            sizes="(min-width: 768px) 352px, 90vw"
            className="object-contain animate-[photo-in_500ms_ease-out_both]"
          />

          {/* Credit for player photos, shown once the answer is out. */}
          {revealed?.credit && (
            <p className="absolute top-full -right-2 mt-4 text-sm font-light text-blood">
              {t.game_photo_by} @{revealed.credit}
            </p>
          )}
        </div>


        {/* Question and options */}
        <div className="flex flex-col gap-4">
          <h1 className="font-display font-light text-4xl text-blood">
            {t.game_question}
          </h1>

          <ul className="flex flex-col gap-3" aria-busy={pending !== null}>
            {round!.options.map((brand, i) => (
              <li key={brand}>
                <AnswerOption
                  brand={brand}
                  number={i + 1}
                  answered={revealed !== undefined}
                  waiting={pending !== null}
                  is_correct={brand === revealed?.answer}
                  is_chosen={brand === chosen}
                  on_choose={() => answer(brand)}
                />
              </li>
            ))}
          </ul>


          {/* Reveal after answering */}
          <div aria-live="polite" className="min-h-28 text-blood">
            {error && (
              <p className="font-light">
                {error === "day_over" ? t.daily_day_over : t.daily_answer_error}
              </p>
            )}

            {revealed && (
              <div className="flex flex-col items-start gap-4 animate-[photo-in_300ms_ease-out_both]">
                <p className="font-light leading-relaxed">
                  {revealed.correct
                    ? t.game_correct
                    : `${t.game_wrong} ${revealed.answer}.`}
                  {" "}
                  <span className="italic">{revealed.piece}</span>
                </p>

                <SecondaryButton onClick={next} autoFocus>
                  {index + 1 < total ? t.game_next : t.game_finish}
                </SecondaryButton>

                {/* Player photos can be reported (wrong brand, tag visible, ...). */}
                {revealed.submission_id && (
                  <ReportForm key={revealed.submission_id} t={t} submission_id={revealed.submission_id} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}


type AnswerOptionProps = {
  brand: string;
  number: number;
  answered: boolean;
  waiting: boolean;
  is_correct: boolean;
  is_chosen: boolean;
  on_choose: () => void;
};


// Before answering: a normal SecondaryButton (locked while the answer is checked,
// with the pick outlined). After: a still block showing the right answer (filled)
// and a wrong pick (crossed out).
function AnswerOption({ brand, number, answered, waiting, is_correct, is_chosen, on_choose }: AnswerOptionProps) {
  const label = (
    <span className="flex w-full items-center gap-4">
      <span className="text-sm opacity-60">{number}</span>

      <span>{brand}</span>
    </span>
  );

  if (!answered) {
    return (
      <SecondaryButton
        className={`w-full text-left ${waiting && is_chosen ? "outline-2 outline-blood" : ""}`}
        disabled={waiting}
        onClick={on_choose}
      >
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
  view: DailyView;
  results: boolean[];
  score: number;
  signed_in: boolean;
};


function GameResult({ view, results, score, signed_in }: GameResultProps) {
  const { t } = useLanguage();
  const { configured, profile } = useAuth();
  const [copied, set_copied] = useState(false);


  async function share() {
    const squares = results.map((right) => (right ? "■" : "□")).join("");
    const url = window.location.origin;
    const text = `uknowball #${view.number} · ${score}/${results.length}\n${squares}`;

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
        <p className="text-sm uppercase tracking-[0.3em] font-light">uknowball #{view.number}</p>

        <h1 className="mt-3 font-display font-light text-5xl">{t.result_title}</h1>

        <p className="mt-8 font-display font-light text-8xl leading-none">
          {score}
          <span className="text-4xl"> / {results.length}</span>
        </p>

        <p className="mt-3 font-light">{t.result_text}</p>

        <div className="mt-6">
          <Progress results={results} total={results.length} />
        </div>


        {/* Streak, or a nudge to log in */}
        {configured && (
          <p className="mt-6 text-sm font-light">
            {signed_in && profile && (
              <>
                {t.result_saved} {profile.current_streak} {t.profile_days}
              </>
            )}

            {!signed_in && (
              <Link
                href="/login?next=/play"
                className="underline underline-offset-4 decoration-1 hover:decoration-2"
              >
                {t.result_login}
              </Link>
            )}
          </p>
        )}


        <Countdown until={view.resets_at} className="mt-6 font-light" />


        <div className="mt-10 flex w-full flex-col gap-3">
          <SecondaryButton className="w-full" onClick={share}>
            {copied ? t.result_copied : t.result_share}
          </SecondaryButton>

          <Link
            href="/leaderboard"
            className="mt-2 font-light underline underline-offset-4 decoration-1 hover:decoration-2"
          >
            {t.result_leaderboard}
          </Link>

          <Link
            href="/"
            className="font-light underline underline-offset-4 decoration-1 hover:decoration-2"
          >
            {t.result_back}
          </Link>
        </div>
      </div>
    </main>
  );
}

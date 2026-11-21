"use client";

// One leaderboard per game mode, side by side on the same page.
// Ranked by total score in that mode. Rank 1 is shown as the mode's champion.

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth/auth_provider";
import { MODES, type Mode } from "@/lib/game/types";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { useLanguage } from "@/lib/i18n/language_provider";
import { create_client, SUPABASE_CONFIGURED } from "@/lib/supabase/client";


const LIMIT = 10;


type Row = {
  mode: Mode;
  rank: number;
  user_id: string;
  username: string;
  score: number;
  games: number;
};


// "loading" -> waiting for Supabase, "error" -> the request failed.
type Boards = Record<Mode, Row[]> | "loading" | "error";


const NUMBERS: Record<Mode, string> = { "avant-garde": "I", "luxury": "II", "everyday": "III" };


function mode_name(t: Dictionary, mode: Mode): string {
  const names: Record<Mode, string> = {
    "avant-garde": t.mode_avant_garde,
    "luxury": t.mode_luxury,
    "everyday": t.mode_everyday,
  };

  return names[mode];
}


function empty_boards(): Record<Mode, Row[]> {
  return { "avant-garde": [], "luxury": [], "everyday": [] };
}


export function LeaderboardView() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [boards, set_boards] = useState<Boards>(SUPABASE_CONFIGURED ? "loading" : empty_boards());


  useEffect(() => {
    if (!SUPABASE_CONFIGURED) {
      return;
    }

    create_client()
      .rpc("mode_leaderboards", { p_limit: LIMIT })
      .then(({ data, error }) => {
        if (error) {
          set_boards("error");
          return;
        }

        const grouped = empty_boards();

        for (const row of (data as Row[] | null) ?? []) {
          grouped[row.mode]?.push(row);
        }

        set_boards(grouped);
      });
  }, []);


  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-16 text-blood">
      <h1 className="font-display font-light text-5xl sm:text-6xl">{t.leaderboard_title}</h1>

      <p className="mt-3 font-light opacity-80">{t.leaderboard_text}</p>


      {boards === "loading" && <p className="mt-10 font-light">{t.leaderboard_loading}</p>}

      {boards === "error" && <p className="mt-10 font-light">{t.leaderboard_error}</p>}


      {typeof boards === "object" && (
        <div className="mt-12 grid gap-12 lg:grid-cols-3 lg:gap-8">
          {MODES.map((mode) => (
            <ModeBoard
              key={mode}
              t={t}
              mode={mode}
              rows={boards[mode]}
              my_id={user?.id}
            />
          ))}
        </div>
      )}
    </main>
  );
}


function ModeBoard({ t, mode, rows, my_id }: {
  t: Dictionary;
  mode: Mode;
  rows: Row[];
  my_id: string | undefined;
}) {
  const [champion, ...rest] = rows;

  return (
    <section className="flex flex-col">
      <h2 className="flex items-baseline gap-3 border-b border-blood pb-3">
        <span className="font-display font-light text-2xl opacity-60">{NUMBERS[mode]}</span>
        <span className="font-display font-light text-4xl">{mode_name(t, mode)}</span>
      </h2>


      {!champion && (
        <div className="mt-6 flex flex-col items-start gap-3">
          <p className="font-light">{t.leaderboard_empty}</p>

          <Link
            href={`/play/${mode}`}
            className="underline underline-offset-4 decoration-1 hover:decoration-2"
          >
            {t.leaderboard_play}
          </Link>
        </div>
      )}


      {champion && (
        <div className="mt-6 bg-blood px-5 py-6 text-bone">
          <p className="text-xs uppercase tracking-[0.3em] opacity-80">{t.leaderboard_champion}</p>

          <p className="mt-2 break-all font-display font-light text-4xl">
            {champion.username}
            {champion.user_id === my_id && <span className="ml-2 text-xl opacity-80">({t.leaderboard_you})</span>}
          </p>

          <p className="mt-3 font-light">
            {champion.score} {t.leaderboard_points} · {champion.games} {t.leaderboard_games}
          </p>
        </div>
      )}


      {rest.length > 0 && (
        <table className="mt-4 w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-blood text-xs uppercase tracking-[0.2em]">
              <th className="py-2 pr-3 font-light">#</th>
              <th className="py-2 pr-3 font-light">{t.leaderboard_player}</th>
              <th className="py-2 pr-3 text-right font-light">{t.leaderboard_score}</th>
              <th className="py-2 text-right font-light">{t.leaderboard_games}</th>
            </tr>
          </thead>

          <tbody>
            {rest.map((row) => (
              <tr
                key={row.user_id}
                className={`border-b border-blood/30 ${row.user_id === my_id ? "bg-blood text-bone" : ""}`}
              >
                <td className="py-2 pr-3 font-display font-light text-xl">{row.rank}</td>
                <td className="break-all py-2 pr-3 font-light">{row.username}</td>
                <td className="py-2 pr-3 text-right font-light">{row.score}</td>
                <td className="py-2 text-right font-light">{row.games}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

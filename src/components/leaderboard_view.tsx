"use client";

// One leaderboard per game mode, side by side on the same page.
// Ranked by total score in that mode. Rank 1 is shown as the mode's champion.

import { ModeBoard } from "@/components/mode_board";
import { useAuth } from "@/lib/auth/auth_provider";
import { MODES } from "@/lib/game/types";
import { useLanguage } from "@/lib/i18n/language_provider";
import { useModeBoards } from "@/lib/leaderboard/use_mode_boards";


const LIMIT = 10;


export function LeaderboardView() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const boards = useModeBoards(LIMIT);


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

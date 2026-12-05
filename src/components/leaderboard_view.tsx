"use client";

// Two leaderboards side by side: today's daily set and all time.

import { Board } from "@/components/board";
import { useAuth } from "@/lib/auth/auth_provider";
import { useLanguage } from "@/lib/i18n/language_provider";
import { BOARDS, useBoards } from "@/lib/leaderboard/use_boards";


const LIMIT = 10;


export function LeaderboardView() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const boards = useBoards(LIMIT);


  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-16 text-blood">
      <h1 className="font-display font-light text-5xl sm:text-6xl">{t.leaderboard_title}</h1>

      <p className="mt-3 font-light opacity-80">{t.leaderboard_text}</p>


      {boards === "loading" && <p className="mt-10 font-light">{t.leaderboard_loading}</p>}

      {boards === "error" && <p className="mt-10 font-light">{t.leaderboard_error}</p>}


      {typeof boards === "object" && (
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-8">
          {BOARDS.map((kind) => (
            <Board
              key={kind}
              t={t}
              kind={kind}
              rows={boards[kind]}
              my_id={user?.id}
            />
          ))}
        </div>
      )}
    </main>
  );
}

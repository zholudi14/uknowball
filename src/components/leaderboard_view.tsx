"use client";

// Top 20 players by total score.

import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth/auth_provider";
import type { Profile } from "@/lib/auth/types";
import { useLanguage } from "@/lib/i18n/language_provider";
import { create_client, SUPABASE_CONFIGURED } from "@/lib/supabase/client";


const LIMIT = 20;


type Row = Pick<Profile, "id" | "username" | "total_score" | "best_streak">;


export function LeaderboardView() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [rows, set_rows] = useState<Row[] | null>(SUPABASE_CONFIGURED ? null : []);


  useEffect(() => {
    if (!SUPABASE_CONFIGURED) {
      return;
    }

    create_client()
      .from("profiles")
      .select("id, username, total_score, best_streak")
      .gt("games_played", 0)
      .order("total_score", { ascending: false })
      .limit(LIMIT)
      .then(({ data }) => set_rows((data as Row[] | null) ?? []));
  }, []);


  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-16 text-blood">
      <h1 className="font-display font-light text-5xl sm:text-6xl">{t.leaderboard_title}</h1>


      {rows === null && <p className="mt-10 font-light">{t.leaderboard_loading}</p>}

      {rows?.length === 0 && <p className="mt-10 font-light">{t.leaderboard_empty}</p>}


      {rows && rows.length > 0 && (
        <table className="mt-10 w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-blood text-sm uppercase tracking-[0.2em]">
              <th className="py-3 pr-4 font-light">#</th>
              <th className="py-3 pr-4 font-light">{t.leaderboard_player}</th>
              <th className="py-3 pr-4 text-right font-light">{t.leaderboard_score}</th>
              <th className="py-3 text-right font-light">{t.leaderboard_streak}</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row, index) => (
              <tr
                key={row.id}
                className={`border-b border-blood/30 ${row.id === user?.id ? "bg-blood text-bone" : ""}`}
              >
                <td className="py-3 pr-4 font-display font-light text-2xl">{index + 1}</td>
                <td className="py-3 pr-4 font-light">{row.username}</td>
                <td className="py-3 pr-4 text-right font-light">{row.total_score}</td>
                <td className="py-3 text-right font-light">{row.best_streak}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

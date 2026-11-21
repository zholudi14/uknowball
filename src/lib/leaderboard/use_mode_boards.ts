"use client";

// Loads the top players of every game mode (one Supabase call),
// grouped by mode. Used by the leaderboard page and the home page widget.

import { useEffect, useState } from "react";

import type { Mode } from "@/lib/game/types";
import { create_client, SUPABASE_CONFIGURED } from "@/lib/supabase/client";


export type BoardRow = {
  mode: Mode;
  rank: number;
  user_id: string;
  username: string;
  score: number;
  games: number;
};


// "loading" -> waiting for Supabase, "error" -> the request failed.
export type Boards = Record<Mode, BoardRow[]> | "loading" | "error";


function empty_boards(): Record<Mode, BoardRow[]> {
  return { "avant-garde": [], "luxury": [], "everyday": [] };
}


export function useModeBoards(limit: number): Boards {
  const [boards, set_boards] = useState<Boards>(SUPABASE_CONFIGURED ? "loading" : empty_boards());


  useEffect(() => {
    if (!SUPABASE_CONFIGURED) {
      return;
    }

    create_client()
      .rpc("mode_leaderboards", { p_limit: limit })
      .then(({ data, error }) => {
        if (error) {
          set_boards("error");
          return;
        }

        const grouped = empty_boards();

        for (const row of (data as BoardRow[] | null) ?? []) {
          grouped[row.mode]?.push(row);
        }

        set_boards(grouped);
      });
  }, [limit]);


  return boards;
}

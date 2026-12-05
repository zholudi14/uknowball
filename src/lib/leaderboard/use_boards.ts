"use client";

// Loads both leaderboards in one Supabase call (leaderboards()):
//   "today" -> today's daily set, best score first, then who finished first;
//   "all"   -> everyone by total score.
// Used by the leaderboard page and the home page widget.

import { useEffect, useState } from "react";

import { create_client, SUPABASE_CONFIGURED } from "@/lib/supabase/client";


export const BOARDS = ["today", "all"] as const;

export type BoardKind = (typeof BOARDS)[number];


export type BoardRow = {
  board: BoardKind;
  rank: number;
  user_id: string;
  username: string;
  score: number;
  games: number;
};


// "loading" -> waiting for Supabase, "error" -> the request failed.
export type Boards = Record<BoardKind, BoardRow[]> | "loading" | "error";


function empty_boards(): Record<BoardKind, BoardRow[]> {
  return { today: [], all: [] };
}


export function useBoards(limit: number): Boards {
  const [boards, set_boards] = useState<Boards>(SUPABASE_CONFIGURED ? "loading" : empty_boards());


  useEffect(() => {
    if (!SUPABASE_CONFIGURED) {
      return;
    }

    create_client()
      .rpc("leaderboards", { p_limit: limit })
      .then(({ data, error }) => {
        if (error) {
          set_boards("error");
          return;
        }

        const grouped = empty_boards();

        for (const row of (data as BoardRow[] | null) ?? []) {
          grouped[row.board]?.push(row);
        }

        set_boards(grouped);
      });
  }, [limit]);


  return boards;
}

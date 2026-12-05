"use client";

// Loads today's set (/api/daily) and the rounds answered so far:
// from the server when logged in, from this browser for guests.
// Used by the game page and the home page card.

import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/lib/auth/auth_provider";

import { load_local, save_local } from "./local";
import type { DailyView, Reveal } from "./types";


export type DailyState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; view: DailyView; reveals: Reveal[]; signed_in: boolean };


export function useDaily() {
  const { loading: auth_loading, user } = useAuth();
  const [state, set_state] = useState<DailyState>({ status: "loading" });

  const user_id = user?.id;


  // Again after logging in or out: the saved answers belong to the account.
  useEffect(() => {
    if (auth_loading) {
      return;
    }

    let cancelled = false;

    fetch("/api/daily", { cache: "no-store", signal: AbortSignal.timeout(10_000) })
      .then((response) => (response.ok ? (response.json() as Promise<DailyView>) : Promise.reject()))
      .then((view) => {
        if (cancelled) {
          return;
        }

        const signed_in = view.reveals !== null;

        set_state({
          status: "ready",
          view,
          reveals: view.reveals ?? load_local(view.day),
          signed_in,
        });
      })
      .catch(() => {
        if (!cancelled) {
          set_state({ status: "error" });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [auth_loading, user_id]);


  // A new answer: shown at once, and kept in the browser for guests.
  const add_reveal = useCallback((reveal: Reveal) => {
    set_state((current) => {
      if (current.status !== "ready") {
        return current;
      }

      const reveals = [...current.reveals, reveal];

      if (!current.signed_in) {
        save_local(current.view.day, reveals);
      }

      return { ...current, reveals };
    });
  }, []);


  return { state, add_reveal };
}

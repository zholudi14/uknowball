// Shapes of the daily game, shared by the server and the browser.

import type { Mode } from "@/lib/game/types";


// Photos per daily set, in playing order: the easiest first.
// (Modes are our own terms for the kind of piece; the site never shows them.)
export const DAILY_MODES: Mode[] = ["everyday", "luxury", "luxury", "avant-garde", "avant-garde"];


// One round as stored in public.dailies (server only: it holds the answer).
export type StoredRound = {
  item_id: string;
  group: string;
  mode: Mode;
  image: string;
  options: string[];
  answer: string;
  piece: string;
  credit: string | null;
  submission_id: string | null;
};


// One round as the browser gets it before answering.
export type PublicRound = {
  image: string;
  options: string[];
};


// What the browser learns once a round is answered.
export type Reveal = {
  choice: string;
  correct: boolean;
  answer: string;
  piece: string;
  credit: string | null;
  submission_id: string | null;
};


// GET /api/daily
export type DailyView = {
  day: string;            // "2026-12-06", Helsinki date
  number: number;         // "uknowball #12"
  resets_at: string;      // ISO time of the next set
  rounds: PublicRound[];

  // Logged in: the rounds answered so far (saved on the server).
  // Guests keep theirs in the browser, so this is null for them.
  reveals: Reveal[] | null;
};


// POST /api/daily/answer
export type AnswerRequest = {
  day: string;
  round: number;
  choice: string;
};


export type AnswerResponse = Reveal & {
  // Logged in and the last round: the updated profile (score, streak).
  profile?: unknown;
};

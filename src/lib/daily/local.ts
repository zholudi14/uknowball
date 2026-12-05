// A guest's progress in today's set, kept in their browser (localStorage).
// Logged-in players' answers are saved on the server instead.

import type { Reveal } from "./types";


const PREFIX = "uknowball_daily_";


export function load_local(day: string): Reveal[] {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFIX + day) ?? "[]");

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}


// Also forgets earlier days, so only one set is ever stored.
export function save_local(day: string, reveals: Reveal[]) {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX) && key !== PREFIX + day) {
        localStorage.removeItem(key);
      }
    }

    localStorage.setItem(PREFIX + day, JSON.stringify(reveals));
  } catch {
    // Storage blocked (private mode etc.): progress is lost on reload.
  }
}

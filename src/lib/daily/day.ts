// The game day: a new daily set starts at midnight Helsinki time, for everyone.
// Safe to use in the browser too (only dates, no answers).


export const TIME_ZONE = "Europe/Helsinki";


// "2026-12-06": the Helsinki date at that moment.
export function helsinki_day(at: Date = new Date()): string {
  // en-CA writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}


// The day before, e.g. "2026-12-05" for "2026-12-06".
export function previous_day(day: string): string {
  const [year, month, date] = day.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, date - 1)).toISOString().slice(0, 10);
}


// Minutes Helsinki is ahead of UTC at that moment (120 in winter, 180 in summer).
function helsinki_offset(at: Date): number {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, timeZoneName: "longOffset" })
    .formatToParts(at)
    .find((part) => part.type === "timeZoneName")?.value ?? "GMT+02:00";

  const match = name.match(/GMT([+-])(\d{2}):(\d{2})/);

  if (!match) {
    return 120;
  }

  const minutes = Number(match[2]) * 60 + Number(match[3]);

  return match[1] === "-" ? -minutes : minutes;
}


// When the next daily set starts: the coming midnight in Helsinki.
// Clocks change at 3-4 am there, so midnight always exists exactly once.
export function next_reset(at: Date = new Date()): Date {
  const [year, month, date] = helsinki_day(at).split("-").map(Number);

  // Midnight of the next day as if Helsinki were UTC, then shifted by the offset.
  const midnight_utc = Date.UTC(year, month - 1, date + 1);
  const guess = new Date(midnight_utc - helsinki_offset(new Date(midnight_utc)) * 60_000);

  return new Date(midnight_utc - helsinki_offset(guess) * 60_000);
}

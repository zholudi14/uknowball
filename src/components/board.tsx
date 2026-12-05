// One leaderboard: heading, the leader (rank 1), then a table of the other ranks.
//
// "today" -> today's daily set: score out of 5, no games column.
// "all"   -> all time: total points and finished games.
//
// "full"    -> leaderboard page: leader on a solid blood block.
// "compact" -> home page widget: transparent, blood text and blood borders only.

import Link from "next/link";

import type { Dictionary } from "@/lib/i18n/dictionary";
import type { BoardKind, BoardRow } from "@/lib/leaderboard/use_boards";


export function board_name(t: Dictionary, kind: BoardKind): string {
  return kind === "today" ? t.board_today : t.board_all;
}


export function Board({ t, kind, rows, my_id, variant = "full" }: {
  t: Dictionary;
  kind: BoardKind;
  rows: BoardRow[];
  my_id: string | undefined;
  variant?: "full" | "compact";
}) {
  const [leader, ...rest] = rows;
  const compact = variant === "compact";
  const today = kind === "today";

  // The widget sits under the home page's own "Leaderboard" heading.
  const Heading = compact ? "h3" : "h2";


  return (
    <section className="flex flex-col">
      <Heading className="border-b border-blood pb-3">
        <span className={`font-display font-light ${compact ? "text-3xl" : "text-4xl"}`}>{board_name(t, kind)}</span>
      </Heading>


      {!leader && (
        <div className="mt-6 flex flex-col items-start gap-3">
          <p className="font-light">{today ? t.board_today_empty : t.leaderboard_empty}</p>

          <Link
            href="/play"
            className="underline underline-offset-4 decoration-1 hover:decoration-2"
          >
            {t.daily_play}
          </Link>
        </div>
      )}


      {leader && (
        <div
          className={
            compact
              ? "mt-5 border border-blood px-5 py-4 text-blood"
              : "mt-6 bg-blood px-5 py-6 text-bone"
          }
        >
          <p className="text-xs uppercase tracking-[0.3em] opacity-80">
            {today ? t.board_today_best : t.leaderboard_champion}
          </p>

          <p className={`mt-2 break-all font-display font-light ${compact ? "text-3xl" : "text-4xl"}`}>
            {leader.username}
            {leader.user_id === my_id && <span className="ml-2 text-xl opacity-80">({t.leaderboard_you})</span>}
          </p>

          <p className={`font-light ${compact ? "mt-1" : "mt-3"}`}>
            {today
              ? `${leader.score} / 5`
              : `${leader.score} ${t.leaderboard_points} · ${leader.games} ${t.leaderboard_games}`}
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
              {!today && <th className="py-2 text-right font-light">{t.leaderboard_games}</th>}
            </tr>
          </thead>

          <tbody>
            {rest.map((row) => {
              const mine = row.user_id === my_id;

              // Compact keeps blood text everywhere, so "you" is marked with a light blood tint.
              const highlight = compact ? "bg-blood/10" : "bg-blood text-bone";

              return (
                <tr key={row.user_id} className={`border-b border-blood/30 ${mine ? highlight : ""}`}>
                  <td className="py-2 pr-3 font-display font-light text-xl">{row.rank}</td>

                  <td className="break-all py-2 pr-3 font-light">
                    {row.username}
                    {mine && compact && <span className="ml-1 opacity-70">({t.leaderboard_you})</span>}
                  </td>

                  <td className="py-2 pr-3 text-right font-light">{today ? `${row.score} / 5` : row.score}</td>
                  {!today && <td className="py-2 text-right font-light">{row.games}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

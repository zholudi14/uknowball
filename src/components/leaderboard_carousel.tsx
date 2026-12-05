"use client";

// Home page widget (second screen, under the daily card): a frame that shows
// one leaderboard at a time (today / all time) and slides to the other every 5 seconds.
//
// - Frame looks like the header: see-through silver with blur, blood border.
// - Pauses while the mouse is over it or a link/button inside has focus.
// - The Today / All time buttons jump to a board (and restart the 5 seconds).
// - With "reduce motion" on, slides switch without the sliding animation.

import Link from "next/link";
import { useEffect, useState } from "react";

import { Board, board_name } from "@/components/board";
import { useAuth } from "@/lib/auth/auth_provider";
import { useLanguage } from "@/lib/i18n/language_provider";
import { BOARDS, useBoards } from "@/lib/leaderboard/use_boards";


const LIMIT = 5;
const INTERVAL_MS = 5000;


export function LeaderboardCarousel({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const boards = useBoards(LIMIT);

  const [index, set_index] = useState(0);
  const [hovered, set_hovered] = useState(false);
  const [focused, set_focused] = useState(false);

  const ready = typeof boards === "object";
  const paused = hovered || focused;


  // One timeout per slide: picking a board by hand restarts the count.
  useEffect(() => {
    if (!ready || paused) {
      return;
    }

    const timer = setTimeout(() => set_index((i) => (i + 1) % BOARDS.length), INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [ready, paused, index]);


  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={t.leaderboard_carousel}
      onMouseEnter={() => set_hovered(true)}
      onMouseLeave={() => set_hovered(false)}
      onFocus={() => set_focused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          set_focused(false);
        }
      }}
      className={`
        w-full max-w-md text-blood
        bg-silver/40 backdrop-blur-md border border-blood
        ${className}
      `}
    >
      {/* Title and board buttons */}
      <div className="flex items-center justify-between gap-4 border-b border-blood px-6 py-3">
        <h2 className="text-sm uppercase tracking-[0.3em] font-light">
          {t.leaderboard_title}
        </h2>

        <div className="flex gap-1">
          {BOARDS.map((kind, i) => (
            <button
              key={kind}
              type="button"
              onClick={() => set_index(i)}
              aria-current={i === index}
              className={`
                cursor-pointer border px-2 py-1 text-xs uppercase tracking-[0.15em] font-light
                transition-colors duration-150
                ${i === index ? "border-blood bg-blood text-bone" : "border-transparent hover:border-blood"}
              `}
            >
              {board_name(t, kind)}
            </button>
          ))}
        </div>
      </div>


      {/* Time left on this slide. Hidden while paused or with reduced motion. */}
      <div aria-hidden="true" className="h-px">
        {ready && !paused && (
          <div
            key={index}
            className="h-px origin-left bg-blood motion-reduce:hidden"
            style={{ animation: `carousel-progress ${INTERVAL_MS}ms linear forwards` }}
          />
        )}
      </div>


      <div className="px-6 pt-5 pb-6">
        {boards === "loading" && <p className="font-light">{t.leaderboard_loading}</p>}

        {boards === "error" && <p className="font-light">{t.leaderboard_error}</p>}


        {/* All slides share one grid cell, so the frame keeps the height of the tallest. */}
        {ready && (
          <div className="grid overflow-hidden" aria-live={paused ? "polite" : "off"}>
            {BOARDS.map((kind, i) => (
              <div
                key={kind}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${BOARDS.length}`}
                aria-hidden={i !== index}
                inert={i !== index}
                className="
                  [grid-area:1/1]
                  transition-[translate,opacity] duration-500 ease-out
                  motion-reduce:transition-none
                "
                style={{
                  translate: `${(i - index) * 100}% 0`,
                  opacity: i === index ? 1 : 0,
                }}
              >
                <Board
                  t={t}
                  kind={kind}
                  rows={boards[kind]}
                  my_id={user?.id}
                  variant="compact"
                />
              </div>
            ))}
          </div>
        )}


        <Link
          href="/leaderboard"
          className="mt-5 inline-block text-sm font-light underline underline-offset-4 decoration-1 hover:decoration-2"
        >
          {t.leaderboard_full}
        </Link>
      </div>
    </div>
  );
}

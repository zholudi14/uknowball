// Game page, e.g. /play/avant-garde.
// Opened from the mode cards on the home page without reloading the site.

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { GameSession } from "@/components/game_session";
import { is_mode, type Mode } from "@/lib/game/types";


// Modes that already have a game. The others show "coming soon" on the home page.
const PLAYABLE_MODES: Mode[] = ["avant-garde"];


export function generateStaticParams() {
  return PLAYABLE_MODES.map((mode) => ({ mode }));
}


export default function PlayPage({ params }: PageProps<"/play/[mode]">) {
  // Reading the URL happens inside Suspense, so navigation shows the
  // page frame instantly instead of waiting.
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <Game params={params} />
    </Suspense>
  );
}


async function Game({ params }: Pick<PageProps<"/play/[mode]">, "params">) {
  const { mode } = await params;

  if (!is_mode(mode) || !PLAYABLE_MODES.includes(mode)) {
    notFound();
  }

  return <GameSession mode={mode} />;
}

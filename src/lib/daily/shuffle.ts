// Random order of a list (safe for the browser: no game data here).


export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];

  // Fisher-Yates: every order is equally likely.
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

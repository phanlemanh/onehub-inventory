// The filter of pending units in the page address (row NQ-C, AC-5): `?match=waiting|matched`. `?state=` is taken by the
// forced states of development builds.
export const MATCH_STATES = ["waiting", "matched"] as const;
export type MatchState = (typeof MATCH_STATES)[number];

/** The state an address names; null when it names none, or a word it does not know. */
export const matchStateFrom = (word: string | undefined): MatchState | null =>
  MATCH_STATES.find((state) => state === word) ?? null;

/** Puts the state in the address of the open page, or takes it out for null; never a new step of the history. */
export function writeMatchAddress(state: MatchState | null): void {
  const url = new URL(window.location.href);
  if (state) url.searchParams.set("match", state);
  else url.searchParams.delete("match");
  if (url.href === window.location.href) return;
  window.history.replaceState(null, "", url);
}

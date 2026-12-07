// Near codes for adding a unit (roadmap row 12, AC-11): when a typed code finds no unit, the codes one keystroke away
// — one character added, removed or replaced, or two neighbours swapped — after both are folded (upper case, without
// spaces, dots, dashes, underscores or slashes). A warning only: the person may still add the unit by hand. Pure, so
// the server and the tests read the same rule; it lives next to the code lookup (resolve.ts), one rule in one place.

/** At most this many near codes are offered. */
export const NEAR_LIMIT = 5;

/** A code as compared: upper case, without the separators people type differently. */
export function foldCode(code: string): string {
  return code.toUpperCase().replace(/[\s._/-]/g, "");
}

/** True when `a` and `b` differ by exactly one keystroke: insert, delete, replace, or swap of two neighbours. */
export function oneKeystrokeApart(a: string, b: string): boolean {
  if (a === b) return false;
  if (a.length === b.length) {
    const diff: number[] = [];
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        diff.push(i);
        if (diff.length > 2) return false;
      }
    }
    if (diff.length === 1) return true;
    const [i, j] = diff as [number, number];
    return diff.length === 2 && j === i + 1 && a[i] === b[j] && a[j] === b[i];
  }
  if (Math.abs(a.length - b.length) !== 1) return false;
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  let i = 0;
  while (i < short.length && long[i] === short[i]) i++;
  return long.slice(i + 1) === short.slice(i);
}

/** The candidates whose code is one keystroke from the typed one, in the candidates' order, at most NEAR_LIMIT. */
export function nearCodes<T extends { code: string }>(
  typed: string,
  candidates: readonly T[],
): T[] {
  const want = foldCode(typed.trim());
  if (!want) return [];
  return candidates.filter((c) => oneKeystrokeApart(foldCode(c.code), want)).slice(0, NEAR_LIMIT);
}

// A sweep of a whole class read in parts, each worked out once: a case per part stays short on a slow machine, and one
// more case asks the question of the whole class, from the parts already there. No spelling is left out by the split.
export interface Parts<T> {
  part(k: number): T;
  all(): T[];
  /** For it.each: «part %i of %i», then the index to pass to part(). */
  each: [number, number, number][];
}

export function inParts<T extends object>(count: number, make: (k: number) => T): Parts<T> {
  const made = new Map<number, T>();
  const part = (k: number): T => {
    const known = made.get(k) ?? make(k);
    made.set(k, known);
    return known;
  };
  const indexes = Array.from({ length: count }, (_, k) => k);
  return { part, all: () => indexes.map(part), each: indexes.map((k) => [k + 1, count, k]) };
}

/** The items of one part of `count`, in their order. */
export const slicePart = <T>(items: readonly T[], k: number, count: number): T[] =>
  items.slice(Math.floor((k * items.length) / count), Math.floor(((k + 1) * items.length) / count));

/** The rule with its answers kept: the same header is asked for in more than one case. */
export function remembered(rule: (header: string) => boolean): (header: string) => boolean {
  const known = new Map<string, boolean>();
  return (header) => {
    const answer = known.get(header) ?? rule(header);
    known.set(header, answer);
    return answer;
  };
}

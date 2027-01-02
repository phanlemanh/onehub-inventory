"use client";

// What a group of photos is called on the screen for as long as it stands there (row ZL-7). Older messages can put photos in
// front of a group: its first message is another one then, and under a new name the group would be drawn anew and lose the add
// that is going on in it.
import { useState } from "react";

import type { Drawn } from "../../photo-groups";

/**
 * A group keeps the name it had, which is the id of a photo in it, so no two can have the same one. A group that falls into two
 * leaves its name with that photo; of two that become one, the earlier name stays.
 */
export function namesOf(drawn: readonly Drawn[], before: ReadonlySet<string>): string[] {
  return drawn.map((one) => {
    if (one.kind !== "photos") return one.id;
    const had = one.lines.toSorted((a, b) => a.seq - b.seq).find(({ id }) => before.has(id));
    return had?.id ?? one.id;
  });
}

/** The names of `drawn`, in its order. */
export function useKeptNames(drawn: readonly Drawn[]): string[] {
  const [before, setBefore] = useState<ReadonlySet<string>>(new Set());
  const names = namesOf(drawn, before);
  if (names.length !== before.size || names.some((name) => !before.has(name)))
    setBefore(new Set(names));
  return names;
}

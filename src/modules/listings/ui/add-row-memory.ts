"use client";

// What the inventory's add row keeps beyond a mount of it (add-row.tsx): what it last said, the unit on its way and the
// units the rows do not hold yet.
import { createContext } from "react";

import type { UnitKeeper } from "../unit-search-types";

import type { WaitingAdd } from "./add-row-state";

/** What the row says after an Enter: the unit already listed, the add that failed, or the unit just added. */
export type RowMessage =
  | { kind: "listed"; listingId?: string; keeper?: UnitKeeper | null }
  | { kind: "failed"; offline: boolean }
  | { kind: "added"; code: string }
  | null;

/**
 * What the row keeps when the region draws it in another place: the first unit of an empty grid moves it from the line
 * under the empty words to the table's last row, a new mount of it (AC-3).
 */
export interface AddRowKept {
  /** What the row last said. */
  message: RowMessage;
  /** Units added that the rows do not hold yet. */
  waiting: readonly WaitingAdd[];
  /** The input had the focus when a unit was added: a new mount of the row takes it back. */
  refocus: boolean;
  /** A unit is on its way: a second Enter sends nothing, from a new mount of the row either. */
  sending: boolean;
}

/** Where that is kept: the caller holds one for its grid, so it outlives a mount of the row. */
export interface AddRowMemory {
  read: () => AddRowKept;
  write: (next: AddRowKept) => void;
  /** Tells the row on show of a write: what was sent from a mount before it is answered there. */
  subscribe: (hears: () => void) => () => void;
}

export function newAddRowMemory(): AddRowMemory {
  let kept: AddRowKept = { message: null, waiting: [], refocus: false, sending: false };
  const heard = new Set<() => void>();
  return {
    read: () => kept,
    write: (next) => {
      kept = next;
      heard.forEach((hears) => hears());
    },
    subscribe: (hears) => {
      heard.add(hears);
      return () => heard.delete(hears);
    },
  };
}

/** The one the inventory page holds beyond its grids, beside the code typed in the row (`GridVisits`). */
export const AddRowMemoryContext = createContext<AddRowMemory | null>(null);

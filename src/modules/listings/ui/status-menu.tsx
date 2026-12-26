"use client";

// Row BH-4 (bang-hang-mot-dong-cong-cu), AC-1..AC-4, AC-9: the six statuses in one button at the head of the toolbar
// line, where the strip of status chips stood (row IA-3). Row NQ-C moved the button itself to the shared
// src/components/candidate/state-menu.tsx; this file gives it the inventory's column, statuses and words.
import type { TypedColumn } from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { STATUS_ORDER, type ColumnFilters } from "@/components/candidate/grid-view";
import {
  StateMenu,
  countByState,
  focusStateMenu,
  stateMenuWords,
} from "@/components/candidate/state-menu";
import type { ListingStandardStatus } from "@/generated/ontology";
import { statusLabel } from "@/lib/format";
import { label } from "@/modules/company-config";

import { STATUS_FIELD, type LitStatus } from "./status-strip";

const statuses = () => STATUS_ORDER.map((value) => ({ value, label: statusLabel(value) }));

/** The button's words and its accessible name: the concept alone, «<concept>: <status>», or «<concept>: <several>». */
export function statusMenuWords(lit: LitStatus): { words: string; name: string } {
  return stateMenuWords(label("StandardStatus"), statuses(), lit);
}

/** How many of `rows` each status holds under every filter but the status one (AC-2). */
export function countByStatus(
  rows: readonly GridRow[],
  columns: readonly TypedColumn[],
  filters: ColumnFilters,
): Map<ListingStandardStatus | null, number> {
  return countByState(rows, columns, filters, STATUS_FIELD, STATUS_ORDER);
}

/** «Mọi trạng thái»: the list's first entry, the whole of the place under the other filters. */
export function everyStatusWords(): string {
  return GRID_COPY.sheet.everyOf(label("StandardStatus"));
}

/** Puts the keyboard on the visible status button (AC-9), once the grid a pick reopened stands in the page. */
export const focusStatusMenu = focusStateMenu;

/** The status button and its list: «Mọi trạng thái», then the statuses in the label file's order, each with its count. */
export function StatusMenu({
  lit,
  counts,
  onPick,
}: {
  lit: LitStatus;
  counts: ReadonlyMap<ListingStandardStatus | null, number>;
  onPick: (status: ListingStandardStatus | null) => void;
}) {
  return (
    <StateMenu
      concept={label("StandardStatus")}
      states={statuses()}
      lit={lit}
      counts={counts}
      onPick={onPick}
    />
  );
}

"use client";

// Row BH-4 (bang-hang-mot-dong-cong-cu), AC-1..AC-4, AC-9: the six statuses in one button at the head of the toolbar
// line, where the strip of status chips stood (row IA-3). The button says the status that is on; its list says how many
// units each status holds here under the other filters. It is the grid's status filter seen another way: the lit entry
// is read from the grid's own filters, and a pick changes only that filter.
import { ChevronDownIcon } from "lucide-react";

import { GRID_COPY } from "@/components/candidate/grid-copy";
import type { GridRow } from "@/components/candidate/data-region";
import type { TypedColumn } from "@/components/candidate/column-kind";
import { STATUS_ORDER, filterRows, type ColumnFilters } from "@/components/candidate/grid-view";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ListingStandardStatus } from "@/generated/ontology";
import { statusLabel } from "@/lib/format";
import { label } from "@/modules/company-config";

import { filtersWithStatus, type LitStatus } from "./status-strip";

/** The list's value for «Mọi trạng thái» (no status filter). */
const ALL = "all";

/** The button's slot, also how the keyboard finds it again once a pick reopened the grid. */
const SLOT = "status-menu";

/** The button's words and its accessible name: the concept alone, «<concept>: <status>», or «<concept>: <several>». */
export function statusMenuWords(lit: LitStatus): { words: string; name: string } {
  const concept = label("StandardStatus");
  const words =
    lit === null
      ? concept
      : lit === "several"
        ? GRID_COPY.sheet.severalOf(concept)
        : statusLabel(lit);
  return { words, name: lit === null ? concept : `${concept}: ${words}` };
}

/**
 * How many of `rows` each status holds under every filter but the status one (AC-2); null, «Mọi trạng thái», counts
 * them all. The same filtering as the grid's own, so a picked entry's count is the footer's count after the pick.
 */
export function countByStatus(
  rows: readonly GridRow[],
  columns: readonly TypedColumn[],
  filters: ColumnFilters,
): Map<ListingStandardStatus | null, number> {
  const here = filterRows(rows, columns, filtersWithStatus(filters, null));
  return new Map<ListingStandardStatus | null, number>([
    [null, here.length],
    ...STATUS_ORDER.map(
      (status) =>
        [status, here.filter((r) => r["Listing.standardStatus"] === status).length] as const,
    ),
  ]);
}

/** «Mọi trạng thái»: the list's first entry, the whole of the place under the other filters. */
export function everyStatusWords(): string {
  return GRID_COPY.sheet.everyOf(label("StandardStatus"));
}

/**
 * Puts the keyboard back on the button after a pick reopened the grid it stands in (AC-9): the visible status button,
 * once the region has drawn again.
 */
export function focusStatusMenu(): void {
  const attempt = (left: number) =>
    requestAnimationFrame(() => {
      const button = [...document.querySelectorAll<HTMLElement>(`[data-slot="${SLOT}"]`)].find(
        (el) => typeof el.checkVisibility !== "function" || el.checkVisibility(),
      );
      if (button) button.focus();
      else if (left > 0) attempt(left - 1);
    });
  attempt(10);
}

/**
 * The status button and its list: «Mọi trạng thái», then the statuses in the label file's order, each with its count
 * (AC-2). The lit entry carries the check; with several statuses ticked in the column filter, none does (AC-3). On a
 * phone the button stands in a 44 px touch target (AC-9).
 */
export function StatusMenu({
  lit,
  counts,
  onPick,
}: {
  lit: LitStatus;
  counts: ReadonlyMap<ListingStandardStatus | null, number>;
  onPick: (status: ListingStandardStatus | null) => void;
}) {
  const { words, name } = statusMenuWords(lit);
  return (
    <DropdownMenu>
      <TouchTarget spill>
        <DropdownMenuTrigger
          render={
            <Button
              variant={lit !== null ? "secondary" : "outline"}
              size="sm"
              // Beside the record the toolbar holds one line: the words are cut short, never the line broken (AC-1). The box around it holds the width.
              className="w-full"
              data-slot={SLOT}
              data-lit={lit ?? ALL}
              aria-label={name}
            />
          }
        >
          <span className="min-w-0 truncate">{words}</span>
          <ChevronDownIcon aria-hidden="true" />
        </DropdownMenuTrigger>
      </TouchTarget>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuRadioGroup
          value={lit === null ? ALL : lit === "several" ? "" : lit}
          onValueChange={(value) => onPick(value === ALL ? null : (value as ListingStandardStatus))}
        >
          {[null, ...STATUS_ORDER].map((status) => (
            <DropdownMenuRadioItem
              key={status ?? ALL}
              value={status ?? ALL}
              data-status={status ?? ALL}
              closeOnClick
            >
              <span className="flex-1">{status ? statusLabel(status) : everyStatusWords()}</span>
              <span className="text-muted-foreground tabular-nums">{counts.get(status) ?? 0}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

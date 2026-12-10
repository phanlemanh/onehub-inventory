"use client";

// Row IA-3 (cot-thu-hai-chi-noi-chon), AC-2..AC-4: the status chips stand above the inventory's grid, where the second
// column's status shortcuts were. A chip is the grid's status filter seen another way: the lit chip is read from the
// grid's own filters, and a press changes only that filter, in place — the place, the other filters, the sort and an
// open saved view stay.
import type { FieldKey } from "@/components/candidate/column-kind";
import { STATUS_ORDER, filterIsEmpty, type ColumnFilters } from "@/components/candidate/grid-view";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { Button } from "@/components/ui/button";
import type { ListingStandardStatus } from "@/generated/ontology";
import { statusLabel } from "@/lib/format";
import { label } from "@/modules/company-config";

/** The status column the chips filter (row 2a). */
const STATUS_FIELD: FieldKey = "Listing.standardStatus";

/** Which chip is lit: a status, null for «Tất cả hàng» (no status filter), "several" for none. */
export type LitStatus = ListingStandardStatus | null | "several";

/** The lit chip for the grid's filters: no status filter, exactly one status, or several (no chip lit). */
export function litStatus(filters: ColumnFilters): LitStatus {
  const filter = filters[STATUS_FIELD];
  if (filterIsEmpty(filter)) return null;
  const values = typeof filter === "string" ? [filter] : (filter ?? []);
  if (values.length !== 1) return "several";
  const only = values[0] as ListingStandardStatus;
  return STATUS_ORDER.includes(only) ? only : "several";
}

/** The filters with the status filter set to one status, or dropped for null; every other filter kept as it is. */
export function filtersWithStatus(
  filters: ColumnFilters,
  status: ListingStandardStatus | null,
): ColumnFilters {
  const rest = Object.fromEntries(
    Object.entries(filters).filter(([field]) => field !== STATUS_FIELD),
  ) as ColumnFilters;
  return status === null ? rest : { ...rest, [STATUS_FIELD]: [status] };
}

/**
 * Puts the keyboard back on a chip after its press reopened the region (the chips stand inside it): the visible chip of
 * that status, once the region has drawn again.
 */
export function focusChip(status: ListingStandardStatus | null): void {
  const want = `[data-slot="status-strip"] [data-status="${status ?? "all"}"]`;
  const attempt = (left: number) =>
    requestAnimationFrame(() => {
      const chip = [...document.querySelectorAll<HTMLElement>(want)].find(
        (el) => typeof el.checkVisibility !== "function" || el.checkVisibility(),
      );
      if (chip && chip.getAttribute("aria-pressed") === "true") chip.focus();
      else if (left > 0) attempt(left - 1);
    });
  attempt(10);
}

/** «Tất cả hàng», the same words as the second column's first place. */
function allWords(): string {
  return `${FRAME_COPY.secondColumn.all} ${label("Listing").toLocaleLowerCase("vi")}`;
}

/**
 * One chip per status after «Tất cả hàng», in the label file's order, no counts (2c, 2d). Each chip is a toggle button
 * (`aria-pressed`), reached with Tab and pressed with Enter or Space; on a phone it stands in a 44 px touch target and
 * the row scrolls sideways instead of wrapping (AC-4). The target spills past the chip's 28 px (G-0812-30): the row is a
 * scroll box, which clips what passes its padding, so on a phone it carries 8 px of padding above and below and gives
 * them back with a negative margin — the finger area is whole and the row takes 24 px of the screen: it also rises 4 px
 * into the empty gap under the page head, whose action ends where that gap starts, so the list gains a little room.
 */
export function StatusStrip({
  lit,
  onPick,
}: {
  lit: LitStatus;
  onPick: (status: ListingStandardStatus | null) => void;
}) {
  const chips: { status: ListingStandardStatus | null; words: string }[] = [
    { status: null, words: allWords() },
    ...STATUS_ORDER.map((status) => ({ status, words: statusLabel(status) })),
  ];
  return (
    <div
      role="group"
      aria-label={label("StandardStatus")}
      data-slot="status-strip"
      className="-mx-1 -mt-3 -mb-2 flex items-center gap-1 overflow-x-auto px-1 py-2 md:my-0 md:py-0"
    >
      {chips.map(({ status, words }) => {
        const pressed = lit === status;
        return (
          <TouchTarget key={status ?? "all"} spill>
            <Button
              variant={pressed ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={pressed}
              data-status={status ?? "all"}
              onClick={() => onPick(status)}
            >
              {words}
            </Button>
          </TouchTarget>
        );
      })}
    </div>
  );
}

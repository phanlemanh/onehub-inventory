"use client";

// Row VP11-3 (_acceptance/chuan-hoa-he-design-3, AC-1): the active filters in plain words, under the grid's toolbar and
// on the phone list's chip row. One chip per filter, «<Tên cột>: <lời>» (filter-words.ts), each with its own remove
// button named «Bỏ lọc <cột>»; «Xoá tất cả» last, when the region offers it. Composed from the kit's Badge and Button.
import { ListFilterIcon, XIcon } from "lucide-react";
import { useRef, type ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";

import type { FilterOption } from "./column-filter-cell";
import type { TypedColumn } from "./column-kind";
import { chipText, filterWords, type MoneyDeals } from "./filter-words";
import { GRID_COPY } from "./grid-copy";
import { filterIsEmpty, type ColumnFilter, type ColumnFilters } from "./grid-view";
import { TouchTarget } from "./touch-target";

/** One active filter as the strip shows it. */
export interface StripChip {
  /** The filtered column's field: the chip's key, and where focus goes when it is the last chip removed. */
  field: string;
  /** «<Tên cột>: <lời>». */
  text: string;
  /** The remove button's name, «Bỏ lọc <cột>». */
  removeLabel: string;
  onRemove: () => void;
}

/** A note the strip carries beside the chips, removable but not a filter (AC-8: filters of the address not applied). */
export interface StripNote {
  text: string;
  removeLabel: string;
  onRemove: () => void;
}

const CHIP_FIELD = "data-chip-field";

function Chip({
  text,
  removeLabel,
  onRemove,
  field,
}: {
  text: string;
  removeLabel: string;
  onRemove: () => void;
  field?: string;
}) {
  return (
    // A long chip wraps onto a second line, never cut (design.md §4). A list item by role, not an <li>: on a phone the
    // strip sits inside the phone list, whose cards are its `ul > li` (tools/e2e_templates/recipes.ts, PHONE_ITEMS_JS).
    <div
      role="listitem"
      {...(field === undefined ? {} : { [CHIP_FIELD]: field })}
      className="flex max-w-full"
    >
      <Badge
        variant="secondary"
        size="xl"
        data-slot="filter-chip"
        className="h-auto min-h-6 max-w-full justify-start gap-0.5 py-0 pe-0 text-start whitespace-normal"
      >
        <span className="py-0.5">{text}</span>
        {/* 24 px from 768 px, a 44 px touch box below it (the repository's touch rule). */}
        <TouchTarget phoneOnly>
          <Button variant="ghost" size="icon-xs" aria-label={removeLabel} onClick={onRemove}>
            <XIcon aria-hidden="true" />
          </Button>
        </TouchTarget>
      </Badge>
    </div>
  );
}

/**
 * The «Đang lọc» strip: nothing when there is no chip and no note. Removing a chip gives the focus to the next chip (the
 * one before it when it was last); when no chip is left, `onEmptied` hears the removed chip's field so the region can
 * put the focus on that column's filter box.
 */
export function FilterStrip({
  chips,
  onClearAll,
  note,
  onEmptied,
}: {
  chips: readonly StripChip[];
  /** «Xoá tất cả»; without it the strip shows its chips only (no row matches: the no-match block clears). */
  onClearAll?: () => void;
  note?: StripNote;
  onEmptied?: (field: string) => void;
}): ReactNode {
  const listRef = useRef<HTMLDivElement>(null);
  if (chips.length === 0 && note === undefined) return null;
  const remove = (index: number) => {
    const chip = chips[index]!;
    const next = chips[index + 1] ?? chips[index - 1];
    chip.onRemove();
    // After the region has drawn the strip without the chip.
    requestAnimationFrame(() => {
      if (next === undefined) {
        onEmptied?.(chip.field);
        return;
      }
      listRef.current
        ?.querySelector<HTMLButtonElement>(`[${CHIP_FIELD}="${CSS.escape(next.field)}"] button`)
        ?.focus();
    });
  };
  return (
    <div
      data-slot="filter-strip"
      className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 text-sm"
    >
      <span className="text-muted-foreground">{GRID_COPY.strip.filtering}</span>
      <div role="list" ref={listRef} className="contents">
        {chips.map((chip, index) => (
          <Chip
            key={chip.field}
            field={chip.field}
            text={chip.text}
            removeLabel={chip.removeLabel}
            onRemove={() => remove(index)}
          />
        ))}
        {note ? (
          <Chip text={note.text} removeLabel={note.removeLabel} onRemove={note.onRemove} />
        ) : null}
      </div>
      {onClearAll ? (
        <TouchTarget phoneOnly>
          <Button variant="ghost" size="sm" data-slot="clear-all" onClick={onClearAll}>
            {GRID_COPY.strip.clearAll}
          </Button>
        </TouchTarget>
      ) : null}
    </div>
  );
}

/**
 * The chips of the filters on, in column order: «<Tên cột>: <lời>» from filter-words.ts, removed by clearing that
 * column's filter alone.
 */
export function stripChips(
  columns: readonly TypedColumn[],
  filters: ColumnFilters,
  context: { options: ReadonlyMap<string, readonly FilterOption[]>; deals: MoneyDeals },
  clear: (field: string) => void,
): StripChip[] {
  return columns.flatMap((column) => {
    const filter = filters[column.field];
    if (filter === undefined || filterIsEmpty(filter)) return [];
    const words = filterWords(column, filter, {
      options: context.options.get(column.field) ?? [],
      deals: context.deals,
    });
    return [
      {
        field: column.field,
        text: chipText(column, words),
        removeLabel: GRID_COPY.phone.removeFilter(column.header),
        onRemove: () => clear(column.field),
      },
    ];
  });
}

/**
 * The mark after a filtered column's title (AC-5, Hỏi-1: the kit's filter funnel, in the primary colour), with «đang
 * lọc» for a screen reader. It reads the column's filter itself, so the header renderer stays the same function while
 * a person types (data-region.tsx, `headers`).
 */
export function FilterMark({ column }: { column: { getFilterValue: () => unknown } }): ReactNode {
  if (filterIsEmpty(column.getFilterValue() as ColumnFilter | undefined)) return null;
  return (
    // Named by aria-label, not by hidden text: the header still reads «… đang lọc», while the text of the title block
    // stays the column's name, which is how the shared cell finders read it (tests/e2e/support/mo-sua-o.ts,
    // tests/e2e-db/column-headers.ts).
    <span
      data-slot="filter-mark"
      role="img"
      aria-label={GRID_COPY.strip.filteredMark}
      className="inline-flex shrink-0 items-center text-primary"
    >
      <ListFilterIcon aria-hidden="true" className="size-3" />
    </span>
  );
}

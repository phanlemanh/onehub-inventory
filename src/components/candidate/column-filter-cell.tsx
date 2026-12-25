"use client";

import type { Column } from "@tanstack/react-table";

import type { DataGridFeatures } from "@/components/reui/data-grid/data-grid";
import { DataGridColumnFilter } from "@/components/reui/data-grid/data-grid-column-filter";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import type { TypedColumn } from "./column-kind";
import { GRID_COPY } from "./grid-copy";
import { filterIsInvalid, filterModeOf, type ColumnFilter } from "./grid-view";

/** One value a value column can be filtered to: what is stored and the words the cell shows. */
export interface FilterOption {
  value: string;
  label: string;
}

/**
 * The filter box under one column header, chosen by the column's kind or by the way it declares (filterModeOf): words contain (text), one or more values
 * (status, select, yes/no — ReUI's faceted filter), or a number rule (money in tỷ, area, count). A rule that cannot
 * be read is marked and filters nothing.
 */
export function ColumnFilterCell<TData extends object>({
  spec,
  column,
  options,
}: {
  spec: TypedColumn;
  column: Column<DataGridFeatures, TData, unknown>;
  options: readonly FilterOption[];
}) {
  const value = column.getFilterValue() as ColumnFilter | undefined;
  const mode = filterModeOf(spec);
  if (mode === "values") {
    return (
      // The «Chọn» button stands the same 28 px as the text and number boxes beside it, whatever it holds (row VP11-3,
      // AC-6: every filter box one height).
      <div
        data-slot="column-filter"
        data-filter-mode={mode}
        // A column of people is as wide as its names, which leaves no room for a name beside «Chọn» (row BH-6, AC-8): it
        // keeps the block's own compact form, how many are picked, at every width. The «Đang lọc» strip says which. So does
        // a column that keeps room for a mark (row 3i): it is as narrow as its words.
        className={cn(
          "min-w-0 overflow-hidden pt-1 [&_button]:h-7",
          (spec.valueLabels !== undefined || spec.markRoomCh !== undefined) &&
            "[&_button>[data-slot=badge]]:inline-flex [&_button>[data-slot=separator]]:mx-0 [&_button>div:last-child]:hidden",
        )}
      >
        <DataGridColumnFilter
          column={column}
          title={GRID_COPY.sheet.valuesPlaceholder}
          options={[...options]}
        />
      </div>
    );
  }
  const invalid = filterIsInvalid(spec, value);
  const placeholder =
    mode === "text"
      ? GRID_COPY.sheet.textPlaceholder
      : spec.kind === "money"
        ? GRID_COPY.sheet.moneyPlaceholder
        : spec.kind === "date" || spec.kind === "datetime"
          ? GRID_COPY.sheet.datePlaceholder
          : GRID_COPY.sheet.numberPlaceholder;
  const shown = typeof value === "string" ? value : (value ?? []).join(", ");
  return (
    // 28 px like the values filter's «Chọn» button beside it, so the filter row and the column titles above it stand
    // level (owner, BH session 2026-11-27, «Duyệt cả sáu điểm», L3).
    <div data-slot="column-filter" data-filter-mode={mode} className="pt-1 [&_input]:h-7">
      {/* A rule longer than the box reads in full as TruncatedText's text does (design/states.md, long text): on hover
          (title), on focus (the box scrolls through it) and to a screen reader (the value). The block wraps a span and
          Input owns its typography, so the box takes the block's rule without its «…». */}
      <Input
        type="text"
        inputMode={mode === "number" ? "decimal" : undefined}
        aria-label={GRID_COPY.sheet.filterLabel(spec.header)}
        aria-invalid={invalid || undefined}
        title={invalid ? GRID_COPY.sheet.invalidRule : shown || undefined}
        placeholder={placeholder}
        value={shown}
        onChange={(event) => column.setFilterValue(event.target.value)}
        // Typing in the box must not move the grid's selected cell.
        onKeyDown={(event) => event.stopPropagation()}
      />
    </div>
  );
}

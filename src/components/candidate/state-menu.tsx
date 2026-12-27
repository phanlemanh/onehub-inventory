"use client";

// The quick filter over one column of states (rows BH-4 and NQ-C): one button at the head of a grid's toolbar line. It
// says the state that is on; its list says how many rows each state holds under the other filters. It is the grid's own
// filter on that column seen another way: what is lit is read from the grid's filters, and a pick changes only that one.
import { ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { FieldKey, TypedColumn } from "./column-kind";
import type { GridRow } from "./data-region";
import { GRID_COPY } from "./grid-copy";
import { filterIsEmpty, filterRows, type ColumnFilters } from "./grid-view";
import { TouchTarget } from "./touch-target";

/** The list's value for «every state» (no filter on the column). */
const ALL = "all";

/** The button's slot, also how the keyboard finds it again once a pick reopened the grid. */
const SLOT = "status-menu";

/** What the button lights: one state, null for no filter, "several" for several states ticked in the column's filter. */
export type LitState<S extends string> = S | null | "several";

/** What the button lights for the grid's filters on `field`. */
export function litStateOf<S extends string>(
  filters: ColumnFilters,
  field: FieldKey,
  states: readonly S[],
): LitState<S> {
  const filter = filters[field];
  if (filterIsEmpty(filter)) return null;
  const values = typeof filter === "string" ? [filter] : (filter ?? []);
  if (values.length !== 1) return "several";
  const only = values[0] as S;
  return states.includes(only) ? only : "several";
}

/** The filters with the one on `field` set to one state, or dropped for null; every other filter kept as it is. */
export function filtersWithState(
  filters: ColumnFilters,
  field: FieldKey,
  state: string | null,
): ColumnFilters {
  const rest = Object.fromEntries(
    Object.entries(filters).filter(([key]) => key !== field),
  ) as ColumnFilters;
  return state === null ? rest : { ...rest, [field]: [state] };
}

/**
 * How many of `rows` each state holds under every filter but the one on `field`; null, «every state», counts them all.
 * The same filtering as the grid's own, so a picked entry's count is the footer's count after the pick.
 */
export function countByState<S extends string>(
  rows: readonly GridRow[],
  columns: readonly TypedColumn[],
  filters: ColumnFilters,
  field: FieldKey,
  states: readonly S[],
): Map<S | null, number> {
  const here = filterRows(rows, columns, filtersWithState(filters, field, null));
  return new Map<S | null, number>([
    [null, here.length],
    ...states.map((state) => [state, here.filter((r) => r[field] === state).length] as const),
  ]);
}

/** The button's words and its accessible name: the concept alone, «<concept>: <state>», or «<concept>: <several>». */
export function stateMenuWords<S extends string>(
  concept: string,
  states: readonly { value: S; label: string }[],
  lit: LitState<S>,
): { words: string; name: string } {
  const words =
    lit === null
      ? concept
      : lit === "several"
        ? GRID_COPY.sheet.severalOf(concept)
        : (states.find((s) => s.value === lit)?.label ?? concept);
  return { words, name: lit === null ? concept : `${concept}: ${words}` };
}

/**
 * Puts the keyboard on the visible state button (row BH-4, AC-9). Call it once the grid a pick reopened stands in the
 * page, from an effect of that pick: called before, it would find the button of the grid that is about to go.
 */
export function focusStateMenu(): void {
  [...document.querySelectorAll<HTMLElement>(`[data-slot="${SLOT}"]`)]
    .find((el) => typeof el.checkVisibility !== "function" || el.checkVisibility())
    ?.focus();
}

/**
 * The state button and its list: every state, then the states in the order given, each with its count. The lit entry
 * carries the check; with several states ticked in the column filter, none does. On a phone the button stands in a
 * 44 px touch target.
 */
export function StateMenu<S extends string>({
  concept,
  states,
  lit,
  counts,
  onPick,
}: {
  /** The name of the column of states, as the grid's header reads. */
  concept: string;
  states: readonly { value: S; label: string }[];
  lit: LitState<S>;
  counts: ReadonlyMap<S | null, number>;
  onPick: (state: S | null) => void;
}) {
  const { words, name } = stateMenuWords(concept, states, lit);
  const entries = [{ value: null, label: GRID_COPY.sheet.everyOf(concept) }, ...states];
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
          onValueChange={(value) => onPick(value === ALL ? null : (value as S))}
        >
          {entries.map(({ value, label }) => (
            <DropdownMenuRadioItem
              key={value ?? ALL}
              value={value ?? ALL}
              data-status={value ?? ALL}
              closeOnClick
            >
              <span className="flex-1">{label}</span>
              <span className="text-muted-foreground tabular-nums">{counts.get(value) ?? 0}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

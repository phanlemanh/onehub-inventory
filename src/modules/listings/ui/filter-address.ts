// The inventory's filters in its address (row VP11-3, _acceptance/chuan-hoa-he-design-3, design.md «Đường dẫn»): the
// status column at `status=`, every other column at `filter=<field>:<value>`, once per value. Pure: the grid's hook
// writes the result with replaceState, and the page hands the reader the values it found.
import type { FieldKey, TypedColumn } from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";
import {
  STATUS_ORDER,
  filterIsEmpty,
  filterModeFor,
  type ColumnFilter,
  type ColumnFilters,
} from "@/components/candidate/grid-view";

import { placeFor, withoutPlace, type GeoNode } from "./geo-tree";
import { QUERY_WORD } from "./query-words";

/** The three search words of ⌘K (row 3f): kept on opening (L3), gone from the first write on. */
export const SEARCH_WORDS = [QUERY_WORD.unit, QUERY_WORD.building, QUERY_WORD.subdivision] as const;

/** The column whose filter lives at `status=`, the word the status shortcuts of the second column use (row 2a). */
const STATUS_FIELD: FieldKey = "Listing.standardStatus";

/** The words a write puts afresh: the two filter words and the three search words. */
const REWRITTEN: ReadonlySet<string> = new Set([
  QUERY_WORD.status,
  QUERY_WORD.filter,
  ...SEARCH_WORDS,
]);

type Entry = readonly [string, string];

function valuesOf(filter: ColumnFilter): readonly string[] {
  return typeof filter === "string" ? [filter] : filter;
}

/** The address entries of one column's filter; nothing for a person (L1), an empty filter or a picked place. */
function entriesOf(column: TypedColumn, filter: ColumnFilter | undefined): readonly Entry[] {
  if (filter === undefined || filterIsEmpty(filter) || column.kind === "person") return [];
  if (column.field === STATUS_FIELD) {
    const chosen = valuesOf(filter);
    const ordered = STATUS_ORDER.filter((status) => chosen.includes(status));
    return ordered.length > 0 ? [[QUERY_WORD.status, ordered.join(",")]] : [];
  }
  // Row BH-6 (L1): a column shown by its labels, of any kind, writes only codes it has a label for, never a label.
  const labels = column.valueLabels;
  if (labels !== undefined || filterModeFor(column.kind) === "values")
    return valuesOf(filter)
      .filter((value) => value !== "" && (labels === undefined || Object.hasOwn(labels, value)))
      .map((value): Entry => [QUERY_WORD.filter, `${column.field}:${value}`]);
  // A list on a words or number column comes from picking a place: `place=` carries it (use-geo-place.ts).
  if (typeof filter !== "string") return [];
  return [[QUERY_WORD.filter, `${column.field}:${filter}`]];
}

/**
 * The address with the grid's filters in it: every other word kept in its order, the filter words and the search words
 * written afresh from `filters` on `columns`. While a saved view is open (`view=`) nothing is written (OOS-7): a copy
 * of `current` comes back. Never changes `current`.
 */
export function writeFilterAddress(
  current: URLSearchParams,
  filters: ColumnFilters,
  columns: readonly TypedColumn[],
): URLSearchParams {
  if (current.has(QUERY_WORD.view)) return new URLSearchParams(current);
  const kept = [...current].filter(([word]) => !REWRITTEN.has(word));
  const written = columns.flatMap((column) => entriesOf(column, filters[column.field]));
  return new URLSearchParams([...kept, ...written].map(([word, value]) => [word, value]));
}

/** The filters read from the address's `filter=` values, and how many could not apply here (the strip tells it, L2). */
export interface AddressRead {
  filters: ColumnFilters;
  dropped: number;
}

type ReadStep =
  { kind: "drop" } | { kind: "skip" } | { kind: "apply"; column: TypedColumn; value: string };

function readValue(raw: string, columns: ReadonlyMap<string, TypedColumn>): ReadStep {
  const colon = raw.indexOf(":");
  if (colon === -1) return { kind: "drop" };
  const value = raw.slice(colon + 1);
  if (value.trim() === "") return { kind: "skip" };
  const column = columns.get(raw.slice(0, colon));
  if (column === undefined) return { kind: "drop" };
  if (column.kind === "person") return { kind: "skip" };
  // Row BH-6: a column shown by its labels takes only a code it has a label for; a keeper no longer on the grid is
  // dropped and counted, so the note says a filter did not apply and never shows the code.
  if (column.valueLabels && !Object.hasOwn(column.valueLabels, value)) return { kind: "drop" };
  return { kind: "apply", column, value };
}

function withValue(filters: ColumnFilters, column: TypedColumn, value: string): ColumnFilters {
  const before = filters[column.field];
  if (filterModeFor(column.kind) === "values") {
    const chosen = before === undefined ? [] : valuesOf(before);
    return chosen.includes(value) ? filters : { ...filters, [column.field]: [...chosen, value] };
  }
  // A words or number column has one box: the first value the address gives fills it.
  return before === undefined ? { ...filters, [column.field]: value } : filters;
}

/**
 * The filters an address's `filter=` values ask for, on the columns this viewer's grid really has (design.md, the six
 * classes): a field the grid does not have, a value without a colon, or a code a labelled column has no label for is
 * dropped and counted; an empty value and a
 * person column are skipped; a number rule not read yet goes back into its box as typed. Never throws.
 */
export function readFilterAddress(
  values: readonly string[],
  columns: readonly TypedColumn[],
): AddressRead {
  const byField: ReadonlyMap<string, TypedColumn> = new Map(columns.map((c) => [c.field, c]));
  return values.reduce<AddressRead>(
    (read, raw) => {
      const step = readValue(raw, byField);
      if (step.kind === "drop") return { ...read, dropped: read.dropped + 1 };
      if (step.kind === "skip") return read;
      return { ...read, filters: withValue(read.filters, step.column, step.value) };
    },
    { filters: {}, dropped: 0 },
  );
}

/** One filter as comparable text: a list in its own order, a box's text as typed. */
const filterKey = (filter: ColumnFilter): string =>
  typeof filter === "string" ? `s:${filter}` : `l:${filter.join("\u0000")}`;

/** The filters as comparable entries, by field, empty filters left out. */
function filterEntries(filters: ColumnFilters): string[] {
  return Object.entries(filters)
    .filter((entry): entry is [string, ColumnFilter] => {
      const filter = entry[1];
      return filter !== undefined && !filterIsEmpty(filter);
    })
    .map(([field, filter]) => `${field}=${filterKey(filter)}`)
    .sort();
}

/**
 * Whether two sets of filters differ for the address (AC-7): an empty filter counts as none, the order of the fields
 * does not count. The grid's hook writes the address only once the filters left the ones the page opened with, so an
 * address opened by ⌘K (`unit=`) stays as it is until a filter changes.
 */
export function filtersDiffer(a: ColumnFilters, b: ColumnFilters): boolean {
  return filterEntries(a).join("\n") !== filterEntries(b).join("\n");
}

const GEO_FIELDS: readonly FieldKey[] = ["Listing.subdivisionName", "Listing.buildingName"];

/**
 * The filters a grid opens with from its page's filters and the address's (AC-7): `filter=` wins for its column. A
 * typed project or building box comes back with the place the page read from `place=`; when that place is just what
 * the typed boxes amount to (use-geo-place.ts writes it for typed boxes too, so the column lights it), it is an echo,
 * not a pick, and its whole-name lists are left out, so a reload shows the boxes as typed and nothing more.
 */
export function openingFilters(
  filters: ColumnFilters | undefined,
  read: AddressRead,
  place: {
    tree: readonly GeoNode[] | undefined;
    rows: readonly GridRow[];
    columns: readonly TypedColumn[];
  },
): ColumnFilters {
  const page = filters ?? {};
  const typed: ColumnFilters = Object.fromEntries(
    Object.entries(read.filters).filter(([field]) => GEO_FIELDS.includes(field as FieldKey)),
  );
  if (place.tree === undefined || Object.keys(typed).length === 0)
    return { ...page, ...read.filters };
  const echo = placeFor(place.tree, place.rows, place.columns, typed);
  const placed = placeFor(place.tree, place.rows, place.columns, page);
  const base =
    echo !== null && placed !== null && echo.key === placed.key ? withoutPlace(page) : page;
  return { ...base, ...read.filters };
}

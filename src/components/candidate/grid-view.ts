// Pure view rules of the shared grid, used by hand like a sheet (roadmap row 2a, _acceptance/bang-hang-dung-tay-nhu-sheet):
// one filter per column by its display kind, sort by one column, group rows under one field, number rows on through
// the groups, and the text a copied cell carries. No React, no network: the region runs them on the rows it holds.
import type { DisplayKind } from "@/generated/display";
import type { ListingStandardStatus } from "@/generated/ontology";
import { LABELS } from "@/generated/labels";
import { EMPTY, STATUS_TONE, formatByKind, statusLabel } from "@/lib/format";

import type { FieldKey, TypedColumn } from "./column-kind";
import { GRID_COPY } from "./grid-copy";

/** One grid row as the view rules read it: its id, an optional transaction, and values by field. */
export type ViewRow = {
  id: string;
  transaction?: "sale" | "lease";
} & Partial<Record<FieldKey, unknown>>;

/**
 * Listing statuses in the one order every screen shows them: the order of their labels in ontology/labels.yaml
 * (Quỹ hàng keeps the same order in its core). The App Shell's status shortcuts and the grid's status filter read it.
 */
export const STATUS_ORDER: readonly ListingStandardStatus[] = Object.keys(LABELS)
  .filter((code) => code.startsWith("Status"))
  .map((code) => code.slice("Status".length) as ListingStandardStatus)
  .filter((status) => status in STATUS_TONE);

/** How a column of each kind is filtered: words contain, one of the values, or a number rule. */
export type FilterMode = "text" | "values" | "number";

export function filterModeFor(kind: DisplayKind): FilterMode {
  if (kind === "status" || kind === "select" || kind === "boolean") return "values";
  if (kind === "money" || kind === "area" || kind === "length" || kind === "count") return "number";
  if (kind === "date" || kind === "datetime") return "number";
  return "text";
}

/** How a column is filtered: the way it declares (row 3i), else its kind's. */
export function filterModeOf(column: TypedColumn): FilterMode {
  if (column.filterBy) return column.filterBy.as === "choice" ? "values" : "number";
  return filterModeFor(column.kind);
}

/** The number a text starts with, as a floor is read: «15A» is 15, «8» is 8; null when it starts with none. */
export function leadingNumber(value: unknown): number | null {
  const digits = /^\s*(\d+)/.exec(String(value ?? ""))?.[1];
  return digits === undefined ? null : Number(digits);
}

/** A date is filtered by the whole days gone since it («>14» means more than two weeks ago), in Vietnam time. */
export function daysSince(value: unknown, now: number): number | null {
  if (value === null || value === undefined || value === "") return null;
  const time = new Date(value as string).getTime();
  if (Number.isNaN(time)) return null;
  const DAY = 86_400_000;
  const VN = 7 * 3_600_000;
  return Math.floor((now + VN) / DAY) - Math.floor((time + VN) / DAY);
}

/** Prices are typed in billions («<=5» means at most 5 tỷ), as on the owner's sheet. */
export const MONEY_FILTER_UNIT = 1_000_000_000;

/** A rent is typed in millions a month («<=30» means at most 30 triệu), the unit its own sheet uses (L5). */
export const RENT_FILTER_UNIT = 1_000_000;

/** A column's filter: words for text columns, chosen values for value columns, a rule for number columns. */
export type ColumnFilter = string | readonly string[];
export type ColumnFilters = Partial<Record<FieldKey, ColumnFilter>>;

/**
 * Lower case without Vietnamese marks, «đ» read as «d», so «dong» finds «Đông» (row 2e, AC-11). The one way text is
 * compared when a person types to find rows: the column filters here and the top bar's ⌘K box both call it.
 */
export function foldText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi");
}

/**
 * Text folded as `foldText`, trimmed, with the dashes of a code read as one (row BH-2, AC-10): «–» and «—» are «-», and
 * spaces around a dash are dropped, so «S1.01 – 0501» typed or pasted from a sheet reads as «s1.01-0501». Dots stay.
 */
export function foldCode(text: string): string {
  return foldText(text.trim())
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s*-\s*/g, "-");
}

/** The words a cell shows (and a copy carries): formatted by kind, a status by its label, empty as nothing. */
export function cellText(
  kind: DisplayKind,
  value: unknown,
  transaction?: "sale" | "lease",
): string {
  if (value === null || value === undefined || value === "") return "";
  if (kind === "status") {
    return typeof value === "string" && value in STATUS_TONE
      ? statusLabel(value as ListingStandardStatus, transaction)
      : String(value);
  }
  if (kind === "boolean") return value ? GRID_COPY.yes : GRID_COPY.no;
  if (kind === "text" || kind === "person" || kind === "select") return String(value);
  const shown = formatByKind(kind, value);
  return shown === EMPTY ? "" : shown;
}

/**
 * The words a cell of `column` shows: its label for the value when the column declares labels (row BH-6), else cellText.
 * A value of a labelled column that no label knows gives no words: it is a code no reader should see.
 */
export function columnCellText(
  column: TypedColumn,
  value: unknown,
  transaction?: "sale" | "lease",
): string {
  if (column.valueLabels && value !== null && value !== undefined)
    return column.valueLabels[String(value)] ?? "";
  return cellText(column.kind, value, transaction);
}

type NumberTest = (n: number) => boolean;

/** One clause of a number rule: both ends of a range, or a comparison with one number. */
export type NumberClause =
  | { op: "range"; low: number; high: number }
  | { op: ">" | ">=" | "<" | "<=" | "!=" | "="; value: number };

/**
 * A number rule as read: clauses joined by «hoặc» (any of the groups), each group joined by «và» (all of it). The one
 * grammar of number rules: the filter test and the filter's words (filter-words.ts) both read it.
 */
export type NumberRule = readonly (readonly NumberClause[])[];

function parseNumber(text: string): number | null {
  const cleaned = text.trim().replace(/\s/g, "").replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

const COMPARE_OP: Readonly<Record<string, Exclude<NumberClause["op"], "range">>> = {
  ">": ">",
  ">=": ">=",
  "<": "<",
  "<=": "<=",
  "!=": "!=",
  "<>": "!=",
  "=": "=",
};

function readClause(text: string): NumberClause | null {
  const range = /^(-?\d+(?:[.,]\d+)?)\s*(?:-|\.\.|đến)\s*(-?\d+(?:[.,]\d+)?)$/i.exec(text);
  if (range) {
    const low = parseNumber(range[1] ?? "");
    const high = parseNumber(range[2] ?? "");
    if (low === null || high === null) return null;
    return low <= high ? { op: "range", low, high } : { op: "range", low: high, high: low };
  }
  const compare = /^(>=|<=|!=|<>|>|<|=)?\s*(-?\d+(?:[.,]\d+)?)$/.exec(text);
  if (!compare) return null;
  const value = parseNumber(compare[2] ?? "");
  if (value === null) return null;
  return { op: COMPARE_OP[compare[1] ?? "="] ?? "=", value };
}

/**
 * A number rule read into its clauses, or null when the rule is not one: «5» (equal), «>5», «>=5», «<5», «<=5», «!=5»,
 * «2-5», «2..5» or «2 đến 5» (both ends included), several rules joined by «và» (all) or «hoặc» (any). A decimal comma
 * is read as a point.
 */
export function readNumberRule(rule: string): NumberRule | null {
  const text = rule.trim();
  if (text === "") return null;
  const groups: NumberClause[][] = [];
  for (const anyPart of text.split(/\s+hoặc\s+|\s*\|\s*/i)) {
    const group: NumberClause[] = [];
    for (const allPart of anyPart.trim().split(/\s+và\s+|\s*&\s*/i)) {
      const clause = readClause(allPart.trim());
      if (clause === null) return null;
      group.push(clause);
    }
    groups.push(group);
  }
  return groups;
}

function clauseTest(clause: NumberClause): NumberTest {
  switch (clause.op) {
    case "range":
      return (n) => n >= clause.low && n <= clause.high;
    case ">":
      return (n) => n > clause.value;
    case ">=":
      return (n) => n >= clause.value;
    case "<":
      return (n) => n < clause.value;
    case "<=":
      return (n) => n <= clause.value;
    case "!=":
      return (n) => n !== clause.value;
    default:
      return (n) => n === clause.value;
  }
}

/** A number rule as a test, or null when the rule is not one (readNumberRule says which rules are). */
export function parseNumberRule(rule: string): NumberTest | null {
  const read = readNumberRule(rule);
  if (read === null) return null;
  const groups = read.map((group) => group.map(clauseTest));
  return (n) => groups.some((group) => group.every((test) => test(n)));
}

/** True when a filter holds nothing to filter by. */
/**
 * A name as the whole-name match compares it: no spaces at either end, runs of spaces as one (row 2d). The stored value
 * is never changed; cleaning names when they are loaded is row 11's work.
 */
export function wholeName(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

export function filterIsEmpty(filter: ColumnFilter | undefined): boolean {
  if (filter === undefined) return true;
  return typeof filter === "string" ? filter.trim() === "" : filter.length === 0;
}

/** A number column's rule that cannot be read: the box says so and filters nothing. */
export function filterIsInvalid(column: TypedColumn, filter: ColumnFilter | undefined): boolean {
  if (filterModeOf(column) !== "number" || typeof filter !== "string") return false;
  return filter.trim() !== "" && parseNumberRule(filter) === null;
}

function columnMatches(
  row: ViewRow,
  column: TypedColumn,
  filter: ColumnFilter,
  now: number,
): boolean {
  const value = row[column.field];
  const mode = filterModeOf(column);
  if (mode === "values") {
    const chosen = typeof filter === "string" ? [filter] : filter;
    return chosen.includes(String(value ?? ""));
  }
  if (typeof filter !== "string") {
    // A list on a words column comes from picking places, not typing (row 2d's geography tree): whole names only, so
    // «Park 1» never takes «Park 10». Typed text stays «contains».
    if (mode !== "text") return true;
    const name = wholeName(String(value ?? ""));
    return filter.some((f) => wholeName(f) === name);
  }
  if (mode === "number") {
    const test = parseNumberRule(filter);
    if (test === null) return true;
    if (column.kind === "date" || column.kind === "datetime") {
      const days = daysSince(value, now);
      return days !== null && test(days);
    }
    if (column.filterBy?.as === "leading-number") {
      const n = leadingNumber(value);
      return n !== null && test(n);
    }
    if (typeof value !== "number" || Number.isNaN(value)) return false;
    if (column.kind !== "money") return test(value);
    return test(value / (row.transaction === "lease" ? RENT_FILTER_UNIT : MONEY_FILTER_UNIT));
  }
  // Typed text is «contains» on the folded words; a dash or the spaces around it never stop a match (row BH-2).
  return foldCode(cellText(column.kind, value, row.transaction)).includes(foldCode(filter));
}

/** Rows that pass every column filter, all at once (a sheet's filters stack). */
export function filterRows<R extends ViewRow>(
  rows: readonly R[],
  columns: readonly TypedColumn[],
  filters: ColumnFilters,
  now: number = Date.now(),
): R[] {
  const active = columns.filter((column) => !filterIsEmpty(filters[column.field]));
  return rows.filter((row) =>
    active.every((column) =>
      columnMatches(row, column, filters[column.field] as ColumnFilter, now),
    ),
  );
}

/**
 * The filters «Xoá tất cả» leaves (L4): only a list of whole names on a words column, which comes from picking a place in
 * the second column, not from typing. Typed words, number rules, chosen values and statuses go. A new object.
 */
export function clearedFilters(
  filters: ColumnFilters,
  columns: readonly TypedColumn[],
): ColumnFilters {
  return Object.fromEntries(
    columns
      .filter((column) => filterModeOf(column) === "text")
      .flatMap((column) => {
        const filter = filters[column.field];
        return filter !== undefined && typeof filter !== "string" && filter.length > 0
          ? [[column.field, [...filter]] as const]
          : [];
      }),
  ) as ColumnFilters;
}

export type SortDirection = "asc" | "desc";
export interface SortBy {
  field: FieldKey;
  direction: SortDirection;
}

const collator = new Intl.Collator("vi", { numeric: true, sensitivity: "base" });

function sortKey(kind: DisplayKind, value: unknown): number | string | null {
  if (value === null || value === undefined || value === "") return null;
  if (kind === "status" && typeof value === "string") {
    const at = STATUS_ORDER.indexOf(value as ListingStandardStatus);
    return at === -1 ? STATUS_ORDER.length : at;
  }
  if (kind === "date" || kind === "datetime") {
    const time = new Date(value as string).getTime();
    return Number.isNaN(time) ? null : time;
  }
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  return String(value);
}

/**
 * Rows sorted by one column; empty cells stay last both ways, statuses follow STATUS_ORDER, text compares like a
 * Vietnamese reader with numbers as numbers («S2» before «S10»). Equal rows keep their order.
 */
export function sortRows<R extends ViewRow>(
  rows: readonly R[],
  columns: readonly TypedColumn[],
  sort: SortBy | null,
): R[] {
  if (sort === null) return [...rows];
  const column = columns.find((c) => c.field === sort.field);
  if (!column) return [...rows];
  const sign = sort.direction === "asc" ? 1 : -1;
  return rows
    .map((row, index) => ({
      row,
      index,
      key: column.valueLabels
        ? sortKey("text", columnCellText(column, row[column.field]))
        : sortKey(column.kind, row[column.field]),
    }))
    .sort((a, b) => {
      if (a.key === null || b.key === null) {
        if (a.key === b.key) return a.index - b.index;
        return a.key === null ? 1 : -1;
      }
      const order =
        typeof a.key === "number" && typeof b.key === "number"
          ? a.key - b.key
          : collator.compare(String(a.key), String(b.key));
      return order === 0 ? a.index - b.index : order * sign;
    })
    .map((entry) => entry.row);
}

/** A group of rows under one value of the grouping field, and the rows it holds. */
export interface RowGroup<R> {
  /** Stable id of the group row, distinct from every data row id. */
  id: string;
  /** The value the rows share, as shown («» when the cell is empty). */
  label: string;
  rows: R[];
  /** The screen named this group for rows whose cell is empty (EmptyGroup): the label is not the cell's value. */
  named?: true;
}

/**
 * The group a screen gives a row whose grouping cell is empty (row DT-9: a unit in no building goes by its complex or
 * project), or null to leave it in the empty group. Rows with one `key` are one group; two keys never are, whatever
 * their labels.
 */
export type EmptyGroup = (row: ViewRow) => { key: string; label: string } | null;

/** Prefix of a group row's id; data row ids never start with it. */
export const GROUP_ID_PREFIX = "nhom:";

/**
 * Rows grouped under one field, groups in reading order (numbers as numbers, the empty group last), rows inside a
 * group in the order given, so a sort applies within each group. With `emptyGroup` the rows with an empty cell stand in
 * the groups it names, by label, after the groups of a value and before the empty group.
 */
export function groupRows<R extends ViewRow>(
  rows: readonly R[],
  column: TypedColumn,
  emptyGroup?: EmptyGroup,
): RowGroup<R>[] {
  const groups = new Map<string, R[]>();
  const namedGroups = new Map<string, { label: string; rows: R[] }>();
  for (const row of rows) {
    const label = columnCellText(column, row[column.field], row.transaction);
    const named = label.trim() === "" ? (emptyGroup?.(row) ?? null) : null;
    if (named) {
      const same = namedGroups.get(named.key);
      if (same) same.rows.push(row);
      else namedGroups.set(named.key, { label: named.label, rows: [row] });
      continue;
    }
    const list = groups.get(label);
    if (list) list.push(row);
    else groups.set(label, [row]);
  }
  const valued = [...groups.entries()]
    .sort(([a], [b]) => {
      if (a === "" || b === "") return a === b ? 0 : a === "" ? 1 : -1;
      return collator.compare(a, b);
    })
    .map(([label, list]) => ({ id: `${GROUP_ID_PREFIX}${label}`, label, rows: list }));
  if (namedGroups.size === 0) return valued;
  const named = [...namedGroups.entries()]
    .sort(([ka, a], [kb, b]) => collator.compare(a.label, b.label) || (ka < kb ? -1 : 1))
    .map(([key, g]) => ({
      // A cell's text is trimmed where it is stored, so no value's id has the space after the prefix.
      id: `${GROUP_ID_PREFIX} ${key}`,
      label: g.label,
      rows: g.rows,
      named: true as const,
    }));
  const noValue = valued.filter((g) => g.label.trim() === "");
  return [...valued.filter((g) => g.label.trim() !== ""), ...named, ...noValue];
}

/** Row numbers in the order rows are read: one on from the other through every group, group rows have none. */
export function rowNumbers<R extends ViewRow>(
  ordered: readonly R[] | readonly RowGroup<R>[],
): Map<string, number> {
  const numbers = new Map<string, number>();
  let next = 1;
  for (const item of ordered) {
    const list = "rows" in item && "label" in item ? (item as RowGroup<R>).rows : [item as R];
    for (const row of list) numbers.set(row.id, next++);
  }
  return numbers;
}

/**
 * How a person has arranged the grid (row 2c, a saved view): each column's filter, the sort, grouping
 * on or off and the hidden columns. Full screen, the selected cell, open groups and the scroll position are not part of
 * it. A screen may give one to the region to open with and hear each change of it.
 */
export interface GridView {
  filters: ColumnFilters;
  sort: readonly SortBy[];
  grouped: boolean;
  hidden: readonly FieldKey[];
}

export const EMPTY_VIEW: GridView = {
  filters: {},
  sort: [],
  grouped: false,
  hidden: [],
};

/** The filters that filter something, values in a set sorted, so two views that filter alike compare equal. */
function liveFilters(filters: ColumnFilters): [string, string | string[]][] {
  return Object.entries(filters)
    .filter(([, value]) => !filterIsEmpty(value))
    .map(([field, value]): [string, string | string[]] => [
      field,
      typeof value === "string" ? value.trim() : [...(value as readonly string[])].sort(),
    ])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

/**
 * True when two views show the same grid: the same live filters whatever their
 * order, the same sort, grouping and hidden columns (in any order).
 */
export function sameView(a: GridView, b: GridView): boolean {
  if (a.grouped !== b.grouped) return false;
  if (JSON.stringify(liveFilters(a.filters)) !== JSON.stringify(liveFilters(b.filters)))
    return false;
  if (
    a.sort.length !== b.sort.length ||
    a.sort.some((s, i) => s.field !== b.sort[i]?.field || s.direction !== b.sort[i]?.direction)
  )
    return false;
  const hiddenA = [...a.hidden].sort();
  const hiddenB = [...b.hidden].sort();
  return hiddenA.length === hiddenB.length && hiddenA.every((f, i) => f === hiddenB[i]);
}

/**
 * A view kept to the columns the grid has now: a filter, sort or hidden column of a field the grid no longer shows is
 * dropped and the rest opens (design.md, «Hành vi»). The first column names the row and never hides.
 */
export function viewWithin(view: GridView, columns: readonly TypedColumn[]): GridView {
  const fields = new Set<string>(columns.map((c) => c.field));
  const first = columns[0]?.field;
  return {
    filters: Object.fromEntries(
      Object.entries(view.filters).filter(([field]) => fields.has(field)),
    ) as ColumnFilters,
    sort: view.sort.filter((s) => fields.has(s.field)).slice(0, 1),
    grouped: view.grouped,
    hidden: view.hidden.filter((f) => fields.has(f) && f !== first),
  };
}

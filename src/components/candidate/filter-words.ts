// One filter in plain words (row VP11-3, _acceptance/chuan-hoa-he-design-3, design.md «Lời của một bộ lọc»). The
// «Đang lọc» strip, the phone chips and the no-match sentence all call it, so a filter reads the same everywhere. A number
// rule is read with the grid's own grammar (readNumberRule), so the words never say other than what the filter does.
import type { DisplayKind } from "@/generated/display";
import { EMPTY } from "@/lib/format";

import type { FilterOption } from "./column-filter-cell";
import type { TypedColumn } from "./column-kind";
import { GRID_COPY } from "./grid-copy";
import {
  columnCellText,
  filterModeFor,
  readNumberRule,
  type ColumnFilter,
  type NumberClause,
  type ViewRow,
} from "./grid-view";

/** Which deals a region's prices belong to: a sale price is typed in tỷ, a rent in triệu (L5). */
export type MoneyDeals = "sale" | "lease" | "both";

export function moneyDealsOf(rows: readonly ViewRow[]): MoneyDeals {
  const hasLease = rows.some((row) => row.transaction === "lease");
  if (!hasLease) return "sale";
  return rows.every((row) => row.transaction === "lease") ? "lease" : "both";
}

export interface FilterWordsContext {
  /** The values a values column offers, with the words its cells show. */
  options?: readonly FilterOption[];
  /** The deals of the region's rows, for the unit of a price rule; a sale region when not given. */
  deals?: MoneyDeals;
}

const WORDS = GRID_COPY.filterWords;

const NUMBER_FORMAT = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 6 });

/** A number written the Vietnamese way: «2,5», «1.200». */
function numberText(n: number): string {
  return NUMBER_FORMAT.format(n);
}

function unitOf(kind: DisplayKind, deals: MoneyDeals): string {
  if (kind === "money") return deals === "lease" ? WORDS.units.million : WORDS.units.billion;
  if (kind === "area") return WORDS.units.m2;
  return "";
}

function withUnit(words: string, unit: string): string {
  return unit === "" ? words : `${words} ${unit}`;
}

function clauseWords(clause: NumberClause, unit: string): string {
  if (clause.op === "range")
    return withUnit(WORDS.between(numberText(clause.low), numberText(clause.high)), unit);
  const n = numberText(clause.value);
  const words = {
    "<=": WORDS.upTo,
    "<": WORDS.under,
    ">=": WORDS.from,
    ">": WORDS.over,
    "=": WORDS.equal,
    "!=": WORDS.notEqual,
  }[clause.op](n);
  return withUnit(words, unit);
}

function dayClauseWords(clause: NumberClause): string {
  if (clause.op === "range")
    return WORDS.daysBetween(numberText(clause.low), numberText(clause.high));
  const n = numberText(clause.value);
  return {
    ">": WORDS.daysOver,
    ">=": WORDS.daysAtLeast,
    "<=": WORDS.daysWithin,
    "<": WORDS.daysUnder,
    "=": WORDS.daysEqual,
    "!=": WORDS.daysNotEqual,
  }[clause.op](n);
}

function numberWords(kind: DisplayKind, rule: string, deals: MoneyDeals): string {
  const read = readNumberRule(rule);
  if (read === null) return WORDS.unread(rule.trim());
  const isDate = kind === "date" || kind === "datetime";
  const unit = unitOf(kind, deals);
  const words = read
    .map((group) =>
      group
        .map((clause) => (isDate ? dayClauseWords(clause) : clauseWords(clause, unit)))
        .join(WORDS.and),
    )
    .join(WORDS.or);
  return kind === "money" && deals === "both" ? `${words} ${WORDS.leaseNote}` : words;
}

function valueLabel(column: TypedColumn, value: string, options: readonly FilterOption[]): string {
  const option = options.find((o) => o.value === value);
  if (option) return option.label;
  if (column.kind === "boolean") return value === "true" ? GRID_COPY.yes : GRID_COPY.no;
  return columnCellText(column, value) || (column.valueLabels ? EMPTY : value);
}

/**
 * The words of one filter, after «<Tên cột>: »: «chứa “park”», the chosen values joined by «hoặc», «từ 2 đến 5 tỷ», «hơn 14 ngày
 * trước», «Park 1 hoặc Park 2» for a picked place, «chưa đọc được “5 tỷ”» for a rule that filters nothing.
 */
export function filterWords(
  column: TypedColumn,
  filter: ColumnFilter,
  context: FilterWordsContext,
): string {
  const mode = filterModeFor(column.kind);
  if (mode === "values") {
    const chosen = typeof filter === "string" ? [filter] : filter;
    return chosen.map((value) => valueLabel(column, value, context.options ?? [])).join(WORDS.or);
  }
  if (typeof filter !== "string") return filter.join(WORDS.or);
  if (mode === "number") return numberWords(column.kind, filter, context.deals ?? "sale");
  return WORDS.contains(filter.trim());
}

/** A chip of the «Đang lọc» strip: «<Tên cột>: <lời>». */
export function chipText(column: TypedColumn, words: string): string {
  return `${column.header}: ${words}`;
}

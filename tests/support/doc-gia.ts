// How a price cell reads by the real road of an import: matchColumns, aboutOf, markTable. Shared by the matrix of row
// gia-so-tran-dung-don-vi and by its fixed cases of the independent review.
import { label } from "@/modules/company-config";
import {
  aboutOf,
  markTable,
  matchColumns,
  NO_CHOICES,
  valueKey,
  type Choices,
  type ImportContext,
  type LayerView,
  type MarkedTable,
  type PriceUnit,
} from "@/modules/imports";

export const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
export const BASE = {
  layer: LAYER,
  today: "2026-12-24",
  units: new Map(),
  listed: new Set<string>(),
};
export const HEADER_UNIT = label("Unit");

export interface Run {
  /** What the person said for the whole file. */
  person?: PriceUnit;
  /** What an earlier import was read in. */
  past?: PriceUnit;
  /** An answer typed for a cell, by the text of the cell. */
  answers?: Record<string, string>;
  target?: "Listing.listPrice" | "Listing.closePrice";
}

/** The whole file marked as the screen and the server mark it, the column confirmed as a price by the person. */
export function mark(header: string, cells: readonly string[], run: Run = {}): MarkedTable {
  return markFile(
    [[header, run.target ?? "Listing.listPrice"]],
    cells.map((c) => [c]),
    run,
  );
}

/** A file with several price columns: the header and the target of each, and the rows of their cells. */
export function markFile(
  prices: readonly (readonly [header: string, target: NonNullable<Run["target"]>])[],
  cells: readonly (readonly string[])[],
  run: Run = {},
): MarkedTable {
  const headers = [HEADER_UNIT, ...prices.map(([header]) => header)];
  const rows = cells.map((row, i) => [`A1-${String(i + 1).padStart(2, "0")}`, ...row]);
  const choices: Choices = {
    ...NO_CHOICES,
    columns: Object.fromEntries(prices.map(([, standard], i) => [i + 1, { target: { standard } }])),
    values: Object.fromEntries(
      Object.entries(run.answers ?? {}).map(([raw, value]) => [
        valueKey(1, raw),
        { value, remember: false },
      ]),
    ),
  };
  const contexts: ImportContext[] | undefined = run.person
    ? [{ scope: "file", priceUnit: run.person, source: "person" }]
    : run.past
      ? [{ scope: "file", priceUnit: run.past, source: "work-area" }]
      : undefined;
  const about = aboutOf(
    { origin: { fileName: "a.xlsx", sheets: [] }, ...(contexts ? { contexts } : {}) },
    {
      columns: matchColumns(headers, LAYER, choices, rows),
      rows,
      units: new Map(),
      names: { projects: [], complexes: [], areas: [] },
    },
  );
  return markTable({ headers, rows }, { ...BASE, about }, choices);
}

const WHY: Record<string, string> = {
  "price-unread": "hỏi",
  "price-per-sqm": "m²",
  "price-far": "xa",
};
/** How an answer is written here: «4.65ty», «75tr», «×4.65ty» when multiplied, or why the cell asks. */
export function shown(t: MarkedTable, row = 0, col = 1): string {
  const cell = t.cells[row]![col]!;
  if (cell.mark === "ask") return WHY[cell.why] ?? cell.why;
  const v = Number(cell.value);
  const text = v >= 1e9 ? `${v / 1e9}ty` : `${v / 1e6}tr`;
  return cell.why === "price-thousand" ? `×${text}` : text;
}
export const read = (header: string, cell: string, run: Run = {}) =>
  shown(mark(header, [cell], run));
export const column = (header: string, cells: readonly string[], run: Run = {}) => {
  const t = mark(header, cells, run);
  return cells.map((_, i) => shown(t, i)).join(" ");
};

/** The header typed without its marks. */
export const unmarked = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").replaceAll("Đ", "D");

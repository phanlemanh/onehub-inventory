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

// ---- Whole columns, for E2: what a cell reads as can hang on the other cells ----

const COLUMN_HEADERS: readonly string[] =
  "Giá|Giá bán|Giá (đồng)|Giá (triệu)|Giá (tỷ)|Giá USD|Giá lạ|Giá/m2|Giá (triệu/m2)|Giá thuê|Giá (nghìn đồng)|Giá lạ (nghìn đồng)|Giá thuê (nghìn đồng)|Giá (ĐVT: tỷ)|Số tiền thuế đã gồm phí|Giá phí chưa gồm thuế|Giá đã gồm VAT".split(
    "|",
  );
const COLUMN_CELLS: readonly string[] =
  "4,65|4,7|46,5|4650|4700|46500|4.650.000|4.700.000|46.500.000|4.650,000|650.000|120.000.000|4.650.000.000|46.500.000.000|4,65 tỷ|4,8 tỷ|49 tỷ|980 triệu|75 triệu|liên hệ".split(
    "|",
  );
const COLUMN_RUNS: readonly Run[] = [
  {},
  {},
  { person: "Million" },
  { person: "Billion" },
  { person: "Dong" },
  { past: "Million" },
  { past: "Billion" },
];

/** One price column of a file, and in some files the other price column that stands beside it. */
export interface ColumnToRead {
  header: string;
  run: Run;
  cells: string[];
  beside?: { header: string; cells: string[] };
}

/** 3000 columns of 4 to 9 cells, the same ones each time (mulberry32). */
export const columnsToRead = () => drawColumns(20261224, COLUMN_RUNS, []);

/** 3000 more: asking and closing prices, every unit an earlier import can leave, alone or beside the other price. */
export const columnsOfBothPrices = () =>
  drawColumns(
    20261225,
    (["Listing.listPrice", "Listing.closePrice"] as const).flatMap((target) => [
      { target },
      ...(["Dong", "Million", "Billion", "MillionPerSqm"] as const).map((past) => ({
        target,
        past,
      })),
      { target, person: "Million" as const },
    ]),
    [null, "Giá", "Giá (tỷ)", "Giá (triệu)", "Giá lạ"],
  );

function drawColumns(
  start: number,
  runs: readonly Run[],
  neighbours: readonly (string | null)[],
): ColumnToRead[] {
  let seed = start;
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T>(from: readonly T[]): T => from[Math.floor(next() * from.length)]!;
  return Array.from({ length: 3000 }, () => {
    const [header, run] = [pick(COLUMN_HEADERS), pick(runs)];
    const pool = Array.from({ length: 2 + Math.floor(next() * 3) }, () => pick(COLUMN_CELLS));
    const cells = Array.from({ length: 4 + Math.floor(next() * 6) }, () => pick(pool));
    const neighbour = neighbours.length > 0 ? pick(neighbours) : null;
    if (neighbour === null) return { header, run, cells };
    return {
      header,
      run,
      cells,
      beside: { header: neighbour, cells: cells.map(() => pick(pool)) },
    };
  });
}

// ---- What the contract lets change (E2) ----

export const SNAP_PEOPLE = ["", "Dong", "Million", "Billion", "MillionPerSqm"] as const;

/** Whether the contract lets this cell change: written from AC-1 to AC-5 alone, never from the code. */
export function mayChange(
  who: (typeof SNAP_PEOPLE)[number],
  header: string,
  cell: string,
): string | null {
  const isBare = /^[\d.,]+$/.test(cell);
  const digits = Number(cell.replace(/[.,]/g, ""));
  const isFull = isBare && digits >= 1e6 && digits <= 1e8;
  const isPerSqm = /m2|m²|sqm|đơn giá/i.test(header) || who === "MillionPerSqm";
  const isRent = /thuê|rent|gia thue/i.test(header);
  if (isPerSqm && /triệu$|tr$|đ$/.test(cell) && !/501|980|4650 triệu/.test(cell)) return "AC-3";
  if (who === "Dong") return null;
  if (isPerSqm && isBare && (who === "" || who === "MillionPerSqm")) return "AC-3";
  if (who !== "") return isFull && !(isRent && !/nghìn|USD|m2/.test(header)) ? "AC-1" : null;
  if (/ĐVT|đơn vị:/.test(header) && isBare) return "AC-5";
  if (/^(Giá phí chưa|Số tiền thuế|Giá thuế$)/.test(header) && isBare) return "AC-5";
  if (/nghìn|ngàn|\(k\)|1000/.test(header) && isBare && digits < 1e9) return "AC-2";
  if (isRent) return null;
  if (/triệu|\(tr\)|tỷ|Tỷ|\$|USD|đô\)/.test(header) && isFull) return "AC-1";
  return /lạ|mil|đơn vị/.test(header) && isFull ? "AC-4" : null;
}

/** Whether the contract lets this cell of a whole column change: AC-1 to AC-5 alone, never the code. */
export function mayChangeInColumn(
  { header, run, cells, beside }: ColumnToRead,
  cell: string,
  [was, is]: readonly [string, string],
): string | null {
  const own = mayChange(run.person ?? "", header, cell);
  if (own) return own;
  // «cột đang đọc theo triệu, tỷ», by an earlier import or by the numbers of the column.
  const saysBillions = (c: string) => /^\d{1,2}(?:,\d+)?(?: tỷ)?$/.test(c);
  const isInBillions = cells.filter(saysBillions).length * 2 > cells.length;
  const isFull = /^[\d.,]+$/.test(cell) && Number(cell.replace(/[.,]/g, "")) >= 1e6;
  // Alone in its file and under a plain header, a closing price is read by the unit an earlier import left, not by its
  // own numbers. An asking price beside it can say the unit of this file, and then nothing is left of the earlier one.
  const isPlain =
    /^(?:Giá|Giá bán|Giá đã gồm VAT)$/.test(header) ||
    (header === "Giá (đồng)" && run.past === "Dong");
  const isPastRead = run.target === "Listing.closePrice" && isPlain && !beside;
  const isReadOtherwise =
    run.past === "Million" ||
    run.past === "Billion" ||
    (isInBillions && !(run.past !== undefined && isPastRead));
  if (isFull && !run.person && !/thuê/.test(header) && isReadOtherwise)
    return is.startsWith("ask:") ? "AC-1" : null;
  // Beside a multiplied price, or one whose header now says its unit, a cell is compared with what those now are.
  const isOnlyFar = was === "ask:xa" || is === "ask:xa";
  if (!isOnlyFar || run.person) return null;
  if (header === "Giá (nghìn đồng)") return "AC-2";
  return /ĐVT/.test(header) ? "AC-5" : null;
}

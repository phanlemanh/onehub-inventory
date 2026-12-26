// Row cot-gia-hieu-phay-nghin, E2 and E2b: whole columns before this row and after it. The snapshot holds what the commit in
// rang/goc.txt read each column as; take it again there with GHI_ANH_CHUP=1. What may change is written from AC-1 to AC-8
// alone, never from the code. The cases at the end once slipped through a draft of this row. Every column is made up.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import type { PriceUnit } from "@/modules/imports";

import { askedByUnit, markFile, shown, type Run } from "./support/doc-gia";

const LIST = "Listing.listPrice";
const CLOSE = "Listing.closePrice";
type Price = typeof LIST | typeof CLOSE;
/** A whole number from a million, spelt in turn in each of the three spellings, or a text left as it is. */
type Cell = number | string;
interface FileOfPrices {
  prices: readonly (readonly [header: string, target: Price])[];
  /** One row for each home, one cell for each price column. */
  rows: readonly (readonly Cell[])[];
  run: Run;
}

// ---- The columns ------------------------------------------------------------------------------------------------------

const PLAIN: readonly string[] = ["Giá", "Giá bán", "Giá chốt", "Giá đã gồm VAT"];
/** A header that asks about every bare number today, whatever the unit. */
const IN_DOUBT: readonly string[] = ["Số tiền thuế đã gồm phí", "Giá phí chưa gồm thuế"];
const SAYS_UNIT: readonly string[] = [
  "Giá (tỷ)",
  "Giá chốt (tỷ)",
  "Giá (triệu)",
  "Giá (đồng)",
  "Giá (nghìn đồng)",
  "Giá chốt (ĐVT: tỷ)",
  "Giá USD",
];
const OTHERS: readonly string[] = ["Giá thuê", "Giá/m2", "Đơn giá", "Giá lạ"];
const HEADERS = [...PLAIN, ...PLAIN, ...PLAIN, ...IN_DOUBT, ...SAYS_UNIT, ...OTHERS];

const M = 1_000_000;
const NUMBERS: readonly number[] = [
  ...[1, 4.65, 4.7, 46.5, 100, 120, 350, 500, 650].map((m) => Math.round(m * M)),
  100 * M + 1,
  500 * M + 1,
  ...[1_200, 4_600, 4_650, 4_700, 4_800, 5_200, 9_900, 20_000, 46_500].map((m) => m * M),
];
const TEXTS =
  "4,65|4.7|46,5|75|4|4650|46500|4.650|650.000|999999|4.650,000|4,650.000|4 650 000|4,65 tỷ|1,2 tỷ|46,5 tỷ|980 triệu|75 triệu|liên hệ|#N/A|".split(
    "|",
  );
/** Prices of whole homes, and the small numbers a closing price is typed as beside them. */
const HOMES: readonly number[] = [1_500, 4_650, 9_900, 20_000, 60_000].map((m) => m * M);
const SMALL = ["1,2", "4,65", "4,8", "9,9", "23", "75", "1200", "4650", "4800", "9900", "46500"];
const RUNS: readonly Run[] = [
  {},
  { past: "Dong" },
  ...(["Million", "Billion", "MillionPerSqm"] as const).flatMap((past) => [
    { past },
    { past },
    { past },
  ]),
  { person: "Dong" },
  { person: "Million" },
  { person: "MillionPerSqm" },
];

/** The same 3,000 files each time (mulberry32): one price column or two, 4 to 10 rows, a few prices repeated. */
function drawFiles(): FileOfPrices[] {
  let seed = 20_261_226;
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T>(from: readonly T[]): T => from[Math.floor(next() * from.length)]!;
  const cellsOf = (count: number): Cell[] => {
    // Mostly numbers of one size, so that the column says something of its unit.
    const pool: Cell[] = [pick(NUMBERS), pick(NUMBERS), next() < 0.5 ? pick(NUMBERS) : pick(TEXTS)];
    return Array.from({ length: count }, () => (next() < 0.85 ? pick(pool) : pick(TEXTS)));
  };
  return Array.from({ length: 3_000 }, () => {
    const count = 4 + Math.floor(next() * 7);
    const run = pick(RUNS);
    const own: Price = pick([LIST, CLOSE]);
    const first = [pick(HEADERS), own] as const;
    if (next() < 0.4) return { prices: [first], rows: cellsOf(count).map((c) => [c]), run };
    const second = [pick(HEADERS), own === LIST ? CLOSE : LIST] as const;
    // Half of these files have asking prices in full beside small closing prices, the two columns of AC-8.
    if (next() < 0.5) {
      const [asking, closing] = [pick(HOMES), [pick(SMALL), pick(SMALL), pick(NUMBERS)]];
      const rows = Array.from({ length: count }, () => {
        const pair = [Math.round(asking * (0.8 + 0.5 * next())), pick(closing)];
        return own === LIST ? pair : pair.toReversed();
      });
      return { prices: [first, second], rows, run };
    }
    const [a, b] = [cellsOf(count), cellsOf(count)];
    return { prices: [first, second], rows: a.map((c, i) => [c, b[i]!]), run };
  });
}

const beside = (
  [asking, askingCells]: readonly [string, readonly Cell[]],
  [closing, closingCells]: readonly [string, readonly Cell[]],
  past: PriceUnit,
): FileOfPrices => ({
  prices: [
    [asking, LIST],
    [closing, CLOSE],
  ],
  rows: closingCells.map((c, i) => [askingCells[i % askingCells.length]!, c]),
  run: { past },
});
const alone = (header: string, cells: readonly Cell[], past: PriceUnit): FileOfPrices => ({
  prices: [[header, LIST]],
  rows: cells.map((c) => [c]),
  run: { past },
});
const times = (n: number, cell: Cell) => Array.from({ length: n }, () => cell);
const AROUND_FIVE = [4_650, 4_700, 4_800, 5_000, 5_400, 5_200].map((m) => m * M);
const PAST = ["Million", "Billion", "MillionPerSqm"] as const;

/** Files a draft of this row read wrong, each named by what it is. */
const SLIPPED: readonly FileOfPrices[] = PAST.flatMap((past) => [
  alone("Đơn giá", [...times(5, 46_500 * M), "4,65 tỷ"], past),
  alone("Số tiền thuế đã gồm phí", [4_650 * M, 4_650_000, 350 * M, "4"], past),
  beside(
    ["Giá bán", AROUND_FIVE],
    ["Số tiền thuế đã gồm phí", [...times(5, "4"), 4_650 * M]],
    past,
  ),
  beside(
    ["Giá bán", AROUND_FIVE],
    ["Giá chốt (tỷ)", ["4,6", "4,65", "4,75", "5150", "4950", "4,6"]],
    past,
  ),
  beside(
    ["Giá bán", [...AROUND_FIVE.slice(0, 4), "#N/A", "#N/A", "#N/A", "#N/A"]],
    ["Giá chốt (ĐVT: tỷ)", ["4,6", "4,65", "4,75", "6550", "4,95", "4,6", "5,15", "6550"]],
    past,
  ),
]).concat([
  beside(["Giá", times(6, "4.650,000")], ["Giá chốt", times(6, "4,7")], "Dong"),
  alone("Đơn giá", [...times(5, 46_500 * M), "4,65 tỷ"], "Dong"),
]);
const files = () => [...drawFiles(), ...SLIPPED];

// ---- Reading them -----------------------------------------------------------------------------------------------------

const SPELLINGS = { plain: "", dots: ".", commas: "," } as const;
type Spelling = keyof typeof SPELLINGS;
const spell = (cell: Cell, mark: string) =>
  typeof cell === "number" ? String(cell).replace(/\B(?=(\d{3})+(?!\d))/g, mark) : cell;

/** Every cell of the file, row by row, as tests/support/doc-gia.ts writes an answer. */
function readFile_({ prices, rows, run }: FileOfPrices, markAt: (i: number) => string): string[][] {
  let i = 0;
  const typed = rows.map((row) => row.map((c) => spell(c, markAt(i++))));
  const t = markFile(prices, typed, run);
  return typed.map((row, r) => row.map((_, c) => shown(t, r, c + 1).replaceAll(" ", "_")));
}
const readIn = (file: FileOfPrices, spelling: Spelling) =>
  readFile_(file, () => SPELLINGS[spelling]);
const lineOf = (cells: readonly (readonly string[])[]) => cells.map((r) => r.join(" ")).join(" ; ");

const SNAPSHOT = join(__dirname, "fixtures/nhap-excel/cot-gia-hieu-phay-nghin/truoc.json");
/** One line for each file: its answers in each spelling, once when the three are the same. */
const snapshotNow = () =>
  files().map((file) => {
    const lines = (Object.keys(SPELLINGS) as Spelling[]).map((s) => lineOf(readIn(file, s)));
    return new Set(lines).size === 1 ? lines[0]! : lines.join(" | ");
  });
const splitLine = (line: string): Record<Spelling, string[][]> => {
  const [plain, dots = plain, commas = plain] = line
    .split(" | ")
    .map((l) => l.split(" ; ").map((r) => r.split(" ")));
  return { plain: plain!, dots: dots!, commas: commas! };
};

// ---- What the contract lets change ------------------------------------------------------------------------------------

const isAsked = (answer: string) => !/^×?[\d.e+-]+(?:ty|tr)$/.test(answer);
/** An empty cell reads as a price of nothing: it is no price to compare with. */
const isWritten = (answer: string) => !isAsked(answer) && answer !== "0tr";
const priceOf = (answer: string) => {
  const n = Number(answer.replace(/^×|ty$|tr$/g, ""));
  return answer.endsWith("ty") ? n * 1e9 : n * 1e6;
};
const middleOf = (values: readonly number[]): number | null => {
  if (values.length === 0) return null;
  const s = values.toSorted((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
};
/** «4.650,000» and «4,650.000» are 4650000 typed with both marks: such a cell is held to the one typed with dots. */
const BOTH_MARKS: readonly Cell[] = ["4.650,000", "4,650.000"];
const withDots = (file: FileOfPrices): FileOfPrices => ({
  ...file,
  rows: file.rows.map((r) => r.map((c) => (BOTH_MARKS.includes(c) ? 4_650_000 : c))),
});
const isPromised = ({ run }: FileOfPrices, header: string) =>
  PLAIN.includes(header) && run.past !== undefined && run.past !== "Dong";

/** The name of a change of a cell under a plain header with a remembered unit; null when the contract has none for it. */
function changeOf(
  { prices, rows, run }: FileOfPrices,
  [r, c]: readonly [number, number],
  [was, is]: readonly [string, string],
): string | null {
  const cell = rows[r]![c]!;
  const isSmall = typeof cell === "string" && /^\d+(?:[.,]\d+)?$/.test(cell);
  const askingAt = prices.findIndex(([, target]) => target === LIST);
  // «Giá chào ghi đủ đồng»: most of its cells are numbers from a million.
  const isBesideFull =
    prices[c]![1] === CLOSE &&
    askingAt >= 0 &&
    rows.filter((row) => typeof row[askingAt] === "number").length * 2 > rows.length;
  const upTo = run.past === "MillionPerSqm" ? 500 * M : 100 * M;
  if (isAsked(was) && !isAsked(is)) {
    if (typeof cell === "number" && cell > 500 * M && run.past === "MillionPerSqm") return "AC-3";
    if (isSmall && isBesideFull && run.past !== "Billion") return "AC-8";
    return was === "xa" ? "AC-4" : null;
  }
  if (!isAsked(is)) return null; // From one price to another: never.
  if (typeof cell === "number" && cell <= upTo)
    return run.past === "MillionPerSqm" ? "AC-3" : "AC-2";
  if (isSmall && isBesideFull) return "AC-8";
  // Only the reason differs, or a price now stands far from the others.
  return isAsked(was) ? "reason" : is === "xa" ? "far" : null;
}

/**
 * The two kinds of cells row gia-chua-ro-don-vi asks about since, opened by the owner at its scope gate (2026-12-26): one
 * typed with both marks, and a lone price in full on a first import. Such a cell may only go from written to asked.
 */
function isAskedSince(
  { prices, rows, run }: FileOfPrices,
  [r, c]: readonly [number, number],
  spelling: Spelling,
  now: readonly (readonly string[])[],
): boolean {
  const cells = rows.map((row) => spell(row[c]!, SPELLINGS[spelling]));
  const kind = askedByUnit(
    { header: prices[c]![0], run, cells },
    r,
    now.map((row) => row[c]!),
  );
  return now[r]![c] === "hỏi" && (kind === "two marks" || kind === "lone price in full");
}

describe("whole columns before this row and after it (E2, E2b)", () => {
  it.runIf(process.env["GHI_ANH_CHUP"] === "1")("take the snapshot on the base commit", () => {
    mkdirSync(dirname(SNAPSHOT), { recursive: true });
    writeFileSync(SNAPSHOT, `${JSON.stringify(snapshotNow(), null, 2)}\n`);
  });

  it("a cell changes only as the contract says, and is written only near the asking prices", () => {
    expect(existsSync(SNAPSHOT), "no snapshot of the base commit").toBe(true);
    const before = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as string[];
    const all = files();
    expect(before.length).toBe(all.length);
    const changes: Record<string, number> = {};
    const outside: Record<string, number> = {};
    all.forEach((file, k) => {
      const was = splitLine(before[k]!);
      const dots = readIn(file, "dots");
      const askingAt = file.prices.findIndex(([, target]) => target === LIST);
      const where = `${JSON.stringify(file.run)} ${JSON.stringify(file.prices.map(([h, t]) => `${h}→${t.slice(8)}`))} ${JSON.stringify(file.rows)}`;
      for (const spelling of Object.keys(SPELLINGS) as Spelling[]) {
        const now = spelling === "dots" ? dots : readIn(file, spelling);
        // The asking prices that are read; when their header asks about every one, those typed past 100 million.
        const asking = now.map((row) => row[askingAt] ?? "");
        const middle =
          middleOf(asking.flatMap((a) => (isWritten(a) ? [priceOf(a)] : []))) ??
          middleOf(
            file.rows.flatMap((row) => {
              const typed = row[askingAt];
              return typeof typed === "number" && typed > 100 * M ? [typed] : [];
            }),
          );
        now.forEach((row, r) =>
          row.forEach((is, c) => {
            const [header] = file.prices[c]!;
            const old = was[spelling][r]![c]!;
            const cell = `${spell(file.rows[r]![c]!, SPELLINGS[spelling])} (${old} → ${is}) in ${where}`;
            if (!isPromised(file, header)) {
              outside[header] = (outside[header] ?? 0) + 1;
              const what =
                IN_DOUBT.includes(header) && !isAsked(is)
                  ? "a header in doubt is now written"
                  : SAYS_UNIT.includes(header)
                    ? "a column that says its unit changed"
                    : "a column outside the promise changed";
              const isOpened = isWritten(old) && isAskedSince(file, [r, c], spelling, now);
              if (is !== old && !isOpened) expect.soft(is, `${what}: ${header} ${cell}`).toBe(old);
              return;
            }
            // A column with commas is held to the one with dots, and that one to what it was.
            if (is !== dots[r]![c])
              expect.soft(is, `two spellings read apart: ${cell}`).toBe(dots[r]![c]);
            if (spelling === "commas" || is === old) return;
            // Only the cell itself is let off: the others of its column are held to what they were.
            if (BOTH_MARKS.includes(file.rows[r]![c]!)) return;
            const change = changeOf(file, [r, c], [old, is]);
            if (change === null)
              expect
                .soft(
                  is,
                  `${isAsked(old) ? "an asked cell is now written" : "a price changed"}: ${cell}`,
                )
                .toBe(old);
            else
              changes[
                `${change} ${isAsked(old) ? "asked" : "written"}→${isAsked(is) ? "asked" : "written"}`
              ] =
                (changes[
                  `${change} ${isAsked(old) ? "asked" : "written"}→${isAsked(is) ? "asked" : "written"}`
                ] ?? 0) + 1;
            // With an asking column nothing can be read of, no price is known to be near.
            const isFar =
              !isAsked(is) &&
              (middle === null
                ? askingAt >= 0
                : priceOf(is) > 5 * middle || priceOf(is) * 5 < middle);
            if (isAsked(old) && (old === "xa" || change === "AC-8") && isFar)
              expect
                .soft(is, `a price far from the asking prices is now written: ${cell}`)
                .toBe(old);
          }),
        );
      }
    });
    process.stdout.write(`changed cells by criterion: ${JSON.stringify(changes)}\n`);
    process.stdout.write(`cells outside the promise: ${JSON.stringify(outside)}\n`);
    // A limit moved leaves cells as they were, which the checks above cannot see, so the counts are held too.
    expect(changes, "how many cells each criterion changes").toEqual({
      "AC-2 written→asked": 788,
      "AC-2 asked→asked": 334,
      "AC-3 written→asked": 634,
      "AC-3 asked→asked": 222,
      "AC-3 asked→written": 560,
      "AC-4 asked→written": 10,
      "AC-8 written→asked": 96,
      "AC-8 asked→asked": 488,
      "AC-8 asked→written": 132,
      "far written→asked": 114,
      "reason asked→asked": 66,
    });
    // Each group of AC-5 has columns to be wrong in.
    for (const header of [...IN_DOUBT, ...SAYS_UNIT, ...OTHERS, ...PLAIN])
      expect
        .soft(outside[header] ?? 0, `no column swept outside the promise: ${header}`)
        .toBeGreaterThan(0);
  });

  it("a column of mixed spellings reads as the same column with dots", () => {
    const marks = [",", ".", ""];
    for (const file of files()) {
      if (!file.prices.some(([header]) => isPromised(file, header))) continue;
      const dots = readIn(withDots(file), "dots");
      const mixed = readFile_(file, (i) => marks[i % 3]!);
      mixed.forEach((row, r) =>
        row.forEach((is, c) => {
          // One typed with both marks is asked since row gia-chua-ro-don-vi, whatever the one with dots reads as.
          if (BOTH_MARKS.includes(file.rows[r]![c]!)) {
            expect
              .soft(isAsked(is), `a cell with both marks is written: ${JSON.stringify(file)}`)
              .toBe(true);
            return;
          }
          if (isPromised(file, file.prices[c]![0]) && is !== dots[r]![c])
            expect
              .soft(
                is,
                `two spellings read apart: ${String(file.rows[r]![c])} in ${JSON.stringify(file)}`,
              )
              .toBe(dots[r]![c]);
        }),
      );
    }
  });

  it("the cells a draft wrote are still asked", () => {
    const closing = (cells: readonly Cell[], asking: readonly Cell[]) =>
      readIn(beside(["Giá bán", asking], ["Giá chốt", cells], "Million"), "dots")
        .map((row) => row[1])
        .join(" ");
    expect(
      closing([...times(6, "75"), ...times(5, "1,2 tỷ")], [9_800 * M, 9_900 * M, 10_000 * M]),
      "a price far from the asking prices is now written: 1,2 tỷ",
    ).toBe([...times(6, "hỏi"), ...times(5, "xa")].join(" "));
    for (const spelling of Object.keys(SPELLINGS) as Spelling[])
      expect
        .soft(
          readIn(
            alone("Giá", ["46500", 4_700_000, 4_650_000, 4_650_000], "Million"),
            spelling,
          )[0]![0],
          "an asked cell is now written: 46500",
        )
        .toBe("hỏi");
  });
});

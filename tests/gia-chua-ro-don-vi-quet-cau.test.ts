// Row gia-chua-ro-don-vi (AC-10): the one question of a price column over a grid of columns, in four orders of the
// column's button and the answers for the far prices. The columns «Giá» are taken densely, one in 61 of the others. The
// walk of gia-chua-ro-don-vi-cau-chung goes further from each column. What a price must be is reckoned here, never by the
// code that answers.
import { describe, expect, it } from "vitest";

import { valueKey, type Choices } from "@/modules/imports";
import { pressAll, priceQuestionsOf, type CountedUnit } from "@/modules/imports/price-question";

import { mark, type Run } from "./support/doc-gia";

type Values = Choices["values"];
const HEADERS = ["Giá", "Giá thuê", "Giá (triệu)", "Giá (tỷ)", "Giá lạ"];
const TARGETS = ["Listing.listPrice", "Listing.closePrice"] as const;
const RUNS: readonly Run[] = [
  {},
  { person: "Million" },
  { person: "Billion" },
  { person: "Dong" },
  { past: "Million" },
  { past: "Billion" },
];
const SETTLED = ["4650", "4660", "4670", "4680", "4690"];
/** The prices that need no answer once a unit is said, and the ones that ask for theirs. */
const NEAR: readonly (readonly [plain: readonly string[], asking: readonly number[]])[] = [
  [[], [3000, 3100, 3200]],
  [[], [3000, 3100, 3200, 3300, 3400]],
  [[], [4650, 4700, 5200, 8000]],
  [[], [8000]],
  [SETTLED, [4600]],
  [SETTLED, [4600, 4700]],
  [SETTLED, [4600, 4700, 4800]],
  [
    [...SETTLED, "4710", "4720", "4730"],
    [4600, 4700],
  ],
];
const FAR: readonly (readonly number[])[] = [
  [],
  [25000],
  [80000],
  [80000, 85000],
  [40000, 41000, 42000],
  [90000, 91000, 92000, 93000, 94000, 95000],
];
const MARKS = ["", ".", ","];
const ORDERS = [
  ["own", "press"],
  ["press", "own"],
  ["own", "press", "press"],
  ["press", "own", "press"],
] as const;
const UNITS: readonly CountedUnit[] = ["Billion", "Million"];
const other = (unit: CountedUnit): CountedUnit => (unit === "Billion" ? "Million" : "Billion");

const spell = (n: number, how: string) => String(n).replace(/\B(?=(\d{3})+$)/g, how);
const digits = (raw: string) => Number(raw.replace(/\D/g, ""));
/** «8,000» is 8 million or 8 billion: thousands of đồng, or millions. */
const worth = (raw: string, unit: CountedUnit) =>
  digits(raw) * (unit === "Million" ? 1_000 : 1_000_000);

const RULES = {
  wrong: "a price is not what was last said of it",
  silent: "a price nobody answered changed",
  open: "an answered price still asks",
  stuck: "a price of the column's answer has no question left",
  group: "the column's question moved to other prices",
  grew: "a question came up after the prices were answered one by one",
} as const;

interface Column {
  header: string;
  run: Run;
  cells: readonly string[];
  far: readonly string[];
}

/** The columns of the grid: those headed «Giá» densely, one in 61 of the rest. Without a far price some come up thrice. */
function columnsOf(): Column[] {
  const kept: Column[] = [];
  let at = 0;
  for (const header of HEADERS)
    for (const target of TARGETS)
      for (const run of RUNS)
        for (const [plain, asking] of NEAR)
          for (const far of FAR)
            for (const near of MARKS)
              for (const wide of MARKS)
                for (const more of [[], ["9,5 tỷ"]]) {
                  const apart = far.map((n) => spell(n, wide));
                  const cells = [...plain, ...asking.map((n) => spell(n, near)), ...apart, ...more];
                  if (new Set(cells).size !== cells.length) continue;
                  at += 1;
                  const isPlain = header === "Giá" && target === TARGETS[0] && more.length === 0;
                  const every = isPlain ? (plain.length > 0 ? 1 : 7) : 61;
                  if (at % every === 0)
                    kept.push({ header, run: { ...run, target }, cells, far: apart });
                }
  return kept;
}

interface Reading {
  prices: (number | null)[];
  question: ReturnType<typeof priceQuestionsOf>[number] | undefined;
}

/** What the column says under some answers. The same answers come back in many orders, so each is read once. */
function readerOf({ header, run, cells }: Column): (values: Values) => Reading {
  const rows = cells.map((c, i) => [`A${i}`, c]);
  const known = new Map<string, Reading>();
  return (values) => {
    const key = JSON.stringify(Object.entries(values).sort(([a], [b]) => (a < b ? -1 : 1)));
    const before = known.get(key);
    if (before) return before;
    const marked = mark(header, cells, { ...run, values });
    const now: Reading = {
      prices: marked.cells.map(([, c]) => (c!.mark === "ask" ? null : Number(c!.value))),
      question: priceQuestionsOf(marked, rows, { values })[0],
    };
    known.set(key, now);
    return now;
  };
}

/** One order of answers on one column: which rules it breaks, and how many times a button had prices to answer. */
function brokenBy(
  { cells, far }: Column,
  read: (values: Values) => Reading,
  order: (typeof ORDERS)[number],
  word: string,
  first: CountedUnit,
  some: number,
): { rules: (keyof typeof RULES)[]; pressed: number } {
  const names = (q: Reading["question"]) => q?.texts.map((t) => t.raw).join(" ; ");
  const start = read({});
  const broken = new Set<keyof typeof RULES>();
  const mine = new Map<string, number>();
  const shared = new Set<string>();
  let values: Values = {};
  let unit = first;
  let said: CountedUnit | null = null;
  let pressed = 0;
  for (const step of order) {
    const now = read(values);
    if (step === "own") {
      for (const raw of far.slice(0, some)) {
        if (now.prices[cells.indexOf(raw)] !== null && !shared.has(raw)) continue;
        const value = `${digits(raw) / 1000} ${word}`;
        values = { ...values, [valueKey(1, raw)]: { value, raw, remember: false } };
        mine.set(raw, worth(raw, word === "tỷ" ? "Billion" : "Million"));
      }
      continue;
    }
    const { question: q } = now;
    if (q && !start.question) broken.add("grew");
    if (q && start.question && names(q) !== names(start.question)) broken.add("group");
    const held = [...shared].filter((raw) => !mine.has(raw));
    if (held.some((raw) => !q?.texts.some((t) => t.raw === raw))) broken.add("stuck");
    // A press that changes nothing was a press all the same: the prices it answered before must follow it.
    if (q) {
      pressed += 1;
      for (const t of q.texts) if (!t.isOwn) shared.add(t.raw);
      values = pressAll(values, q, unit);
      said = unit;
    }
    unit = other(unit);
  }
  const end = read(values).prices;
  cells.forEach((raw, i) => {
    const want = mine.get(raw) ?? (shared.has(raw) ? worth(raw, said!) : undefined);
    if (want === undefined) {
      if (end[i] !== start.prices[i]) broken.add("silent");
    } else if (end[i] === null) broken.add("open");
    else if (end[i] !== want) broken.add("wrong");
  });
  return { rules: [...broken], pressed };
}

describe("the one question of a price column, over a grid of columns (AC-10)", () => {
  // Reading the columns is what takes the time, so the grid is taken in four parts, none near the time a test may take.
  const PARTS = 4;
  const columns = columnsOf();

  it("is as large as it was measured", () => {
    expect(columns.length).toBe(2288);
  });

  it.each(Array.from({ length: PARTS }, (_, part) => part + 1))(
    "writes what was last said of each price, and keeps asking about the same ones: part %i",
    (part) => {
      const broken: Partial<Record<keyof typeof RULES, string>> = {};
      const count: Partial<Record<keyof typeof RULES, number>> = {};
      const mine = columns.filter((_, i) => i % PARTS === part - 1);
      let runs = 0;
      let presses = 0;
      for (const column of mine) {
        const read = readerOf(column);
        for (const word of ["tỷ", "triệu"])
          for (const unit of UNITS)
            for (const order of ORDERS)
              for (const some of new Set([column.far.length, Math.min(1, column.far.length)])) {
                runs += 1;
                const { rules, pressed } = brokenBy(column, read, order, word, unit, some);
                presses += pressed;
                for (const rule of rules) {
                  count[rule] = (count[rule] ?? 0) + 1;
                  broken[rule] ??=
                    `${column.header} ${JSON.stringify(column.run)}: ${column.cells.join(" ; ")} · ${order.join(", ")} · ${unit}`;
                }
              }
      }
      console.info(
        `grid ${part}/${PARTS}: ${mine.length} columns, ${runs} runs, ${presses} presses, broken ${JSON.stringify(count)}`,
      );
      // A grid without a question breaks no rule either.
      expect.soft(presses, "the question was hardly asked").toBeGreaterThan(runs);
      for (const rule of Object.keys(RULES) as (keyof typeof RULES)[])
        expect.soft(broken[rule], RULES[rule]).toBeUndefined();
    },
  );
});

// Row gia-chua-ro-don-vi: a price the machine cannot read for sure is asked, never written. The reading of a typed price
// (AC-1, AC-2) and of the price column of an import (AC-4 to AC-9), by the real road of each. Made-up numbers only.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  aboutOf,
  answered,
  markTable,
  matchColumns,
  NO_CHOICES,
  settledOf,
  type Choices,
  type PriceUnit,
} from "@/modules/imports";
import { answerAll, answerFor, priceQuestionsOf } from "@/modules/imports/price-question";
import { readPrice } from "@/modules/listings";

import {
  BASE,
  column,
  HEADER_UNIT,
  isTwoMarks,
  LAYER,
  mark,
  markFile,
  shown,
  typedPrices,
  type Run,
} from "./support/doc-gia";

const LIST = "Listing.listPrice";
const CLOSE = "Listing.closePrice";
const TARGETS = [LIST, CLOSE] as const;
const UNITS: readonly PriceUnit[] = ["Billion", "Million", "Dong", "MillionPerSqm"];

/** The column after a person picked a unit in the block, while an earlier import was read in `past`. */
function picked(header: string, cells: readonly string[], unit: PriceUnit, past?: PriceUnit) {
  const rows = cells.map((c, i) => [`A1-${String(i + 1).padStart(2, "0")}`, c]);
  const headers = [HEADER_UNIT, header];
  const choices = { ...NO_CHOICES, columns: { 1: { target: { standard: LIST as typeof LIST } } } };
  const table = {
    columns: matchColumns(headers, LAYER, choices, rows),
    rows,
    units: new Map(),
    names: { projects: [], complexes: [], areas: [] },
  };
  const origin = { fileName: "a.xlsx", sheets: [] };
  const contexts = past
    ? [{ scope: "file" as const, priceUnit: past, source: "work-area" as const }]
    : [];
  const { lines } = aboutOf({ origin, contexts }, table);
  const about = aboutOf(
    { origin, contexts: settledOf(answered(lines, { priceUnit: { priceUnit: unit } })) },
    table,
  );
  const t = markTable({ headers, rows }, { ...BASE, about }, choices);
  return cells.map((_, i) => shown(t, i)).join(" ");
}

const MIXED = [
  "4.650.000,500",
  "4,650,000.500",
  "465.000,500",
  "465,000.500",
  "4.650,000",
  "4,650.000",
];
const withDong = (cells: readonly string[]) => cells.flatMap((c) => [c, `${c} đ`, `${c} VND`]);

/** What the block «Tệp này nói về đâu?» says of the unit of the file, with no answer yet. */
function unitProposed(header: string, cells: readonly string[], past?: PriceUnit) {
  const rows = cells.map((c, i) => [`A1-${String(i + 1).padStart(2, "0")}`, c]);
  const choices = { ...NO_CHOICES, columns: { 1: { target: { standard: LIST as typeof LIST } } } };
  const about = aboutOf(
    {
      origin: { fileName: "a.xlsx", sheets: [] },
      ...(past
        ? { contexts: [{ scope: "file" as const, priceUnit: past, source: "work-area" as const }] }
        : {}),
    },
    {
      columns: matchColumns([HEADER_UNIT, header], LAYER, choices, rows),
      rows,
      units: new Map(),
      names: { projects: [], complexes: [], areas: [] },
    },
  );
  return about.contexts.find((c) => c.priceUnit !== undefined)?.priceUnit ?? null;
}

describe("a typed price with two readings (AC-1, AC-2)", () => {
  it.each(withDong(MIXED))("«%s» is not read", (text) => {
    expect(readPrice(text), `a price with two readings was read: ${text}`).toEqual({ ok: false });
  });

  it.each([
    ["4,65 tỷ", 4_650_000_000],
    ["4.65 tỷ", 4_650_000_000],
    ["4 tỷ 650", 4_650_000_000],
    ["4ty65", 4_650_000_000],
    ["950 triệu", 950_000_000],
    ["4.650 triệu", 4_650_000_000],
    ["4,650 triệu", 4_650_000_000],
    ["4650000000", 4_650_000_000],
    ["4.650.000.000", 4_650_000_000],
    ["4,650,000,000", 4_650_000_000],
    ["4.650.000.000 đ", 4_650_000_000],
    ["4,650,000,000 VND", 4_650_000_000],
    ["4.650.000", 4_650_000],
    ["4,650,000", 4_650_000],
    ["4650000,5", 4_650_001],
    // A leading zero and a unit: not a number with two readings, by the words of the contract.
    ["0.500,000 triệu", 500_000_000_000],
  ])("«%s» reads as before", (text, value) => {
    expect(readPrice(text), `a price with one reading changed: ${text}`).toEqual({
      ok: true,
      value,
    });
  });

  it("changes only the texts with both marks, of 3,000 typed prices (AC-2)", () => {
    const before = JSON.parse(
      readFileSync(
        join(__dirname, "fixtures/nhap-excel/gia-chua-ro-don-vi/truoc-chuoi.json"),
        "utf8",
      ),
    ) as (number | null)[];
    const typed = typedPrices();
    expect(before.length).toBe(typed.length);
    let mixed = 0;
    typed.forEach((text, k) => {
      const read = readPrice(text);
      const now = read.ok ? read.value : null;
      if (isTwoMarks(text)) {
        if (before[k] !== null) mixed += 1;
        expect.soft(now, `a price with two readings was read: ${text}`).toBeNull();
      } else expect.soft(now, `a price with one reading changed: ${text}`).toBe(before[k]);
    });
    expect(mixed, "no text with both marks was read before").toBeGreaterThan(50);
    expect(before.filter((v) => v !== null).length).toBeGreaterThan(1000);
  });
});

describe("a cell with both marks in a price column (AC-4)", () => {
  const HEADERS = ["Giá", "Giá (đồng)", "Giá (triệu)", "Giá (tỷ)", "Giá thuê"];
  const SHAPES: readonly ((cell: string) => string[])[] = [
    (c) => [c],
    (c) => [c, "4,65", "4,7", "4,8", "5,2", "5,4"],
    (c) => [c, "4.650.000.000", "4.700.000.000", "4.800.000.000", "5.200.000.000", "5.400.000.000"],
  ];
  const RUNS: readonly Run[] = [
    {},
    ...UNITS.map((past) => ({ past })),
    ...UNITS.map((person) => ({ person })),
  ];

  it("is asked under every header, remembered unit and unit of the person", () => {
    const written: string[] = [];
    for (const target of TARGETS)
      for (const header of HEADERS)
        for (const run of RUNS)
          for (const shape of SHAPES)
            for (const cell of withDong(MIXED)) {
              const first = column(header, shape(cell), { ...run, target }).split(" ")[0]!;
              if (/ty$|tr$/.test(first))
                written.push(`${cell} under ${header} ${JSON.stringify(run)} → ${first}`);
            }
    expect(written.slice(0, 5), "a mixed cell was written").toEqual([]);
  });

  it("still counts when the other cells are compared", () => {
    // 46,5 is far from the middle only while the mixed cell stands among the prices.
    const cells = ["4.650.000,500", "4,65 tỷ", "4,7 tỷ", "4,8 tỷ", "46,5 tỷ"];
    expect(column("Giá", cells), "another cell changed").toBe("hỏi 4.65ty 4.7ty 4.8ty xa");
  });

  it("leaves every other cell as beside the same number with one mark", () => {
    for (const target of TARGETS)
      for (const header of HEADERS)
        for (const run of RUNS)
          for (const [cell, dots] of [
            ["4.650,000", "4.650.000"],
            ["465.000,500", "465.000.500"],
          ] as const)
            for (const shape of SHAPES.slice(1)) {
              const others = (first: string) =>
                column(header, shape(first), { ...run, target })
                  .split(" ")
                  .slice(1);
              expect
                .soft(others(cell), `another cell changed: ${header} ${JSON.stringify(run)}`)
                .toEqual(others(dots));
            }
  });

  it("is not answered by words with both marks", () => {
    const answer = (value: string) =>
      column("Giá", ["4.650.000,500"], { answers: { "4.650.000,500": value } });
    expect(answer("4.650.000,500")).toBe("hỏi");
    expect(answer("4,650,000.500")).toBe("hỏi");
    expect(answer("4,65 tỷ")).toBe("4.65ty");
  });
});

describe("a column of one comma group with no unit said (AC-5)", () => {
  const COLUMNS = [
    "8,000 ; 9,000 ; 12,000",
    "4,650",
    "4,650 ; 4,700 ; 5,200 ; 12,000 ; 9,900 ; 8,000",
  ];
  it.each(COLUMNS)("«%s» asks, as with dots", (text) => {
    const cells = text.split(" ; ");
    for (const target of TARGETS)
      for (const past of [undefined, "Dong"] as const) {
        const run: Run = { target, ...(past ? { past } : {}) };
        const got = column("Giá", cells, run);
        expect(got, "a comma price was written by a guess").toBe(cells.map(() => "hỏi").join(" "));
        expect(got).toBe(
          column(
            "Giá",
            cells.map((c) => c.replace(",", ".")),
            run,
          ),
        );
      }
  });

  it("reads as the same column with dots beside prices that say their unit", () => {
    const said = ["4,8 tỷ", "4,9 tỷ", "5 tỷ"];
    expect(column("Giá", [...said, "4,650", "4,700"])).toBe(
      column("Giá", [...said, "4.650", "4.700"]),
    );
  });

  it("proposes no unit for the file", () => {
    for (const past of [undefined, "Dong"] as const)
      expect(unitProposed("Giá", ["8,000", "9,000", "12,000"], past), "a unit was proposed").toBe(
        past ?? null,
      );
    expect(unitProposed("Giá", ["4,65", "4,7", "5,2"])).toBe("Billion");
  });

  it("writes no price in full that was asked while the commas counted as billions", () => {
    const cells = ["46,500", "4,650", "4,650", "4.650.000"];
    for (const past of [undefined, "Dong"] as const)
      expect(column("Giá", cells, past ? { past } : {}), "an asked cell is now written").toBe(
        "hỏi hỏi hỏi hỏi",
      );
    const far = ["46,500", "120.000.000", "46,500", "4,8 tỷ", "46,500", "4650000"];
    expect(column("Giá", far), "an asked cell is now written").toBe("hỏi xa hỏi xa hỏi hỏi");
  });

  it("stays as before where a unit is remembered, also behind a header that says its own", () => {
    for (const past of ["Million", "Billion", "MillionPerSqm"] as const) {
      const t = markFile(
        [
          ["Giá (tỷ)", LIST],
          ["Giá chốt", CLOSE],
        ],
        Array.from({ length: 5 }, () => ["4,7", "4,700"]),
        { past },
      );
      expect(shown(t, 0, 2), `the earlier unit was forgotten: ${past}`).toBe("4.7ty");
    }
  });

  it("stays as before where another small number says billions, or the header does", () => {
    expect(column("Giá", ["4,650", "4,700", "5,2"])).toBe("4.65ty 4.7ty 5.2ty");
    expect(column("Giá chốt (tỷ)", ["4,650", "4,700"], { target: CLOSE })).toBe("4.65ty 4.7ty");
  });
});

describe("a lone number in full among cells that ask (AC-6)", () => {
  const SMALL = ["4650", "4700", "4800", "5200", "5400"];
  it.each(["4650000", "4.650.000", "4,650,000"])("«%s» asks on a first import", (full) => {
    for (const target of TARGETS)
      expect(column("Giá", [...SMALL, full], { target }), `${full} was written by a guess`).toBe(
        "hỏi hỏi hỏi hỏi hỏi hỏi",
      );
  });

  it("is written where đồng is remembered, picked or in the header", () => {
    for (const full of ["4650000", "4.650.000", "4,650,000"]) {
      const last = (header: string, run: Run) =>
        column(header, [...SMALL, full], run)
          .split(" ")
          .at(-1);
      expect(last("Giá", { past: "Dong" })).toBe("4.65tr");
      expect(last("Giá", { person: "Dong" })).toBe("4.65tr");
      expect(last("Giá (đồng)", {})).toBe("4.65tr");
    }
  });

  it("is written when half of the cells ask, past 100 million, and under a rent header", () => {
    const last = (header: string, cells: readonly string[]) =>
      column(header, cells).split(" ").at(-1);
    expect(last("Giá", ["4650", "4700", "4.700.000", "4.650.000"]), "asked at exactly half").toBe(
      "4.65tr",
    );
    expect(last("Giá", [...SMALL, "100.000.000"])).toBe("hỏi");
    expect(last("Giá", [...SMALL, "100.000.001"])).toBe("100.000001tr");
    expect(last("Giá thuê", ["8000", "9000", "12000", "4.650.000"])).toBe("4.65tr");
  });
});

describe("a comma group where the person said millions or billions (AC-7, AC-8)", () => {
  const cells = ["4,650", "4,700", "5,200"];
  it("asks under «Triệu đồng», in both price columns", () => {
    for (const target of TARGETS)
      expect(
        column("Giá", cells, { person: "Million", target }),
        "a price a thousand times too low was written",
      ).toBe("hỏi hỏi hỏi");
  });
  it("asks whatever unit an earlier import left", () => {
    for (const past of [undefined, ...UNITS])
      expect(
        picked("Giá", cells, "Million", past),
        `a price a thousand times too low was written after ${past}`,
      ).toBe("hỏi hỏi hỏi");
  });
  it("leaves the other spellings under «Triệu đồng»", () => {
    const one = (header: string, cell: string) => column(header, [cell], { person: "Million" });
    expect([one("Giá", "4650"), one("Giá", "4.650"), one("Giá", "4,65")]).toEqual([
      "4.65ty",
      "4.65ty",
      "4.65tr",
    ]);
    expect(one("Giá thuê", "8,000")).toBe("8tr");
    expect(one("Giá (tỷ)", "8,000")).toBe("8tr");
  });
  it("is written under «Tỷ đồng»", () => {
    for (const spelled of [cells, cells.map((c) => c.replace(",", "."))])
      expect(
        column("Giá", spelled, { person: "Billion" }),
        "asked after the person said billions",
      ).toBe("4.65ty 4.7ty 5.2ty");
  });
});

describe("one answer for a whole column of prices (AC-10)", () => {
  /** The questions of a column under the answers given so far. */
  const ask = (
    cells: readonly string[],
    values: Choices["values"] = {},
    run: Run = {},
    header = "Giá",
  ) => {
    const answers = Object.fromEntries(
      cells.flatMap((c) => {
        const said = values[`1|${c.toLowerCase()}`]?.value;
        return said ? [[c, said]] : [];
      }),
    );
    const marked = mark(header, cells, { ...run, answers });
    const rows = cells.map((c, i) => [`A1-${String(i + 1).padStart(2, "0")}`, c]);
    return priceQuestionsOf(marked, rows, { ...NO_CHOICES, values });
  };
  /** Presses a button of the column's question, then reads the column. */
  const press = (
    cells: readonly string[],
    unit: "Million" | "Billion",
    values: Choices["values"] = {},
    run: Run = {},
  ) => {
    const [q] = ask(cells, values, run);
    const next = { ...values, ...answerAll(q!, unit, values) };
    return { next, read: read(cells, next, run) };
  };
  const read = (cells: readonly string[], values: Choices["values"], run: Run = {}) =>
    column("Giá", cells, {
      ...run,
      answers: Object.fromEntries(
        cells.flatMap((c) => {
          const said = values[`1|${c.toLowerCase()}`]?.value;
          return said ? [[c, said]] : [];
        }),
      ),
    });
  const SIX = ["8,000", "4.650", "12000", "9,500", "8,000", "10.250", "7655"];

  it("names the first cell, the count and the lowest and highest price", () => {
    expect(ask(SIX)).toMatchObject([
      { column: 1, first: "8,000", cells: 7, low: "4.650", high: "12000", chosen: null },
    ]);
  });

  it("settles every cell with either button, and can be changed", () => {
    const low = press(SIX, "Million");
    expect(low.read, "a cell of the column still asks").toBe(
      "8tr 4.65tr 12tr 9.5tr 8tr 10.25tr 7.655tr",
    );
    expect(ask(SIX, low.next)).toMatchObject([{ cells: 7, chosen: "Million" }]);
    const high = press(SIX, "Billion", low.next);
    expect(high.read).toBe("8ty 4.65ty 12ty 9.5ty 8ty 10.25ty 7.655ty");
    expect(ask(SIX, high.next)).toMatchObject([{ chosen: "Billion" }]);
  });

  it("answers with words the price reader reads as that price, for every thousand up to a million", () => {
    const wrong: string[] = [];
    for (let n = 1000; n < 1_000_000; n += 37)
      for (const [unit, times] of [
        ["Million", 1e3],
        ["Billion", 1e6],
      ] as const) {
        const got = readPrice(answerFor(String(n), unit));
        if (!got.ok || got.value !== n * times)
          wrong.push(`${n} ${unit} → ${answerFor(String(n), unit)}`);
      }
    expect(wrong, "an answer reads as another price").toEqual([]);
  });

  it("reaches no mixed cell, no price in full and no price past five times the middle", () => {
    const cells = [...SIX, "4.650,000", "4.650.000", "80,000"];
    const [q] = ask(cells);
    expect(q!.keys, "an answer reached a cell outside the group").toEqual(ask(SIX)[0]!.keys);
    // Near enough to the middle to pass for one of them: only its two marks keep it out.
    expect(
      ask(["650,000", "700.000", "800,000", "1.200,000"])[0]!.keys,
      "an answer reached a cell outside the group",
    ).toEqual(["1|650,000", "1|700.000", "1|800,000"]);
    // 8,000 is the middle: 40,000 is five times it, 1,600 a fifth of it.
    const edge = ["8,000", "8,000", "8,000", "40,000", "1,600", "40,001", "1,599"];
    expect(ask(edge)[0]!.keys).toEqual(["1|8,000", "1|40,000", "1|1,600"]);
  });

  it("keeps the answer given for one price, whichever button is pressed after it", () => {
    const cells = ["4,650", "8,000", "5,200"];
    const all = press(cells, "Billion").next;
    const one: Choices["values"] = {
      ...all,
      "1|8,000": { value: "8 triệu", remember: false, raw: "8,000" },
    };
    expect(read(cells, one)).toBe("4.65ty 8tr 5.2ty");
    expect(ask(cells, one)).toMatchObject([{ cells: 3, chosen: "Billion" }]);
    const low = press(cells, "Million", one);
    expect(low.read).toBe("4.65tr 8tr 5.2tr");
    expect(press(cells, "Billion", low.next).read, "an answer for one price was lost").toBe(
      "4.65ty 8tr 5.2ty",
    );
  });

  it("gives way to a unit picked for the file afterwards", () => {
    const cells = ["4,650", "8,000", "5,200"];
    expect(read(cells, press(cells, "Million").next, { person: "Billion" })).toBe(
      "4.65ty 8ty 5.2ty",
    );
  });

  it("is not asked where the numbers are prices per square metre, answered or not", () => {
    const perSqm = "a price per square metre was offered as the price of a home";
    for (const cells of [
      ["45.000", "52.000", "48.000"],
      ["45,000", "52,000", "48,000"],
    ]) {
      for (const header of ["Giá/m2", "Đơn giá/m2 (triệu)"])
        expect(ask(cells, {}, {}, header), `${perSqm}: ${header}`).toEqual([]);
      expect(ask(cells, {}, { person: "MillionPerSqm" }), `${perSqm}: picked`).toEqual([]);
      const own = Object.fromEntries(
        cells.map((raw) => [`1|${raw}`, { value: "4,65 tỷ", remember: false, raw }]),
      );
      expect(ask(cells, own, {}, "Giá/m2"), `${perSqm}: answered one by one`).toEqual([]);
    }
    expect(ask(["45.000", "52.000"], {}, { past: "MillionPerSqm" }), `${perSqm}: before`).toEqual(
      [],
    );
  });

  it("is not asked of dollars, and is asked of a rent", () => {
    for (const header of ["Giá USD", "Giá ($)"])
      expect(ask(["8.000", "9.000"], {}, {}, header), "dollars were counted in đồng").toEqual([]);
    expect(ask(["8.000", "9.000"], {}, {}, "Giá thuê")).toHaveLength(1);
  });

  it("covers an own answer nobody can read, and no other", () => {
    const cells = ["8,000", "9,000", "9,500"];
    const typed: Choices["values"] = {
      "1|9,500": { value: "9 trieu ruoi", remember: false, raw: "9,500" },
    };
    expect(press(cells, "Million", typed).read, "a cell of the column still asks").toBe(
      "8tr 9tr 9.5tr",
    );
    const mixed: Choices["values"] = {
      "1|9,500": { value: "4.650,000 tỷ", remember: false, raw: "9,500" },
    };
    expect(press(cells, "Million", mixed).read, "a cell of the column still asks").toBe(
      "8tr 9tr 9.5tr",
    );
  });

  it("is not asked for one text, nor for a column that asks nothing", () => {
    expect(ask(["8,000", "8,000"])).toEqual([]);
    expect(ask(["4,65", "4,7", "5,2"])).toEqual([]);
    expect(ask(["8,000", "4.650", "9,500"], {}, { person: "Billion" })).toEqual([]);
  });

  it("answers the closing prices apart, and is never remembered", () => {
    expect(Object.values(press(SIX, "Billion").next).every((v) => !v.remember)).toBe(true);
    const run: Run = { target: CLOSE };
    expect(ask(SIX, {}, run, "Giá chốt")).toHaveLength(1);
  });
});

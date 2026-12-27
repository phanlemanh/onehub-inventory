// Row gia-chua-ro-don-vi: a price the machine cannot read for sure is asked, never written. The reading of a typed price
// (AC-1, AC-2) and of the price column of an import (AC-4 to AC-9), by the real road of each. Made-up numbers only.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  aboutOf,
  answered,
  factsAt,
  markTable,
  matchColumns,
  NO_CHOICES,
  pricedByColumn,
  settledOf,
  type AboutLine,
  type Choices,
  type ImportContext,
  type MarkedTable,
  type PriceUnit,
} from "@/modules/imports";
import { isCommaGroup } from "@/modules/imports/cell-readers";
import { createImportsHandlers, type ImportsDeps } from "@/modules/imports/imports-http";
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

const SONG = { subdivisionKey: "mau-song" };
const SONG_NAME = "Khu đô thị Sông Mẫu";
/**
 * The column after a person picked a unit in the block, while an earlier import of the project the file is named after was
 * read in `past`. Sent as a context, `past` would leave the block no line to answer.
 */
function picked(
  header: string,
  cells: readonly string[],
  unit: PriceUnit,
  past?: PriceUnit,
  target: NonNullable<Run["target"]> = LIST,
) {
  const rows = cells.map((c, i) => [`A1-${String(i + 1).padStart(2, "0")}`, c]);
  const headers = [HEADER_UNIT, header];
  const choices: Choices = { ...NO_CHOICES, columns: { 1: { target: { standard: target } } } };
  const table = {
    columns: matchColumns(headers, LAYER, choices, rows),
    rows,
    units: new Map(),
    names: {
      projects: [{ source: "catalog" as const, ...SONG, name: SONG_NAME }],
      complexes: [],
      areas: [
        {
          project: SONG,
          subdivisionName: SONG_NAME,
          ...(past ? { priceUnit: past } : {}),
          lastUsedAt: "2026-12-20T00:00:00Z",
        },
      ],
    },
  };
  const origin = { fileName: `${SONG_NAME}.csv`, sheets: [] };
  const { lines } = aboutOf({ origin }, table);
  const guess = lines.find((l) => l.field === "priceUnit")!.contexts[0];
  expect(guess?.priceBefore ?? guess?.priceUnit, "the earlier unit never reached the block").toBe(
    past,
  );
  const about = aboutOf(
    { origin, contexts: settledOf(answered(lines, { priceUnit: { priceUnit: unit } })) },
    table,
  );
  const t = markTable({ headers, rows }, { ...BASE, about }, choices);
  expect(t.rows[0]!.context?.priceUnit, "the unit picked never reached the file").toBe(unit);
  return cells.map((_, i) => shown(t, i)).join(" ");
}

/** The column by the unit a person picks over the one an earlier import left, or by whichever of the two there is. */
const columnBy = (header: string, cells: readonly string[], { past, person, target }: Run) =>
  past && person
    ? picked(header, cells, person, past, target)
    : column(header, cells, {
        ...(past ? { past } : {}),
        ...(person ? { person } : {}),
        ...(target ? { target } : {}),
      });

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
    // The sixteen spellings of edit-rules.test.ts, each with the price it always had.
    ["4,65 tỷ", 4_650_000_000],
    ["4.65 tỷ", 4_650_000_000],
    ["4,65t", 4_650_000_000],
    ["4 tỷ 650", 4_650_000_000],
    ["4ty65", 4_650_000_000],
    ["4,655 tỷ", 4_655_000_000],
    ["950 triệu", 950_000_000],
    ["950tr", 950_000_000],
    ["950 tr", 950_000_000],
    ["4650000000", 4_650_000_000],
    ["4.650.000.000", 4_650_000_000],
    ["1,2 tỷ", 1_200_000_000],
    ["12 tỷ", 12_000_000_000],
    ["2,8 TỶ", 2_800_000_000],
    ["  3 tỷ  ", 3_000_000_000],
    ["1.500 triệu", 1_500_000_000],
    // One mark for the thousands, either of them, with «đ», «VND» or nothing.
    ["4.650 triệu", 4_650_000_000],
    ["4,650 triệu", 4_650_000_000],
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

  it.each(["", "abc", "12", "4,65", "-4 tỷ", "1001 tỷ", "4,65 tỷ 3 triệu 2", "tỷ"])(
    "«%s» is still no price",
    (text) => {
      expect(readPrice(text), `words that were no price became one: ${text}`).toEqual({
        ok: false,
      });
    },
  );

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
    // Both at once, every unit against every other: what the person picks stands over what was remembered.
    ...UNITS.flatMap((past) => UNITS.map((person) => ({ past, person }))),
  ];

  it("is asked under every header, remembered unit and unit of the person", () => {
    const written: Record<"alone" | "both", string[]> = { alone: [], both: [] };
    let read = 0;
    for (const target of TARGETS)
      for (const header of HEADERS)
        for (const run of RUNS)
          for (const shape of SHAPES)
            for (const cell of withDong(MIXED)) {
              read += 1;
              const first = columnBy(header, shape(cell), { ...run, target }).split(" ")[0]!;
              if (/ty$|tr$/.test(first))
                written["past" in run && "person" in run ? "both" : "alone"].push(
                  `${cell} under ${header} ${JSON.stringify(run)} → ${first}`,
                );
            }
    expect.soft(written.alone.slice(0, 5), "a mixed cell was written").toEqual([]);
    expect
      .soft(written.both.slice(0, 5), "a mixed cell was written under a unit picked over another")
      .toEqual([]);
    // Two columns, five headers, 25 ways the unit is said, three columns of cells, eighteen spellings.
    expect(read, "the matrix lost some of its cells").toBe(2 * 5 * 25 * 3 * 18);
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
                columnBy(header, shape(first), { ...run, target })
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

  it.each([
    "8,000 ; 8,500 ; 12.000,000",
    "4.650,000 ; 46,500 ; 46,500",
    "465.000,500 ; 4,650 ; 4,8 tỷ ; 4,650",
  ])("«%s» asks beside a cell with both marks, as with dots", (text) => {
    const cells = text.split(" ; ");
    const dots = cells.map((c) => (isTwoMarks(c) ? c.replace(",", ".") : c));
    for (const target of TARGETS)
      for (const past of [undefined, "Dong"] as const) {
        const run: Run = { target, ...(past ? { past } : {}) };
        const small = (read: string) => read.split(" ").filter((_, i) => isCommaGroup(cells[i]!));
        const got = small(column("Giá", cells, run));
        expect(new Set(got), "a cell with both marks let the commas say billions").toEqual(
          new Set(["hỏi"]),
        );
        expect(got).toEqual(small(column("Giá", dots, run)));
      }
  });

  it("proposes no unit for the file", () => {
    for (const past of [undefined, "Dong"] as const)
      expect(unitProposed("Giá", ["8,000", "9,000", "12,000"], past), "a unit was proposed").toBe(
        past ?? null,
      );
    expect(unitProposed("Giá", ["8,000", "8,500", "12.000,000"]), "a unit was proposed").toBeNull();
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

  it("keeps the đồng of an earlier file from the prices beside a column of commas (AC-9)", () => {
    const asking = ["4,650", "4,700", "8,000", "4,800"];
    const closing = ["4,65", "4,7", "5,2", "4.800.000"];
    const t = markFile(
      [
        ["Giá bán", LIST],
        ["Giá chốt", CLOSE],
      ],
      asking.map((a, i) => [a, closing[i]!]),
      { past: "Dong" },
    );
    const at = (col: number) => asking.map((_, i) => shown(t, i, col)).join(" ");
    expect(at(1)).toBe("hỏi hỏi hỏi hỏi");
    expect(at(2), "the đồng of an earlier file read the closing prices").toBe(
      "4.65ty 4.7ty 5.2ty hỏi",
    );
  });

  it("stays as before where another small number says billions, or the header does", () => {
    expect(column("Giá", ["4,650", "4,700", "5,2"])).toBe("4.65ty 4.7ty 5.2ty");
    // «1.250,5» has one reading, and in it the comma is a decimal mark.
    expect(column("Giá", ["1.250,5", "4,650", "4,700"])).toBe("hỏi 4.65ty 4.7ty");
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

  it("is written among closing prices alone where đồng is remembered, and beside asking prices with no unit", () => {
    const CELLS = ["4,650", "4,700", "4.650.000"];
    const ASKED = "a price in full was asked though đồng is remembered";
    expect(column("Giá chốt", CELLS, { target: CLOSE, past: "Dong" }), ASKED).toBe(
      "hỏi hỏi 4.65tr",
    );
    const beside = markFile(
      [
        ["Giá bán", LIST],
        ["Giá chốt", CLOSE],
      ],
      CELLS.map((c) => ["liên hệ", c]),
      { past: "Dong" },
    );
    expect(shown(beside, 2, 2), ASKED).toBe("4.65tr");
    const far = ["60.000.000.000", "12,000", "4,700", "8,000", "5.100.000.000"];
    expect(column("Giá chốt", far, { target: CLOSE, past: "Dong" }), ASKED).toBe(
      "60ty hỏi hỏi hỏi 5.1ty",
    );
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

describe("a file that follows another is no first import, all along the road (AC-5, AC-6, AC-9)", () => {
  const PAST: readonly PriceUnit[] = ["Million", "Billion", "MillionPerSqm"];
  const FORGOTTEN = "the earlier unit was lost on the road";
  /** Mostly in full, so the column says «đồng» itself; closing prices beside it with one in full among small ones. */
  const headers = [HEADER_UNIT, "Giá bán", "Giá chốt"];
  const choices: Choices = {
    ...NO_CHOICES,
    columns: { 1: { target: { standard: LIST } }, 2: { target: { standard: CLOSE } } },
  };
  const rows = ["4650", "4700", "4.650.000"].map((c, i) => [`A1-0${i}`, "4.650.000.000", c]);
  const origin = { fileName: "a.xlsx", sheets: [] };
  const names = { projects: [], complexes: [], areas: [] };
  const table = {
    columns: matchColumns(headers, LAYER, choices, rows),
    rows,
    units: new Map(),
    names,
  };
  const closings = (t: MarkedTable) => rows.map((_, i) => shown(t, i, 2)).join(" ");

  it("the column read again and again keeps the earlier unit beside its own", () => {
    for (const past of PAST) {
      const first = pricedByColumn(
        [{ scope: "file", priceUnit: past, source: "work-area" }],
        table.columns,
        rows,
      );
      expect(first, FORGOTTEN).toEqual([
        { scope: "file", priceUnit: "Dong", priceBefore: past, source: "values" },
      ]);
      expect(pricedByColumn(first, table.columns, rows)).toEqual(first);
      // Another column became the asking price, and it says nothing of its unit.
      const small = rows.map(([unit, , c]) => [unit!, "46500", c!]);
      expect(pricedByColumn(first, table.columns, small), FORGOTTEN).toEqual([
        { scope: "file", priceBefore: past, source: "work-area" },
      ]);
    }
  });

  it("the unit of the file left empty is forgotten with the earlier one, and another project forgets the earlier one", () => {
    const at = (key: string, name: string) => ({ choice: { subdivisionKey: key }, name });
    const line = { mark: "fixed", why: "sure", example: "" } as const;
    const lines: AboutLine[] = [
      {
        ...line,
        id: "project",
        field: "project",
        source: "file-name",
        contexts: [{ scope: "file", project: at("mau-song", SONG_NAME), source: "file-name" }],
      },
      {
        ...line,
        id: "priceUnit",
        field: "priceUnit",
        source: "values",
        contexts: [{ scope: "file", priceUnit: "Dong", priceBefore: "Billion", source: "values" }],
      },
    ];
    const unitOf = (answers: Parameters<typeof answered>[1]) =>
      settledOf(answered(lines, answers)).filter((c) => !c.project);
    const back = { priceUnit: { priceUnit: null } };
    const other = { project: { project: at("mau-doi", "Khu đô thị Đồi Mẫu") } };
    expect(unitOf(back), "a unit left empty still spoke").toEqual([]);
    const ELSEWHERE = "the unit of one project spoke for the file of another";
    expect(unitOf({ ...back, ...other }), ELSEWHERE).toEqual([]);
    expect(unitOf(other), ELSEWHERE).toEqual([
      { scope: "file", priceUnit: "Dong", source: "values" },
    ]);
  });

  /** The road of the screen: the guess of step one, what the person says to it, and step two under the contexts of it. */
  const HILL = { choice: { subdivisionKey: "mau-doi" }, name: "Khu đô thị Đồi Mẫu" };
  const SONG = { choice: { subdivisionKey: "mau-song" }, name: SONG_NAME };
  const road = (
    file: { name: string; headers: string[]; cells: string[][]; left?: PriceUnit },
    say: { project?: typeof HILL; asking?: number; unit?: PriceUnit | null },
  ) => {
    const sheet = file.cells.map((c, i) => [`A1-0${i}`, ...c]);
    const heads = [HEADER_UNIT, ...file.headers];
    const under = (index: number): Choices => ({
      ...NO_CHOICES,
      columns: Object.fromEntries(
        file.headers.map((_, i) => [
          i + 1,
          { target: i + 1 === index ? { standard: LIST } : { skip: true } },
        ]),
      ),
    });
    const as = (c: Choices) => ({
      columns: matchColumns(heads, LAYER, c, sheet),
      rows: sheet,
      units: new Map(),
      names: {
        projects: [SONG, HILL].map((p) => ({
          source: "catalog" as const,
          ...p.choice,
          name: p.name,
        })),
        complexes: [],
        areas: file.left
          ? [
              {
                project: SONG.choice,
                subdivisionName: SONG.name,
                priceUnit: file.left,
                lastUsedAt: "2026-12-20T00:00:00Z",
              },
            ]
          : [],
      },
    });
    const from = { fileName: file.name, sheets: [] };
    const guess = aboutOf(
      { origin: from, ...(say.project ? { project: say.project } : {}) },
      as(under(1)),
    );
    const contexts = settledOf(
      say.unit === undefined
        ? guess.lines
        : answered(guess.lines, { priceUnit: { priceUnit: say.unit } }),
    );
    const last = under(say.asking ?? 1);
    const t = markTable(
      { headers: heads, rows: sheet },
      { ...BASE, about: aboutOf({ origin: from, contexts }, as(last)) },
      last,
    );
    return {
      project: guess.lines.find((l) => l.field === "project")?.mark,
      cells: sheet.map((_, i) => shown(t, i, say.asking ?? 1)).join(" "),
    };
  };
  const COMMAS = ["4,650", "4,700", "8,000"].map((c) => [c]);

  it("a unit left empty for this file is forgotten for it, however its prices are spelled", () => {
    const COLUMNS = {
      "all commas": ["8,000", "9,000", "12,000"],
      "bare numbers and one in full": ["4650", "4700", "4800", "4.650.000"],
      "commas and one in full": ["4,650", "4,700", "4,800", "4,650,000"],
      "a part of a billion": ["4,65", "4,7", "4,8", "4.650.000"],
      "mostly in full": ["4.650.000.000", "4.700.000.000", "4650"],
      "both marks": ["4,650", "4,700", "4.650.000,500"],
    };
    for (const header of ["Giá", "Giá (triệu)", "Giá (tỷ)"])
      for (const [name, column] of Object.entries(COLUMNS))
        for (const left of UNITS) {
          const cells = column.map((c) => [c]);
          const file = { name: `${SONG_NAME}.xlsx`, headers: [header], cells };
          expect(
            road({ ...file, left }, { unit: null }).cells,
            `a unit left empty still spoke: ${header}, ${name}, after ${left}`,
          ).toBe(road(file, { unit: null }).cells);
        }
    for (const left of UNITS)
      expect(
        road(
          {
            name: `${SONG_NAME}.xlsx`,
            headers: ["Giá"],
            cells: COLUMNS["all commas"].map((c) => [c]),
            left,
          },
          { unit: null },
        ).cells,
        "a price was written under a unit left empty",
      ).toBe("hỏi hỏi hỏi");
  });

  /**
   * Every unit remembered × every word of the person × every shape of column × a price to sell and a rent. What each
   * must read as is written from the contracts alone (AC-4 to AC-8 and OOS-2 here, AC-1, AC-3, AC-4 and AC-6 of row
   * gia-so-tran-dung-don-vi), never from the code; where they are silent, the cell asks. A unit left empty is «nobody»,
   * and a unit picked stands whatever was remembered.
   */
  const SHAPES = {
    "in full": ["4.650.000.000", "4.700.000.000", "5.200.000.000"],
    "after a comma": ["8,000", "9,000", "12,000"],
    "after a dot": ["8.000", "9.000", "12.000"],
    "bare and small": ["4650", "4700", "5200"],
    "both marks": ["4.650.000,500", "4.700.000,500", "5.200.000,500"],
    "one stray in full": ["4650", "4700", "4800", "4.650.000"],
  };
  type Shape = keyof typeof SHAPES;
  type Speaker = "nobody" | `past ${PriceUnit}` | `said ${PriceUnit}`;
  const ASK = "hỏi hỏi hỏi";
  const FULL = "4.65ty 4.7ty 5.2ty";
  const BILLIONS = "8ty 9ty 12ty";
  const STRAY = "4.65ty 4.7ty 4.8ty hỏi";
  const LAST_IN_DONG = `${ASK} 4.65tr`;
  const SALE: Record<Speaker, Record<Exclude<Shape, "both marks">, string>> = {
    // prettier-ignore
    "nobody": { "in full": FULL, "after a comma": ASK, "after a dot": ASK, "bare and small": ASK, "one stray in full": `${ASK} hỏi` },
    // prettier-ignore
    "past Dong": { "in full": FULL, "after a comma": ASK, "after a dot": ASK, "bare and small": ASK, "one stray in full": LAST_IN_DONG },
    // prettier-ignore
    "past Million": { "in full": FULL, "after a comma": BILLIONS, "after a dot": BILLIONS, "bare and small": FULL, "one stray in full": STRAY },
    // prettier-ignore
    "past Billion": { "in full": FULL, "after a comma": BILLIONS, "after a dot": BILLIONS, "bare and small": ASK, "one stray in full": `${ASK} hỏi` },
    // prettier-ignore
    "past MillionPerSqm": { "in full": FULL, "after a comma": BILLIONS, "after a dot": ASK, "bare and small": ASK, "one stray in full": `${ASK} hỏi` },
    // prettier-ignore
    "said Dong": { "in full": FULL, "after a comma": ASK, "after a dot": ASK, "bare and small": ASK, "one stray in full": LAST_IN_DONG },
    // prettier-ignore
    "said Million": { "in full": FULL, "after a comma": ASK, "after a dot": BILLIONS, "bare and small": FULL, "one stray in full": STRAY },
    // prettier-ignore
    "said Billion": { "in full": FULL, "after a comma": BILLIONS, "after a dot": BILLIONS, "bare and small": ASK, "one stray in full": `${ASK} hỏi` },
    // prettier-ignore
    "said MillionPerSqm": { "in full": ASK, "after a comma": ASK, "after a dot": ASK, "bare and small": ASK, "one stray in full": `${ASK} hỏi` },
  };
  // A rent is never read by a unit remembered: its header leaves the unit to the person, and until one is said its small
  // numbers ask as they did before this row (AC-9). Its commas are millions once a person says millions (AC-7).
  const RENT_LEFT_ALONE: (typeof SALE)["nobody"] = {
    "in full": FULL,
    "after a comma": ASK,
    "after a dot": ASK,
    "bare and small": ASK,
    "one stray in full": LAST_IN_DONG,
  };
  const RENT_SAID: Record<PriceUnit, (typeof SALE)["nobody"]> = {
    Dong: RENT_LEFT_ALONE,
    Million: {
      ...RENT_LEFT_ALONE,
      "after a comma": "8tr 9tr 12tr",
      "after a dot": BILLIONS,
      "bare and small": FULL,
      "one stray in full": "4.65ty 4.7ty 4.8ty 4.65tr",
    },
    Billion: { ...RENT_LEFT_ALONE, "after a comma": BILLIONS, "after a dot": BILLIONS },
    MillionPerSqm: SALE["said MillionPerSqm"],
  };

  it("a unit remembered, left, dropped or replaced reads every shape of column as the contracts say", () => {
    const wrong: string[] = [];
    let seen = 0;
    for (const header of ["Giá", "Giá thuê"])
      for (const shape of Object.keys(SHAPES) as Shape[])
        for (const left of [undefined, ...UNITS])
          for (const unit of [undefined, null, ...UNITS]) {
            const speaker: Speaker = unit
              ? `said ${unit}`
              : unit === null || !left
                ? "nobody"
                : `past ${left}`;
            const rent = unit ? RENT_SAID[unit] : RENT_LEFT_ALONE;
            const due =
              shape === "both marks" ? ASK : (header === "Giá" ? SALE[speaker] : rent)[shape];
            const got = road(
              {
                name: `${SONG_NAME}.xlsx`,
                headers: [header],
                cells: SHAPES[shape].map((c) => [c]),
                ...(left ? { left } : {}),
              },
              unit === undefined ? {} : { unit },
            ).cells.replace(/m²|xa/g, "hỏi");
            seen += 1;
            if (got !== due)
              wrong.push(
                `${header} · ${shape} · after ${left} · person ${unit}: ${got}, not ${due}`,
              );
          }
    expect(wrong, "a price was read against the contract").toEqual([]);
    expect(seen).toBe(360);
  });

  it("the unit of one project says nothing in the file of another", () => {
    const file = {
      name: `${SONG_NAME}.xlsx`,
      headers: ["Giá"],
      cells: COMMAS,
      left: "Billion",
    } as const;
    const typed = { ...file, headers: ["Giá"] };
    expect(road(typed, {}).cells, "the unit of the project itself was not used").toBe(
      "4.65ty 4.7ty 8ty",
    );
    expect(road(typed, { project: HILL }).cells, "a unit of another project was used").toBe(
      "hỏi hỏi hỏi",
    );
  });

  it("a project nobody confirmed brings no unit with it", () => {
    const got = road(
      { name: "Khu đô thị Sông.xlsx", headers: ["Giá"], cells: COMMAS, left: "Billion" },
      {},
    );
    expect(got, "a unit of a project nobody confirmed was used").toEqual({
      project: "ask",
      cells: "hỏi hỏi hỏi",
    });
  });

  it("another column named the asking price at step two is asked by its own numbers", () => {
    const cells = COMMAS.map(([c]) => ["4,65 tỷ", c!]);
    const file = { name: "a.xlsx", headers: ["Giá bán", "Giá"], cells } as const;
    expect(
      road({ ...file, headers: ["Giá bán", "Giá"] }, { asking: 2 }).cells,
      "the unit of the column left behind was used",
    ).toBe("hỏi hỏi hỏi");
  });

  /** A company with nothing in it yet: every question to the database comes back empty. */
  const deps = {
    door: async () => ({ pool: {}, ctx: {} }),
    withCompany: async (_pool: unknown, _ctx: unknown, fn: (c: unknown) => Promise<Response>) =>
      fn({ query: async () => ({ rows: [], rowCount: 0 }) }),
  } as unknown as ImportsDeps;
  const preview = async (contexts: readonly ImportContext[]) => {
    const body = JSON.stringify({ headers, rows, choices, about: { origin, contexts } });
    const req = new Request("http://localhost/api/v1/imports/preview", { method: "POST", body });
    const res = await createImportsHandlers(deps).preview(req);
    expect(res.status, "the import refused its own context").toBe(200);
    return closings((await res.json()) as MarkedTable);
  };
  it("the door takes the contexts the preview gave, with the earlier unit and without", async () => {
    for (const priceBefore of PAST)
      for (const context of [
        { scope: "file", priceUnit: "Dong", priceBefore, source: "values" },
        { scope: "file", priceBefore, source: "work-area" },
      ] satisfies ImportContext[])
        expect(await preview([context]), `${FORGOTTEN}: ${priceBefore}`).toBe("hỏi hỏi 4.65tr");
    // Nothing remembered, or an import opened before this row.
    expect(await preview([{ scope: "file", priceUnit: "Dong", source: "values" }])).toBe(
      "hỏi hỏi hỏi",
    );
  });

  it("a later batch reads its rows by the facts of the whole file", () => {
    for (const [cells, run] of [
      [["4650", "4700", "4.650.000", "4.650.000,500"], {}],
      [["4,650", "4,700", "8,000"], {}],
      [["4,650", "4650", "4.650.000,500"], { person: "Million" }],
    ] as const) {
      const whole = markFile(
        [["Giá", LIST]],
        cells.map((c) => [c]),
        run,
      );
      cells.forEach((cell, i) => {
        const batch = markTable(
          { headers: [HEADER_UNIT, "Giá"], rows: [["A1-09", cell]] },
          { ...BASE, columns: factsAt(whole.columns, i, 1) },
          NO_CHOICES,
        );
        expect(batch.cells[0]![1], `a later batch read another price: ${cell}`).toEqual(
          whole.cells[i]![1],
        );
      });
    }
  });

  it("a part of a đồng past 100 million is past it", () => {
    for (const target of TARGETS)
      expect(
        column("Giá", ["4,650", "4,700", "4,800", "100000000.4"], { target }),
        "a price past the limit was asked",
      ).toBe("hỏi hỏi hỏi 100tr");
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
    const next = { ...values, ...answerAll(q!, unit) };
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

  it("keeps an own answer that only the unit of the file reads", () => {
    const cells = ["4,650", "8,000", "5,200"];
    const own: Choices["values"] = {
      "1|8,000": { value: "8", remember: false, raw: "8,000" },
    };
    const run: Run = { person: "Million" };
    expect(read(cells, own, run)).toBe("hỏi 8tr hỏi");
    expect(press(cells, "Billion", own, run).read, "an answer for one price was lost").toBe(
      "4.65ty 8tr 5.2ty",
    );
  });

  it("takes an own answer written in full, before the shared one and after it", () => {
    for (const cells of [
      ["8.000", "9.000", "12.000"],
      ["8,000", "9,000", "12,000"],
      ["8000", "9000", "12000"],
    ])
      for (const value of ["8000000", "8.000.000", "8,000,000"]) {
        const own: Choices["values"] = {
          [`1|${cells[0]}`]: { value, remember: false, raw: cells[0]! },
        };
        const refused = `an own answer was asked again: ${value}`;
        expect(read(cells, own), refused).toBe("8tr hỏi hỏi");
        expect(press(cells, "Billion", own).read, refused).toBe("8tr 9ty 12ty");
        const after = { ...press(cells, "Billion").next, ...own };
        expect(read(cells, after), refused).toBe("8tr 9ty 12ty");
        expect(read(cells, own, { past: "Dong" }), refused).toBe("8tr hỏi hỏi");
      }
    // A cell of the file with the same number stays asked: only what a person typed is taken.
    const beside = ["8.000", "9.000", "12.000", "4.650.000"];
    const own: Choices["values"] = {
      "1|8.000": { value: "8.000.000", remember: false, raw: "8.000" },
    };
    expect(read(beside, {})).toBe("hỏi hỏi hỏi hỏi");
    expect(read(beside, own), "an own answer was asked again: 8.000.000").toBe("8tr hỏi hỏi hỏi");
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
    // Beside a price in full the small numbers of such a column do ask for their unit: the header still says what they are.
    const mixed = ["4.650.000", "45,000", "52,000"];
    const closed: Run = { target: CLOSE };
    expect(mark("Giá/m2", mixed, closed).cells[1]![1]!.why).toBe("price-unread");
    expect(ask(mixed, {}, closed, "Giá/m2"), `${perSqm}: beside a price in full`).toEqual([]);
    expect(ask(["45.000", "52.000"], {}, { past: "MillionPerSqm" }), `${perSqm}: before`).toEqual(
      [],
    );
  });

  it("is not asked under a header that says per square metre or dollars, whatever unit a person picked for the file", () => {
    const perSqm = "a price per square metre was offered as the price of a home";
    const runs: readonly Run[] = [
      {},
      { person: "Dong" },
      { person: "Billion" },
      { person: "Million" },
      { past: "Dong" },
    ];
    let open = 0;
    let columns = 0;
    const DOLLARS = ["Giá (USD)", "Giá bán USD", "Giá đô", "Giá $"];
    for (const header of ["Giá/m2", "Giá (triệu/m2)", "Giá m2 (đồng)", "Đơn giá/m²", ...DOLLARS])
      for (const run of runs)
        for (const target of TARGETS)
          for (const cells of [
            ["45,000", "52,000", "48,000"],
            ["45.000", "52.000", "48.000"],
            ["45000", "52000"],
            ["4.650.000", "45,000", "52,000"],
          ]) {
            const where = [header, JSON.stringify(run), target, cells.join(" ; ")].join(" · ");
            const refused = DOLLARS.includes(header) ? "dollars were counted in đồng" : perSqm;
            columns += 1;
            expect(ask(cells, {}, { ...run, target }, header), `${refused}: ${where}`).toEqual([]);
            const marked = mark(header, cells, { ...run, target }).cells;
            open += marked.filter((r) => r[1]!.why === "price-unread").length;
          }
    expect(columns).toBe(320);
    // They are asked one by one there: without such cells this case would show nothing.
    expect(open, "no small number asked for its unit").toBeGreaterThan(50);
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

  it("is never remembered, and is asked of a column of closing prices alone", () => {
    expect(Object.values(press(SIX, "Billion").next).every((v) => !v.remember)).toBe(true);
    const run: Run = { target: CLOSE };
    expect(ask(SIX, {}, run, "Giá chốt")).toHaveLength(1);
  });

  it("answers the closing prices apart from the asking prices beside them", () => {
    // The same three texts stand in both columns, so an answer that strays is seen.
    const rows = [
      ["8,000", "9,500"],
      ["9,000", "8,000"],
      ["9,500", "9,000"],
    ];
    const APART = "an answer for one price column reached the other";
    const file = (values: Choices["values"]) => {
      const marked = markFile(
        [
          ["Giá bán", LIST],
          ["Giá chốt", CLOSE],
        ],
        rows,
        { values },
      );
      return {
        questions: priceQuestionsOf(
          marked,
          rows.map((r, i) => [`A1-0${i + 1}`, ...r]),
          { ...NO_CHOICES, values },
        ),
        asking: rows.map((_, i) => shown(marked, i, 1)).join(" "),
        closing: rows.map((_, i) => shown(marked, i, 2)).join(" "),
      };
    };
    const { questions } = file({});
    expect(questions.map((q) => [q.column, q.cells])).toEqual([
      [1, 3],
      [2, 3],
    ]);
    const closed = answerAll(questions[1]!, "Billion");
    const one = file(closed);
    expect(one, APART).toMatchObject({ asking: "hỏi hỏi hỏi", closing: "9.5ty 8ty 9ty" });
    expect(one.questions.map((q) => q.chosen)).toEqual([null, "Billion"]);
    const both = file({ ...closed, ...answerAll(one.questions[0]!, "Million") });
    expect(both, APART).toMatchObject({ asking: "8tr 9tr 9.5tr", closing: "9.5ty 8ty 9ty" });
  });
});

// Row cot-gia-hieu-phay-nghin, E1 to E1d and the number columns of E3: while a unit is remembered from an earlier import,
// one price typed in three spellings is one answer. Answers are written by hand from the contract, in the words of
// tests/support/doc-gia.ts: «hỏi», «m²», «xa», «4.65ty», «75tr». Every file here is made up.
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
import { createImportsHandlers, type ImportsDeps } from "@/modules/imports/imports-http";

import {
  BASE,
  column,
  HEADER_UNIT,
  LAYER,
  mark,
  markFile,
  read,
  shown,
  type Run,
} from "./support/doc-gia";

const LIST = "Listing.listPrice";
const CLOSE = "Listing.closePrice";
const TARGETS = [LIST, CLOSE] as const;
const PAST = ["Million", "Billion", "MillionPerSqm"] as const satisfies PriceUnit[];
const PLAIN = ["Giá", "Giá bán", "Giá chốt", "Giá đã gồm VAT"];

/** The three spellings of a whole number that must be one answer. */
const SPELLINGS = ["", ".", ","] as const;
const spell = (n: number, mark: string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, mark);

/** Six asking prices around 4.8 billion, in full. */
const ASKING = [4_650, 4_700, 4_800, 5_000, 5_400, 5_200].map((m) => m * 1_000_000);
/** The closing prices of a file, each beside an asking price; the asking prices are in full unless said. */
function closing(
  cells: readonly string[],
  run: Run,
  asking: (row: number) => string = (i) => spell(ASKING[i % ASKING.length]!, "."),
): string {
  const t = markFile(
    [
      ["Giá bán", LIST],
      ["Giá chốt", CLOSE],
    ],
    cells.map((c, i) => [asking(i), c]),
    run,
  );
  return cells.map((_, i) => shown(t, i, 2)).join(" ");
}
/** RANDOM_COLUMNS=100000 draws more of them by hand. */
const RANDOM_COLUMNS = Number(process.env["RANDOM_COLUMNS"] ?? 3_000);
const times = (n: number, cell: string) => Array.from({ length: n }, () => cell);

describe("one number in three spellings is one answer (AC-1)", () => {
  // The last one is past the ceiling of a price.
  const SIZES = [
    4_650_000, 100_000_000, 350_000_000, 750_000_000, 4_650_000_000, 1_500_000_000_000,
  ];
  const COLUMNS: readonly (readonly (number | string)[])[] = [
    ...SIZES.map((n) => [n]),
    ...SIZES.map((n) => times(6, "x").map(() => n)),
    [4_650_000, 4_700_000, "46500", 4_650_000],
    [4_650_000_000, 4_700_000_000, 4_800_000_000, 5_000_000_000, 5_200_000_000, "4,65", 46_500_000],
    [4_650_000_000, "4,65 tỷ", "liên hệ", 120_000_000, "75"],
    ["4,65", "4,7", "4,8", 4_650_000, 4_650_000_000],
    ["4650", "4700", 4_650_000_000, 350_000_000],
    [45_000_000, 48_000_000, 52_000_000, 120_000_000, 58_000_000, 50_000_000],
    // Most of the column past the ceiling: it is still a column in full, so the small numbers beside them are asked.
    [1_200_000_000_000, 1_300_000_000_000, 1_250_000_000_000, "4650", "4650"],
    [1_200_000_000_000, 1_300_000_000_000, 1_250_000_000_000, "4,65", "4,65"],
    [1_200_000_000_000, 4_650_000_000, 1_250_000_000_000, "4650", "75"],
  ];
  // A cell is asked, with its reason, or written, with its price; «keep» and «fixed» only say how it was typed.
  const answers = (t: MarkedTable, col = 1) =>
    t.cells.map((r) => {
      const { mark: m, value, why } = r[col]!;
      return m === "ask" ? `asked ${why}` : `written ${String(value)}`;
    });
  const written = (cells: readonly (number | string)[], how: string) =>
    cells.map((c) => (typeof c === "number" ? spell(c, how) : c));

  it("in each price column alone, under every plain header", () => {
    for (const past of PAST)
      for (const header of PLAIN)
        for (const target of TARGETS)
          for (const cells of COLUMNS) {
            const [plain, dots, commas] = SPELLINGS.map((s) =>
              answers(mark(header, written(cells, s), { past, target })),
            );
            cells.forEach((c, i) => {
              const where = `${past} ${target} «${header}» ${cells.join(" ; ")}: ${c}`;
              expect.soft(commas![i], `two spellings read apart: ${where}`).toBe(dots![i]);
              expect.soft(plain![i], `two spellings read apart: ${where}`).toBe(dots![i]);
            });
          }
  });

  it("in columns drawn at random, of every size and with small numbers among them", () => {
    let seed = 20_261_225;
    const draw = (below: number) => {
      seed = (seed * 48_271) % 2_147_483_647;
      return seed % below;
    };
    const small = ["4650", "4,65", "75", "46500", "4,65 tỷ", "liên hệ", ""];
    for (let k = 0; k < RANDOM_COLUMNS; k += 1) {
      const cells = Array.from({ length: 1 + draw(9) }, () =>
        draw(3) === 0 ? small[draw(small.length)]! : SIZES[draw(SIZES.length)]! * (1 + draw(3)),
      );
      const [past, header, target] = [PAST[draw(3)]!, PLAIN[draw(4)]!, TARGETS[draw(2)]!];
      const [plain, dots, commas] = SPELLINGS.map((s) =>
        answers(mark(header, written(cells, s), { past, target })),
      );
      const where = `two spellings read apart: ${past} ${target} «${header}» ${cells.join(" ; ")}`;
      expect.soft(commas, where).toEqual(dots);
      expect.soft(plain, where).toEqual(dots);
    }
  });

  it("in two price columns, each spelt its own way", () => {
    for (const past of PAST)
      for (const cells of COLUMNS) {
        const reads = SPELLINGS.flatMap((a) =>
          SPELLINGS.map((c) => {
            const t = markFile(
              [
                ["Giá bán", LIST],
                ["Giá chốt", CLOSE],
              ],
              written(cells, c).map((cell, i) => [spell(ASKING[i % 6]!, a), cell]),
              { past },
            );
            return [...answers(t, 1), ...answers(t, 2)].join(" | ");
          }),
        );
        expect
          .soft(new Set(reads).size, `two spellings read apart: ${past} ${cells.join(" ; ")}`)
          .toBe(1);
      }
  });

  it("with the spellings mixed in one column", () => {
    const cells = [4_650_000_000, 46_500_000, 4_700_000_000, 4_800_000_000, 350_000_000, 5e9];
    for (const past of PAST)
      for (const target of TARGETS) {
        const mixed = cells.map((n, i) => spell(n, SPELLINGS[i % 3]!));
        expect
          .soft(
            column("Giá", mixed, { past, target }),
            `two spellings read apart: ${past} ${target} ${mixed.join(" ; ")}`,
          )
          .toBe(column("Giá", written(cells, "."), { past, target }));
      }
  });
});

describe("a price is written in whole đồng, as the database keeps it", () => {
  // A price Excel worked out keeps the tail of its division.
  const TAILS = [
    "4650000000.5",
    "4668600000.000001",
    "750000000,4",
    "4650000.5",
    "350000000,5",
    "4650.5",
    "4,6505",
    "1000000000000,5",
  ];
  const wholeOnly = (t: MarkedTable, cols: readonly number[], where: string) =>
    t.cells.forEach((r) =>
      cols.forEach((c) => {
        const { mark: m, value } = r[c]!;
        if (m === "ask") return;
        expect
          .soft(String(value), `a price with a part of a đồng is written: ${where}`)
          .toMatch(/^\d+$/);
      }),
    );

  it("rounded as it was before this row, whatever is remembered", () => {
    for (const target of TARGETS)
      expect(read("Giá", "4650000000.5", { past: "MillionPerSqm", target })).toBe("4.650000001ty");
    for (const past of [...PAST, "Dong", undefined] as const)
      for (const header of [...PLAIN, "Giá (triệu)", "Giá (nghìn đồng)", "Giá lạ"])
        for (const target of TARGETS)
          for (const cell of TAILS)
            for (const cells of [
              [cell],
              [...ASKING.map((n) => spell(n, ".")), cell],
              ["4650", "4,65", cell],
            ])
              wholeOnly(
                mark(header, cells, { ...(past ? { past } : {}), target }),
                [1],
                `${past} ${target} «${header}» ${cells.join(" ; ")}`,
              );
  });

  it("rounded when it has no thousands mark, asked about when it has one", () => {
    for (const past of [...PAST, "Dong", undefined] as const)
      for (const header of PLAIN)
        for (const target of TARGETS) {
          const run = { ...(past ? { past } : {}), target };
          const where = `${past} ${target} «${header}»`;
          for (const cell of ["4650000000.5", "4650000000,5"])
            expect.soft(read(header, cell, run), `${cell} ${where}`).toBe("4.650000001ty");
          for (const cell of ["4.650.000.000,5", "4,650,000,000.5"])
            expect.soft(["hỏi", "m²"], `${cell} ${where}`).toContain(read(header, cell, run));
        }
  });

  it("rounded before the limits are asked, so the ends read as the whole number they round to", () => {
    for (const past of PAST)
      for (const target of TARGETS) {
        const [end, asked] = past === "MillionPerSqm" ? [500_000_000, "m²"] : [100_000_000, "hỏi"];
        for (const [cell, answer] of [
          [`${end}.4`, asked],
          [`${end},4`, asked],
          [`${end}.5`, `${end / 1e6}.000001tr`],
        ] as const) {
          const where = `a part of a đồng is compared before it is rounded: ${past} ${target} ${cell}`;
          expect.soft(read("Giá", cell, { past, target }), where).toBe(answer);
        }
      }
  });

  it("millions with thousands marks and a part of a đồng are asked, alone and beside five asking prices or more", () => {
    const full = ASKING.map((n) => spell(n, "."));
    const billions = ["4,65", "4,7", "4,8", "5", "5,4", "5,2"];
    const besides: Record<string, readonly string[]> = {
      "Giá bán in full": full,
      "Giá bán in billions": billions,
      "Giá (tỷ)": billions,
      "Giá lạ": billions.map((c) => `${c} tỷ`),
      "Giá thuê": ["15.000.000", "15.500.000", "16.000.000", "14.000.000", "18.000.000", ""],
    };
    let count = 0;
    for (const past of PAST)
      for (const whole of [4_650_000, 65_000_000, 350_000_000, 650_000_000, 4_650_000_000])
        for (const part of ["5", "25", "500", "000", "0005"])
          for (const [group, decimal] of [
            [".", ","],
            [",", "."],
          ] as const) {
            const cell = `${spell(whole, group)}${decimal}${part}`;
            const says = (place: string, answer: string) => {
              count += 1;
              expect
                .soft(
                  answer,
                  `a number with two readings is not asked for how it is typed: ${past} ${place} ${cell}`,
                )
                .toBe("hỏi");
            };
            for (const target of TARGETS) {
              const run = { past, target };
              says(`${target} alone`, read("Giá", cell, run));
              for (const others of [full, billions])
                says(
                  `${target} after ${others[0]!}`,
                  column("Giá", [...others, cell], run)
                    .split(" ")
                    .at(-1)!,
                );
            }
            for (const [name, asking] of Object.entries(besides)) {
              const t = markFile(
                [
                  [name.replace(/ in .*/, ""), LIST],
                  ["Giá chốt", CLOSE],
                ],
                asking.map((a) => [a, cell]),
                { past },
              );
              says(`closing beside «${name}»`, shown(t, 0, 2));
            }
          }
    expect(count, "no number with marks and a part was read").toBe(3 * 5 * 5 * 2 * 11);
  });

  it("one the remembered unit asks about in both readings keeps the reason it had", () => {
    for (const cell of ["4.650,000", "4,650.000", "65.000,250"])
      for (const [past, why] of [
        ["Million", "hỏi"],
        ["Billion", "hỏi"],
        ["MillionPerSqm", "m²"],
      ] as const)
        expect(read("Giá", cell, { past }), `${past} ${cell}`).toBe(why);
    // Past what the unit asks about, one reading alone would be written.
    expect(
      read("Giá", "465.000,500", { past: "Billion" }),
      "465.000,500 is written in one of its two readings",
    ).toBe("hỏi");
    expect(read("Giá", "465.000,500", { past: "MillionPerSqm" })).toBe("m²");
    expect(read("Giá", "650.000,500", { past: "MillionPerSqm" })).toBe("hỏi");
  });

  it("neither is the middle price the small closing prices are held against", () => {
    // Typed with marks and a part, every asking price here is asked: 4650000 is no home of 4.65 billion.
    expect(
      closing(times(6, "4,65"), { past: "Million" }, () => "4.650.000,500"),
      "a price held against a number nobody could read",
    ).toBe(times(6, "hỏi").join(" "));
  });

  it("reads as before this row where no unit of an earlier import speaks (AC-5)", () => {
    // Taken on 9796466ff. The reader of every screen takes «4.650.000,500» for 4650000500: not this row's to change.
    const runs: readonly Run[] = [{}, { past: "Dong" }, { person: "Dong" }, { person: "Million" }];
    for (const target of TARGETS)
      for (const run of runs) {
        const where = `a cell outside the promise changed: ${target} ${JSON.stringify(run)}`;
        expect.soft(read("Giá", "4.650.000,500", { ...run, target }), where).toBe("4.6500005ty");
        expect.soft(read("Giá", "100000000.4", { ...run, target }), where).toBe("100tr");
      }
    for (const past of PAST)
      for (const target of TARGETS)
        for (const [header, cell, answer] of [
          ["Giá (triệu)", "100000000.4", "100tr"],
          ["Giá (triệu)", "4.650.000,500", "4.6500005ty"],
          ["Giá thuê", "4.650.000,500", "4.6500005ty"],
        ] as const)
          expect
            .soft(
              read(header, cell, { past, target }),
              `a cell outside the promise changed: ${past} ${target} «${header}» ${cell}`,
            )
            .toBe(answer);
  });

  it("beside asking prices in full too", () => {
    for (const past of PAST)
      for (const cell of TAILS)
        wholeOnly(
          markFile(
            [
              ["Giá bán", LIST],
              ["Giá chốt", CLOSE],
            ],
            ASKING.map((n) => [spell(n, "."), cell]),
            { past },
          ),
          [1, 2],
          `${past} closing ${cell}`,
        );
  });
});

describe("a price of 1 to 100 million against the remembered unit is asked (AC-2)", () => {
  it("in every spelling, both ends in, and just past them as today", () => {
    for (const past of ["Million", "Billion"] as const)
      for (const target of TARGETS)
        for (const s of SPELLINGS)
          for (const [n, answer] of [
            [1_000_000, "hỏi"],
            [4_650_000, "hỏi"],
            [100_000_000, "hỏi"],
            [100_000_001, "100.000001tr"],
          ] as const)
            expect
              .soft(
                read("Giá", spell(n, s), { past, target }),
                `a price against the remembered unit written: ${past} ${target} ${spell(n, s)}`,
              )
              .toBe(answer);
    // Just under the range a number is small, and nobody means 999.999 million.
    expect(read("Giá", "999.999", { past: "Million" })).toBe("hỏi");
  });

  it("though most of the column is written in full", () => {
    const cells = [...ASKING.map((n) => spell(n, ".")), "4.650.000", "4,650,000"];
    for (const past of ["Million", "Billion"] as const)
      for (const target of TARGETS)
        expect(
          column("Giá", cells, { past, target }),
          "a price against the remembered unit written: 4.650.000",
        ).toBe("4.65ty 4.7ty 4.8ty 5ty 5.4ty 5.2ty hỏi hỏi");
  });

  it("beside asking prices that count in billions, with their unit or without", () => {
    for (const asking of ["4,65", "4,65 tỷ"])
      for (const past of PAST)
        for (const cell of ["4600000", "4.600.000", "4,600,000"])
          expect
            .soft(
              closing(times(6, cell), { past }, () => asking),
              `a price against the remembered unit written: ${past} ${cell} beside ${asking}`,
            )
            .toBe("hỏi hỏi hỏi hỏi hỏi hỏi");
  });

  it("an answer that is a bare number leaves the question open (Review Focus 1)", () => {
    for (const past of PAST)
      for (const target of TARGETS) {
        const run = { past, target, answers: { "4,650,000": "4.650.000" } };
        expect
          .soft(
            read("Giá", "4,650,000", run),
            `a price against the remembered unit written: ${past} ${target} by an answer`,
          )
          .toBe(past === "MillionPerSqm" ? "m²" : "hỏi");
        // With its own unit the answer is a price, whatever is remembered.
        expect
          .soft(read("Giá", "4,650,000", { ...run, answers: { "4,650,000": "4,65 tỷ" } }))
          .toBe("4.65ty");
      }
  });
});

describe("remembered per square metre: asked up to 500 million, the whole price past it (AC-3)", () => {
  const past = "MillionPerSqm" as const;
  it("in both price columns and every spelling", () => {
    for (const target of TARGETS)
      for (const s of SPELLINGS)
        for (const [n, answer] of [
          [1_000_000, "m²"],
          [350_000_000, "m²"],
          [500_000_000, "m²"],
          [500_000_001, "500.000001tr"],
          [4_650_000_000, "4.65ty"],
          [100_000_000_000, "100ty"],
          [1_500_000_000_000, "hỏi"],
        ] as const)
          expect
            .soft(
              read("Giá", spell(n, s), { past, target }),
              n > 500_000_000
                ? `a whole price asked as a price per square metre: ${target} ${spell(n, s)}`
                : `a price per square metre written as a whole price: ${target} ${spell(n, s)}`,
            )
            .toBe(answer);
  });

  it("a whole price far from the others is still asked", () => {
    const cells = [...ASKING.map((n) => spell(n, ",")), "46,500,000,000"];
    for (const target of TARGETS)
      expect(column("Giá", cells, { past, target })).toBe("4.65ty 4.7ty 4.8ty 5ty 5.4ty 5.2ty xa");
  });

  it("not under a header per square metre, nor when the person says the unit", () => {
    for (const header of ["Đơn giá", "Giá/m2"])
      for (const cell of ["4.650.000.000", "350.000.000"])
        expect
          .soft(
            read(header, cell, { past }),
            `«${header}» ${cell} follows the rule of a plain header`,
          )
          .toBe("m²");
    for (const cell of ["75", "350.000.000", "4.650.000.000", "4,650,000,000"])
      expect.soft(read("Giá", cell, { person: past }), `the person's unit: ${cell}`).toBe("m²");
  });

  it("small numbers and a number under 500 million in one closing column are all asked", () => {
    expect(closing(["75", "78", "350.000.000"], { past })).toBe("m² m² m²");
  });

  it("beside asking prices in billions the question does not say «per square metre»", () => {
    for (const cell of ["350.000.000", "350,000,000"])
      expect(closing(times(6, cell), { past }, () => "4,65")).toBe("hỏi hỏi hỏi hỏi hỏi hỏi");
  });
});

describe("a small closing price is held against the asking prices in full (AC-8)", () => {
  const SMALL = "a small closing price written far from the asking prices";
  const RIGHT = "a right closing price asked";
  const beside = (spelling: string) => (i: number) => spell(ASKING[i % 6]!, spelling);

  it("written when it lands near them in billions or in the remembered millions", () => {
    for (const s of SPELLINGS) {
      for (const past of ["Million", "MillionPerSqm"] as const) {
        expect
          .soft(closing(times(6, "4,65"), { past }, beside(s)), `${RIGHT}: 4,65`)
          .toBe(times(6, "4.65ty").join(" "));
        expect
          .soft(closing(times(6, "75"), { past }, beside(s)), `${SMALL}: 75`)
          .toBe(times(6, past === "Million" ? "hỏi" : "m²").join(" "));
      }
      expect
        .soft(closing(times(6, "4650"), { past: "Million" }, beside(s)), `${RIGHT}: 4650`)
        .toBe(times(6, "4.65ty").join(" "));
      expect
        .soft(closing(times(6, "4650"), { past: "MillionPerSqm" }, beside(s)))
        .toBe(times(6, "m²").join(" "));
    }
  });

  it("up to 5 times away on each side, both ends in", () => {
    // Every asking price is 20 billion, so the ends are 4 and 100 billion.
    const twenty = () => "20.000.000.000";
    for (const past of ["Million", "MillionPerSqm"] as const) {
      const asked = past === "Million" ? "hỏi" : "m²";
      for (const [cell, answer] of [
        ["3,9", asked],
        ["4", "4ty"],
        ["75", "75ty"],
        ["100", "100ty"],
      ] as const)
        expect
          .soft(
            closing([cell], { past }, twenty),
            answer === asked ? `${SMALL}: ${cell}` : `${RIGHT}: ${cell}`,
          )
          .toBe(answer);
    }
    for (const [cell, answer] of [
      ["3999", "hỏi"],
      ["4000", "4ty"],
      ["100000", "100ty"],
    ] as const)
      expect
        .soft(closing([cell], { past: "Million" }, twenty), `${SMALL} or ${RIGHT}: ${cell}`)
        .toBe(answer);
  });

  it("only from 1 to 100 billion, both ends in, though the asking prices are near", () => {
    const outside = "a small closing price written outside 1 to 100 billion";
    const beside2 = () => "2.000.000.000";
    const beside60 = () => "60.000.000.000";
    for (const [cell, answer, asking] of [
      ["0,9", "hỏi", beside2],
      ["1", "1ty", beside2],
      ["900", "hỏi", beside2],
      ["1000", "1ty", beside2],
      ["100", "100ty", beside60],
      ["101", "hỏi", beside60],
      ["100000", "100ty", beside60],
      ["100001", "hỏi", beside60],
    ] as const)
      expect
        .soft(
          closing([cell], { past: "Million" }, asking),
          answer === "hỏi" ? `${outside}: ${cell}` : `${RIGHT}: ${cell}`,
        )
        .toBe(answer);
  });

  it("remembered in billions, a small closing price reads as today", () => {
    for (const s of [".", "", ","]) {
      expect(closing(times(6, "4,65"), { past: "Billion" }, beside(s))).toBe(
        times(6, "4.65ty").join(" "),
      );
      expect(closing(times(6, "75"), { past: "Billion" }, beside(s))).toBe(
        times(6, "75ty").join(" "),
      );
    }
  });

  it("a price left almost alone by the small ones is compared with the asking prices", () => {
    expect(
      closing([...times(5, "75"), "465.000.000"], { past: "Million" }),
      "a price far from the asking prices is now written: 465.000.000",
    ).toBe("hỏi hỏi hỏi hỏi hỏi xa");
  });

  it("a price asked for being far stays asked beside asking prices none of which can be read", () => {
    // Typed in thousands with no word of it: every asking price here is asked, so there is none to be near.
    const thousands = [4_650_000, 5_200_000, 4_900_000, 6_100_000, 5_500_000, 95_000_000];
    const small = [4_600_000, 5_100_000, 4_800_000, 6_000_000, 5_400_000];
    const files = [
      ["Million", small, "120000000"],
      ["Million", small, "650000000"],
      ["MillionPerSqm", small, "650000000"],
      ["Million", ["4,6", "5,1", "4,8", "6", "5,4"], "75 triệu"],
      ["MillionPerSqm", ["4,6", "5,1", "4,8", "6", "5,4"], "75 triệu"],
    ] as const;
    for (const [past, others, far] of files)
      for (const s of SPELLINGS) {
        const typed = (c: number | string) =>
          typeof c === "number" || /^\d{7,}$/.test(c) ? spell(Number(c), s) : c;
        const answers = closing([...others, far].map(typed), { past }, (i) => typed(thousands[i]!));
        expect
          .soft(
            answers.split(" ").at(-1),
            `a price far from the others is now written: ${past} ${typed(far)}`,
          )
          .toBe("xa");
      }
  });

  it("a few numbers of billions among prices in full are asked", () => {
    const cells = [...ASKING.map((n) => spell(n, ".")), "4,65"];
    for (const past of ["Million", "MillionPerSqm"] as const)
      expect(closing(cells, { past })).toBe(
        `4.65ty 4.7ty 4.8ty 5ty 5.4ty 5.2ty ${past === "Million" ? "hỏi" : "m²"}`,
      );
  });

  it("beside an asking column with no number at all, nothing is held against nothing (Review Focus 4)", () => {
    for (const past of PAST) {
      const t = closing(["75", "4,600,000", "4,650,000,000"], { past }, () => "liên hệ").split(" ");
      expect
        .soft(t[1], `a price against the remembered unit written: ${past} 4,600,000`)
        .toMatch(/^(hỏi|m²)$/);
      expect.soft(t[2]).toBe("4.65ty");
    }
  });

  it("in a file of a hundred rows a right price is never asked, nor read wrong", () => {
    let seed = 7;
    const next = () => (seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648;
    const prices = Array.from({ length: 100 }, () => 2_500 + 50 * Math.floor(next() * 90));
    const forms: Record<string, (million: number) => string> = {
      "in full": (m) => spell(m * 1_000_000, ","),
      "4,65": (m) => String(m / 1_000).replace(".", ","),
      "4650": String,
      "4,65 tỷ": (m) => `${String(m / 1_000).replace(".", ",")} tỷ`,
    };
    for (const [form, write] of Object.entries(forms))
      for (const s of SPELLINGS) {
        const t = markFile(
          [
            ["Giá bán", LIST],
            ["Giá chốt", CLOSE],
          ],
          prices.map((m, i) => [spell(m * 1_000_000, s), i < 29 ? write(m - 50) : ""]),
          { past: "Million" },
        );
        prices.forEach((m, i) => {
          expect.soft(t.cells[i]![1]!.value, `asking ${spell(m, ".")}`).toBe(m * 1_000_000);
          if (i < 29)
            expect
              .soft(t.cells[i]![2]!.value, `${RIGHT}: ${write(m - 50)} (${form})`)
              .toBe((m - 50) * 1_000_000);
        });
      }
  });
});

describe("broken formulas in the asking column", () => {
  it("say nothing of its prices, however many they are", () => {
    const small = (broken: number) => {
      const full = ASKING.slice(0, 3).map((n) => spell(n, "."));
      const cells = [
        ["4.650.000.000", "23"],
        ...full.map((price) => [price, price]),
        ...times(broken, "#N/A").map((cell) => [cell, "4.650.000.000"]),
      ];
      const file = markFile(
        [
          ["Giá bán", LIST],
          ["Giá chốt (tỷ)", CLOSE],
        ],
        cells,
        { past: "Billion" },
      );
      return shown(file, 0, 2);
    };
    expect(small(0)).toBe("hỏi");
    expect(small(6), "broken cells change how the prices are read").toBe("hỏi");
  });
});

describe("the same file read twice, and in batches", () => {
  it("reading the columns again keeps the remembered unit, also after another column became the asking price", () => {
    const headers = [HEADER_UNIT, "Giá bán", "Giá"];
    const rows = ["4,650,000,000", "4,700,000,000", "4,650,000"].map((c, i) => [
      `A1-0${i}`,
      c,
      "46500",
    ]);
    const askingAt = (index: number) =>
      matchColumns(
        headers,
        LAYER,
        {
          ...NO_CHOICES,
          columns: {
            1: { target: { skip: true } },
            2: { target: { skip: true } },
            [index]: { target: { standard: LIST } },
          },
        },
        rows,
      );
    for (const past of PAST) {
      const remembered: ImportContext = { scope: "file", priceUnit: past, source: "work-area" };
      const first = pricedByColumn([remembered], askingAt(1), rows);
      expect(first).toMatchObject([{ priceUnit: "Dong", priceBefore: past, source: "values" }]);
      expect(pricedByColumn(first, askingAt(1), rows)).toEqual(first);
      // The other column says nothing of its unit, so what past imports said stands again.
      expect(pricedByColumn(first, askingAt(2), rows), `${past} is forgotten`).toEqual([
        remembered,
      ]);
    }
  });

  it("a later batch reads its rows by the facts of the whole file", () => {
    const cells = [...ASKING.map((n) => spell(n, ",")), "4,650,000", "350,000,000", "75"];
    for (const past of PAST) {
      const whole = markFile(
        [
          ["Giá bán", LIST],
          ["Giá chốt", CLOSE],
        ],
        cells.map((c, i) => [spell(ASKING[i % 6]!, ","), c]),
        { past },
      );
      cells.forEach((cell, i) => {
        const batch = markTable(
          {
            headers: [HEADER_UNIT, "Giá bán", "Giá chốt"],
            rows: [["A1-09", spell(ASKING[i % 6]!, ","), cell]],
          },
          { ...BASE, columns: factsAt(whole.columns, i, 1) },
          NO_CHOICES,
        );
        for (const col of [1, 2])
          expect
            .soft(batch.cells[0]![col], `a later batch read another price: ${past} ${cell}`)
            .toEqual(whole.cells[i]![col]);
      });
    }
  });
});

describe("other number columns read as before this row (AC-9)", () => {
  /** A number column beside an asking price with commas, a unit remembered. */
  const readAs = (
    standard: "Unit.livingArea" | "Unit.bedroomsTotal",
    header: string,
    cells: readonly string[],
  ) => {
    const headers = [HEADER_UNIT, header, "Giá"];
    const rows = cells.map((c, i) => [`A1-0${i + 1}`, c, "4,650,000,000"]);
    const choices: Choices = {
      ...NO_CHOICES,
      columns: { 1: { target: { standard } }, 2: { target: { standard: LIST } } },
    };
    const about = aboutOf(
      {
        origin: { fileName: "a.xlsx", sheets: [] },
        contexts: [{ scope: "file", priceUnit: "Billion", source: "work-area" }],
      },
      {
        columns: matchColumns(headers, LAYER, choices, rows),
        rows,
        units: new Map(),
        names: { projects: [], complexes: [], areas: [] },
      },
    );
    const t = markTable({ headers, rows }, { ...BASE, about }, choices);
    return t.cells.map((r) => (r[1]!.mark === "ask" ? "asked" : String(r[1]!.value)));
  };

  it("an area and a count of rooms, with commas for thousands and without", () => {
    // Taken on 7c6e063d9, before this row: a comma is a decimal mark in these columns.
    for (const [standard, header, answers] of [
      [
        "Unit.livingArea",
        "Diện tích",
        {
          "75,5": "75.5",
          "1.250": "asked",
          "1,250": "1.25",
          "1,250,000": "asked",
          "1.250.000": "1250000",
          "75": "75",
        },
      ],
      [
        "Unit.bedroomsTotal",
        "Phòng ngủ",
        { "2": "2", "3,0": "3", "1,250": "asked", "1,250,000": "asked" },
      ],
    ] as const) {
      const cells = Object.keys(answers);
      readAs(standard, header, cells).forEach((answer, i) =>
        expect
          .soft(answer, `a number column changed: ${cells[i]!}`)
          .toBe(Object.values(answers)[i]),
      );
    }
  });
});

describe("the unit an import leaves for the next one", () => {
  const leftBy = (header: string, cells: readonly string[], run: Run) =>
    mark(header, cells, run).rows[0]!.context?.priceUnit;
  /** What each file of a chain reads as, each one remembering what the one before it left. */
  const chain = (files: readonly (readonly string[])[], first: Run): string[] => {
    let run = first;
    return files.map((cells) => {
      const answers = column("Giá bán", cells, run);
      const past = leftBy("Giá bán", cells, run);
      run = past ? { past } : {};
      return answers;
    });
  };
  const full = (s: string) => ASKING.slice(0, 3).map((n) => spell(n, s));
  const thousands = (s: string) => ASKING.slice(0, 3).map((n) => spell(n / 1000, s));

  it("a unit guessed from the numbers of a file never takes the place of the remembered one", () => {
    for (const past of PAST)
      for (const s of SPELLINGS)
        for (const cells of [full(s), thousands(s)])
          expect
            .soft(
              leftBy("Giá bán", cells, { past }),
              `${past} is forgotten after a file ${cells[0]}`,
            )
            .toBe(past);
    // Prices in billions say so in each file; the remembered millions stay.
    expect(leftBy("Giá bán", ["4,65", "4,7", "4,8"], { past: "Million" })).toBe("Million");
  });

  it("so a file typed in thousands is asked however many files in full came before it", () => {
    for (const s of SPELLINGS) {
      const answers = chain([full(s), full(s), thousands(s)], { past: "Billion" });
      expect(answers, `written a thousand times too low after files in full: ${s}`).toEqual([
        "4.65ty 4.7ty 4.8ty",
        "4.65ty 4.7ty 4.8ty",
        "hỏi hỏi hỏi",
      ]);
    }
  });

  it("the person's word and the header's take its place", () => {
    const rents = ["15.000.000", "16.000.000", "14.500.000"];
    for (const past of PAST) {
      expect(leftBy("Giá", rents, { person: "Dong" })).toBe("Dong");
      expect(leftBy("Giá (đồng)", full("."), { past }), "the header was not heard").toBe("Dong");
      expect(leftBy("Giá (tỷ)", ["4,65", "4,7"], { past })).toBe("Billion");
    }
    // Asked in every file until the person says đồng once, and in none after it.
    expect(chain([rents, rents], { past: "Billion" })).toEqual(["hỏi hỏi hỏi", "hỏi hỏi hỏi"]);
    expect(chain([rents, rents], { person: "Dong" })).toEqual(times(2, "15tr 16tr 14.5tr"));
  });

  it("the unit of the file taken back: the remembered one still asks, until the project changes too", () => {
    const song = { choice: { subdivisionKey: "mau-song" }, name: "Khu đô thị Sông Mẫu" };
    const doi = { choice: { subdivisionKey: "mau-doi" }, name: "Khu đô thị Đồi Mẫu" };
    const lines: AboutLine[] = [
      {
        id: "project",
        field: "project",
        mark: "fixed",
        source: "file-name",
        why: "sure",
        example: "",
        contexts: [{ scope: "file", project: song, source: "file-name" }],
      },
      {
        id: "priceUnit",
        field: "priceUnit",
        mark: "fixed",
        source: "values",
        why: "sure",
        example: "",
        contexts: [{ scope: "file", priceUnit: "Dong", priceBefore: "Billion", source: "values" }],
      },
    ];
    const unitOf = (answers: Parameters<typeof answered>[1]) =>
      settledOf(answered(lines, answers)).filter((c) => !c.project);
    expect(unitOf({ priceUnit: { priceUnit: null } }), "the remembered unit fell silent").toEqual([
      { scope: "file", priceBefore: "Billion", source: "person" },
    ]);
    expect(
      unitOf({ priceUnit: { priceUnit: null }, project: { project: doi } }),
      "the unit of one project asks about the file of another",
    ).toEqual([]);
    expect(unitOf({ priceUnit: { priceUnit: "Dong" }, project: { project: doi } })).toEqual([
      { scope: "file", priceUnit: "Dong", source: "person" },
    ]);
  });

  it("nothing remembered or đồng remembered: the numbers of the file are remembered, as before", () => {
    for (const run of [{}, { past: "Dong" }] satisfies Run[]) {
      expect(leftBy("Giá bán", full("."), run)).toBe("Dong");
      expect(leftBy("Giá bán", ["4,65", "4,7", "4,8"], run)).toBe("Billion");
    }
  });
});

describe("the door takes the contexts the preview gave (AC-7)", () => {
  const headers = [HEADER_UNIT, "Giá"];
  const rows = ["4,650,000,000", "4,700,000,000", "4,650,000"].map((c, i) => [`A1-0${i}`, c]);
  const origin = { fileName: "a.xlsx", sheets: [] };
  /** A company with nothing in it yet: every question to the database comes back empty. */
  const deps = {
    door: async () => ({ pool: {}, ctx: {} }),
    withCompany: async (_pool: unknown, _ctx: unknown, fn: (c: unknown) => Promise<Response>) =>
      fn({ query: async () => ({ rows: [], rowCount: 0 }) }),
  } as unknown as ImportsDeps;
  const preview = async (contexts: readonly ImportContext[]) => {
    const body = JSON.stringify({
      headers,
      rows,
      choices: NO_CHOICES,
      about: { origin, contexts },
    });
    const req = new Request("http://localhost/api/v1/imports/preview", { method: "POST", body });
    const res = await createImportsHandlers(deps).preview(req);
    return { status: res.status, table: (await res.json()) as MarkedTable };
  };

  it("with the unit of an earlier import kept beside the unit of the file", async () => {
    const [context] = markFile(
      [["Giá", LIST]],
      rows.map(([, c]) => [c!]),
      { past: "Billion" },
    ).about!.contexts;
    expect(context).toMatchObject({ priceUnit: "Dong", priceBefore: "Billion" });
    const { status, table } = await preview([context!]);
    expect(status, "the import refused its own context").toBe(200);
    expect([0, 1, 2].map((r) => shown(table, r))).toEqual(["4.65ty", "4.7ty", "hỏi"]);
  });

  it("whichever unit was remembered, and with the unit of the file taken back", async () => {
    for (const priceBefore of PAST)
      for (const context of [
        { scope: "file", priceUnit: "Dong", priceBefore, source: "values" },
        { scope: "file", priceBefore, source: "person" },
      ] satisfies ImportContext[]) {
        const { status, table } = await preview([context]);
        expect(status, `the import refused its own context: ${priceBefore}`).toBe(200);
        const why = priceBefore === "MillionPerSqm" ? "m²" : "hỏi";
        expect([0, 1, 2].map((r) => shown(table, r))).toEqual(["4.65ty", "4.7ty", why]);
      }
  });

  it("without it, as an import opened before this row sends them", async () => {
    const { status, table } = await preview([
      { scope: "file", priceUnit: "Dong", source: "values" },
    ]);
    expect(status).toBe(200);
    expect(shown(table, 0)).toBe("4.65ty");
  });
});

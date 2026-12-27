// Row cot-gia-hieu-phay-nghin, a closing price under a plain header beside asking prices whose own header says their unit,
// names a rent, or has a strange word. While a unit is remembered, a number the closing price would be asked for beside a
// plain asking price (AC-2, AC-3) is asked only when it stands more than 5 times away from the middle asking price of its
// file. With fewer than five asking prices to read, it reads as today. Answers are written by hand; every file is made up.
import { describe, expect, it } from "vitest";

import {
  answered,
  matchColumns,
  NO_CHOICES,
  pricedByColumn,
  settledOf,
  type AboutLine,
  type ImportContext,
  type PriceUnit,
} from "@/modules/imports";

import { HEADER_UNIT, LAYER, markFile, shown, type Run } from "./support/doc-gia";

const LIST = "Listing.listPrice";
const CLOSE = "Listing.closePrice";
const PAST = ["Million", "Billion", "MillionPerSqm"] as const satisfies PriceUnit[];
const WRITTEN = "a closing price far from the asking prices written";
const ASKING_FAR = "an asking price far from the others written";
const ASKED = "a closing price near the asking prices asked";
const TWO_WAY = ["4.650,000", "4,650.000", "465.000,500", "465,000.500"];
const spell = (n: number, mark: string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, mark);
const times = (n: number, cell: string) => Array.from({ length: n }, () => cell);

/** The first closing price as the import reads it, each asking price beside the same closing price. */
function closing(header: string, asking: readonly string[], cell: string, run: Run): string {
  const file = markFile(
    [
      [header, LIST],
      ["Giá chốt", CLOSE],
    ],
    asking.map((a) => [a, cell]),
    run,
  );
  return shown(file, 0, 2);
}

/** Homes of 4.65 to 5.4 billion, as each header has them typed. */
const HOMES: Record<string, readonly string[]> = {
  "Giá (tỷ)": ["4,65", "4,7", "4,8", "5", "5,2", "5,4"],
  "Giá (triệu)": ["4650", "4700", "4800", "5000", "5200", "5400"],
  "Giá (đồng)": [
    "4.650.000.000",
    "4.700.000.000",
    "4.800.000.000",
    "5.000.000.000",
    "5.400.000.000",
  ],
  "Giá (nghìn đồng)": [
    "4.650.000",
    "4.700.000",
    "4.800.000",
    "5.000.000",
    "5.200.000",
    "5.400.000",
  ],
  "Giá lạ": ["4,65 tỷ", "4,7 tỷ", "4,8 tỷ", "5 tỷ", "5,2 tỷ", "5,4 tỷ"],
};
/** Homes let for 14 to 18 million a month. */
const RENTS: Record<string, readonly string[]> = {
  "Giá thuê": ["15.000.000", "15.500.000", "16.000.000", "14.000.000", "18.000.000"],
  "Giá thuê (đồng)": ["15.000.000", "15.500.000", "16.000.000", "14.000.000", "18.000.000"],
  "Giá thuê (triệu)": ["15", "15,5", "16", "14", "18"],
};

describe("a closing price is held against asking prices whose header says how to read them", () => {
  it("a price a thousand times too low is asked in every spelling, the right one written", () => {
    for (const [header, asking] of Object.entries(HOMES))
      for (const past of PAST)
        for (const mark of ["", ".", ","]) {
          const where = `${header} ${past}`;
          expect
            .soft(closing(header, asking, spell(4_600_000, mark), { past }), `${WRITTEN}: ${where}`)
            .toBe("xa");
          expect
            .soft(
              closing(header, asking, spell(4_600_000_000, mark), { past }),
              `${ASKED}: ${where}`,
            )
            .toBe("4.6ty");
        }
  });

  it("350.000.000 is asked while a price per square metre is remembered, and written for Billion", () => {
    for (const [header, asking] of Object.entries(HOMES))
      for (const mark of ["", ".", ","]) {
        const at = (past: PriceUnit) => closing(header, asking, spell(350_000_000, mark), { past });
        expect.soft(at("MillionPerSqm"), `${WRITTEN}: ${header} «${mark}»`).toBe("xa");
        expect.soft(at("Billion"), `${ASKED}: ${header} «${mark}»`).toBe("350tr");
      }
  });

  it("a rent beside rents is never asked", () => {
    for (const [header, asking] of Object.entries(RENTS))
      for (const past of PAST)
        expect
          .soft(closing(header, asking, "14.500.000", { past }), `${ASKED}: ${header} ${past}`)
          .toBe("14.5tr");
  });

  it("a rent more than 5 times the middle one is asked: a known limit", () => {
    expect(closing("Giá thuê", RENTS["Giá thuê"]!, "77.500.000", { past: "Billion" })).toBe(
      "77.5tr",
    );
    expect(closing("Giá thuê", RENTS["Giá thuê"]!, "78.000.000", { past: "Billion" })).toBe("xa");
  });

  it("with four asking prices to read it reads as today, with five it is held against them", () => {
    for (const past of PAST) {
      const four = [...times(4, "4,8"), "liên hệ", "#N/A", ""];
      expect
        .soft(closing("Giá (tỷ)", four, "4.600.000", { past }), `four prices ${past}`)
        .toBe("4.6tr");
      const five = [...times(5, "4,8"), "liên hệ", "#N/A", ""];
      expect.soft(closing("Giá (tỷ)", five, "4.600.000", { past }), `${WRITTEN}: five`).toBe("xa");
    }
  });

  it("an asking price that is itself asked is not one of them", () => {
    // Under «Giá/m2» every bare number is asked, so nothing is left to hold a closing price against.
    expect(closing("Giá/m2", times(6, "75.000.000"), "4.600.000", { past: "Billion" })).toBe(
      "4.6tr",
    );
    const oneFar = [...times(4, "4,8"), "48"];
    expect(closing("Giá (tỷ)", oneFar, "4.600.000", { past: "Billion" })).toBe("4.6tr");
  });

  it("up to 5 times away it is written, and only the numbers of AC-2 and AC-3 are held", () => {
    const at = (asking: string, cell: string, past: PriceUnit) =>
      closing("Giá (tỷ)", times(6, asking), cell, { past });
    expect(at("500 triệu", "100.000.000", "Billion")).toBe("100tr");
    expect(at("510 triệu", "100.000.000", "Billion"), WRITTEN).toBe("xa");
    expect(at("510 triệu", "100.000.001", "Billion"), ASKED).toBe("100.000001tr");
    expect(at("2,5 tỷ", "500.000.000", "MillionPerSqm")).toBe("500tr");
    expect(at("2,6 tỷ", "500.000.000", "MillionPerSqm"), WRITTEN).toBe("xa");
    expect(at("2,6 tỷ", "500.000.001", "MillionPerSqm"), ASKED).toBe("500.000001tr");
    // Its own unit says what it is.
    expect(at("4,8", "75 triệu", "Billion"), ASKED).toBe("75tr");
  });

  it("a closing price whose own header says its unit is not held", () => {
    const file = markFile(
      [
        ["Giá (tỷ)", LIST],
        ["Giá chốt (đồng)", CLOSE],
      ],
      times(6, "4,8").map((price) => [price, "4.600.000"]),
      { past: "Billion" },
    );
    expect(shown(file, 0, 2)).toBe("4.6tr");
  });

  it("nothing remembered, đồng remembered or a unit the person said: as today", () => {
    const runs: readonly Run[] = [{}, { past: "Dong" }, { person: "Dong" }];
    for (const [header, asking] of Object.entries(HOMES))
      for (const run of runs)
        expect
          .soft(closing(header, asking, "4.600.000", run), `${header} ${JSON.stringify(run)}`)
          .toBe("4.6tr");
  });
});

describe("the remembered unit stays known beside a header that says how to read the price", () => {
  const headers = [HEADER_UNIT, "Giá lạ", "Giá"];
  const rows = times(6, "4,8 tỷ").map((c, i) => [`A1-0${i}`, c, "46500"]);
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

  it("and speaks again when the person maps a plain column in its place", () => {
    const past: ImportContext = { scope: "file", priceUnit: "Million", source: "work-area" };
    const beside = pricedByColumn([past], askingAt(1), rows);
    expect(
      beside.some((c) => c.priceUnit !== undefined),
      "a unit nobody can read",
    ).toBe(false);
    expect(pricedByColumn(beside, askingAt(1), rows)).toEqual(beside);
    expect(pricedByColumn(beside, askingAt(2), rows), "Million is forgotten").toEqual([past]);
  });

  it("but goes with the project it was remembered of", () => {
    const line: AboutLine = {
      id: "priceUnit",
      field: "priceUnit",
      contexts: [{ scope: "file", priceBefore: "Million", source: "work-area" }],
      example: "",
      mark: "keep",
      why: "none",
    };
    const project: AboutLine = {
      id: "project",
      field: "project",
      contexts: [
        {
          scope: "file",
          project: { choice: { subdivisionKey: "a" }, name: "A" },
          source: "file-name",
        },
      ],
      example: "",
      mark: "fixed",
      source: "file-name",
      why: "sure",
    };
    const other = { project: { choice: { subdivisionKey: "b" }, name: "B" } };
    expect(settledOf([project, line])).toContainEqual(line.contexts[0]);
    const now = settledOf(answered([project, line], { project: other }));
    expect(
      now.some((c) => c.priceBefore),
      "the unit of another project",
    ).toBe(false);
  });
});

describe("asking prices typed with both marks (AC-4)", () => {
  const NEAR = ["4.600.000.000", "5.100.000.000", "4.900.000.000"];
  const SMALL = { Billion: ["4,6", "4,8"], Million: ["4600", "4800"] } as const;

  it("say nothing of the unit of the file, and never let a closing price far from the others be written", () => {
    for (const past of ["Billion", "Million"] as const)
      for (const asking of TWO_WAY)
        for (const mark of ["", ".", ","])
          for (const far of [450_000_000, 46_000_000_000]) {
            const list = [asking, asking, "4.800.000.000", "5.200.000.000", "46500", "46500"];
            const cells = [...NEAR, ...SMALL[past], spell(far, mark)];
            const file = markFile(
              [
                ["Giá bán", LIST],
                ["Giá chốt", CLOSE],
              ],
              cells.map((c, i) => [list[i]!, c]),
              { past },
            );
            const at = `${past} ${asking} ${spell(far, mark)}`;
            expect.soft(shown(file, 5, 2), `${WRITTEN}: ${at}`).toBe("xa");
            expect.soft(shown(file, 1, 2), `${ASKED}: ${at}`).toBe("5.1ty");
          }
  });

  it("never let an asking price far from the others be written, with no other price column", () => {
    for (const [past, small] of [
      ["Billion", "4,65"],
      ["Million", "4650"],
    ] as const)
      for (const asking of TWO_WAY)
        for (const mark of ["", ".", ","])
          for (const far of [450_000_000, 46_000_000_000]) {
            const others = [asking, asking, "4.800.000.000", "5.200.000.000"];
            const cells = [...others, spell(far, mark), small, small, small];
            const file = markFile(
              [["Giá bán", LIST]],
              cells.map((c) => [c]),
              { past },
            );
            expect
              .soft(shown(file, 4, 1), `${ASKING_FAR}: ${past} ${asking} ${spell(far, mark)}`)
              .toBe("xa");
          }
  });

  it("never let closing prices that agree with each other, all far from the asking ones, be written", () => {
    for (const asking of TWO_WAY)
      for (const mark of ["", ".", ","]) {
        const list = [asking, asking, "4.800.000.000", "5.200.000.000", "46500", "46500"];
        const wrong = times(3, spell(500_000_000, mark));
        const cells = [...wrong, "5.100.000.000", "5.200.000.000", "4,6"];
        const file = markFile(
          [
            ["Giá bán", LIST],
            ["Giá chốt", CLOSE],
          ],
          cells.map((c, i) => [list[i]!, c]),
          { past: "Billion" },
        );
        for (const row of [0, 1, 2])
          expect.soft(shown(file, row, 2), `${WRITTEN}: ${asking} ${wrong[0]}`).toBe("xa");
      }
  });

  it("ask the same of closing prices typed with both marks, with five prices left to read and with fewer", () => {
    const FEWER = {
      list: ["4900", "5100", "4900", "5100", "300", "4800", "4,6"],
      close: ["5,2", "450", "9900", "4,6", "5400", "300", "TWO"],
      far: 1,
    };
    const FIVE = {
      list: ["5100", "4,65", "450", "46000", "4800", "4,65", "4,65"],
      close: ["4,6", "TWO", "9900", "500", "300", "5,2", "5100"],
      far: 3,
    };
    for (const [name, { list, close, far }] of Object.entries({ FEWER, FIVE }))
      for (const typed of TWO_WAY)
        for (const mark of ["", ".", ","]) {
          const write = (c: string) =>
            c === "TWO" ? typed : c.includes(",") ? c : spell(Number(c) * 1_000_000, mark);
          const file = markFile(
            [
              ["Giá bán", LIST],
              ["Giá chốt", CLOSE],
            ],
            close.map((c, i) => [write(list[i]!), write(c)]),
            { past: "Billion" },
          );
          expect
            .soft(shown(file, far, 2), `${WRITTEN}: ${name} ${typed} ${write(close[far]!)}`)
            .toBe("xa");
        }
  });

  it("change nothing of a file with no number that may be a thousandth of a price", () => {
    const cells = [
      "4800",
      "6.200.000.000",
      "5.000.000.000",
      "5.050.000.000",
      "5200",
      "480.000.000",
    ];
    const answers = (typed: readonly string[]) => {
      const file = markFile(
        [["Giá bán", LIST]],
        typed.map((c) => [c]),
        { past: "Million" },
      );
      return typed.map((_, i) => shown(file, i, 1));
    };
    const before = ["hỏi", "6.2ty", "5ty", "5.05ty", "hỏi", "480tr"];
    expect(answers(cells), "a file typed with one mark reads another way").toEqual(before);
    expect(
      answers(cells.map((c) => c.replaceAll(".", ","))),
      "a file typed with one mark reads another way",
    ).toEqual(before);
  });
});

describe("asking prices compared in the remembered unit (AC-1)", () => {
  it("reads a price far from the others alike with dots, with commas and with no mark", () => {
    const asking = [4.7, 4.65, "75", 4.65, 1, 5200, "68,5", 6100, 46_000, 46_000, 4.65, "75", 5.2];
    const closing = ["68,5", "75", 5000, "75", "75", 6100, 480, "68,5", 6100, "68,5", "68,5"];
    const rows = [...closing, 46_000, "68,5"].map((c, i) => [asking[i]!, c]);
    const read = (mark: string) => {
      const file = markFile(
        [
          ["Giá", LIST],
          ["Giá chốt", CLOSE],
        ],
        rows.map((r) => r.map((c) => (typeof c === "number" ? spell(c * 1_000_000, mark) : c))),
        { past: "MillionPerSqm" },
      );
      return rows.map((_, i) => [shown(file, i, 1), shown(file, i, 2)]);
    };
    const dots = read(".");
    for (const mark of [",", ""])
      expect.soft(read(mark), `a far price read apart: «${mark}»`).toEqual(dots);
  });

  it("compares a number typed with both marks too, so a price twelve times too high is asked about", () => {
    for (const typed of ["4.650.000", ...TWO_WAY]) {
      const asking = [typed, typed, typed, "4.800.000.000", "4.900.000.000"];
      const full = ["60.000.000.000", "4.800.000.000", "4.900.000.000", "5.100.000.000"];
      const file = markFile(
        [
          ["Giá bán", LIST],
          ["Giá chốt", CLOSE],
        ],
        [...full, typed, ...times(6, "20")].map((c, i) => [asking[i % 5]!, c]),
        { past: "MillionPerSqm" },
      );
      expect.soft(shown(file, 0, 2), `a price of 60 billion written: ${typed}`).toBe("xa");
    }
  });
});

describe("a file of rents under a plain header (AC-4)", () => {
  const RENTS = [15, 15.5, 16, 18, 14, 15, 150];

  it("keeps asking about a closing rent typed ten times too high, though one asking rent has the same slip", () => {
    for (const past of ["Billion", "Million"] as const)
      for (const mark of ["", ".", ","]) {
        const write = (m: number) => spell(m * 1_000_000, mark);
        const closing = [15, 15.5, 150, 16, 14, 15.5, 15];
        const file = markFile(
          [
            ["Giá", LIST],
            ["Giá chốt", CLOSE],
          ],
          closing.map((c, i) => [write(RENTS[i]!), write(c)]),
          { past },
        );
        expect.soft(shown(file, 2, 2), `a far rent written: ${past} ${write(150)}`).toBe("xa");
      }
  });

  it("never writes a closing rent as the price of a home, though one asking price is a home to sell", () => {
    const FIVE = [5, 5.5, 4.5, 6, 4, 5, 5000];
    const FIFTEEN = [15, 16, 15.5, 18, 14, 20, 5000];
    /** Asking prices in millions, the closing prices as they are typed, and the rows a person is asked about. */
    const files: readonly (readonly [readonly number[], readonly (number | string)[], number[]])[] =
      [
        [FIVE, ["5000", "5500", "4500", "6000", "4000", "5000", "5000"], [0, 1, 2, 3, 4, 5, 6]],
        [
          FIFTEEN,
          ["15000", "16000", "15500", "18000", "14000", "20000", "15000"],
          [0, 1, 2, 3, 4, 5, 6],
        ],
        [FIFTEEN, [15, 1600, 15.5, 18, 1400, 20, 4800], [1, 4]],
      ];
    for (const [asking, closing, asked] of files)
      for (const mark of ["", ".", ","]) {
        const write = (c: number | string) =>
          typeof c === "number" ? spell(c * 1_000_000, mark) : c;
        const file = markFile(
          [
            ["Giá", LIST],
            ["Giá chốt", CLOSE],
          ],
          closing.map((c, i) => [write(asking[i]!), write(c)]),
          { past: "Million" },
        );
        for (const i of asked)
          expect
            .soft(shown(file, i, 2), `a rent written as a price: ${write(closing[i]!)}`)
            .not.toMatch(/(ty|tr)$/);
      }
  });

  it("leaves homes to sell their middle beside as many numbers in doubt, however they are typed", () => {
    for (const typed of ["4.650.000", ...TWO_WAY]) {
      const asking = [typed, typed, "4.800.000.000", "5.200.000.000", "46500", "46500"];
      const closing = ["4600", "4800", "4.900.000.000", "5.100.000.000", "4600", "4800"];
      const file = markFile(
        [
          ["Giá bán", LIST],
          ["Giá chốt", CLOSE],
        ],
        closing.map((c, i) => [asking[i]!, c]),
        { past: "Million" },
      );
      expect.soft(shown(file, 0, 2), `a small closing price asked: ${typed}`).toBe("4.6ty");
    }
    const mostly = [...times(4, "4.650,000"), "4.800.000.000", "5.200.000.000"];
    const file = markFile(
      [
        ["Giá bán", LIST],
        ["Giá chốt", CLOSE],
      ],
      mostly.map((c) => [c, "4600"]),
      { past: "Million" },
    );
    expect(shown(file, 0, 2), "a small closing price asked: mostly both marks").toBe("4.6ty");
  });
});

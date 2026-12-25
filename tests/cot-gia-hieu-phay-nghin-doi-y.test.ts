// Row cot-gia-hieu-phay-nghin, who says the unit of a file (AC-5, AC-10): every source of a unit against every way a file
// gets its project. What a person says wins, an empty answer too. A remembered unit speaks only for the project the file is
// settled on: one nobody confirmed, one the person said no to, and one the person changed remember nothing for it. Every
// file goes the whole road of the screen: the guess, the answers, the guess again, «Tiếp», the marks. All are made up.
import { describe, expect, it } from "vitest";

import {
  aboutOf,
  answered,
  markTable,
  matchColumns,
  settledOf,
  NO_CHOICES,
  type AboutAnswer,
  type AboutAnswers,
  type Choices,
  type ContextNames,
  type PriceUnit,
} from "@/modules/imports";
import { bareInFull } from "@/modules/imports/cell-readers";
import { unitToRemember } from "@/modules/imports/price-past";

import { BASE, HEADER_UNIT, LAYER, shown } from "./support/doc-gia";

const SONG = { subdivisionKey: "mau-song" };
const DOI = { subdivisionKey: "mau-doi" };
const PAST = ["Million", "Billion", "MillionPerSqm", "Dong"] as const satisfies PriceUnit[];
const HEADERS = [
  "Giá",
  "Giá bán",
  "Giá (triệu)",
  "Giá (tỷ)",
  "Giá (đồng)",
  "Giá (triệu/m2)",
  "Giá (nghìn đồng)",
  "Giá thuê",
  "Giá lạ",
  "Số tiền thuế đã gồm phí",
] as const;
/** Homes in full in three spellings, rents, prices in thousands, in millions and in billions. */
const COLUMNS = [
  ["4650000000", "4700000000", "4800000000"],
  ["4.650.000.000", "4.700.000.000", "4.800.000.000", "4.650.000"],
  ["4,650,000,000", "4,700,000,000", "4,800,000,000", "4,650,000"],
  ["15.000.000", "16.000.000", "14.500.000"],
  ["15,000,000", "16,000,000", "14,500,000"],
  ["4650", "4700", "4800"],
  ["4,7", "4,65", "4650", "120"],
  ["4,65", "4,7", "4,8"],
  ["4,65 tỷ", "4,7 tỷ", "4700"],
  ["4650", "4700", "4.650.000"],
] as const;

/** The two projects of the company, with the unit an earlier import left on each. */
type Remembered = Partial<Record<"song" | "doi", PriceUnit>>;
const named = (choice: { subdivisionKey: string }, name: string) => ({ project: { choice, name } });
const TO_SONG = named(SONG, "Khu đô thị Sông Mẫu");
const TO_DOI = named(DOI, "Khu đô thị Đồi Mẫu");

/** How a file gets its project. `on`: the project it is settled on, whose unit may speak; none when nobody settled one. */
interface Way {
  name: string;
  isInFileName: boolean;
  answer?: AboutAnswer;
  /** The screen asks the machine to guess again once a person names a project; false when that request failed. */
  guessesAgain?: boolean;
  on: keyof Remembered | null;
}
const WAYS: readonly Way[] = [
  { name: "named by the file", isInFileName: true, on: "song" },
  { name: "guessed, confirmed", isInFileName: false, answer: "yes", on: "song" },
  {
    name: "guessed, the person names it",
    isInFileName: false,
    answer: TO_SONG,
    guessesAgain: true,
    on: "song",
  },
  { name: "guessed, not answered", isInFileName: false, on: null },
  { name: "guessed, another project", isInFileName: false, answer: "other", on: null },
  {
    name: "guessed, left without one",
    isInFileName: false,
    answer: { project: null },
    guessesAgain: true,
    on: null,
  },
  { name: "changed", isInFileName: true, answer: TO_DOI, guessesAgain: true, on: "doi" },
  { name: "changed, the guess failed", isInFileName: true, answer: TO_DOI, on: null },
  { name: "taken away", isInFileName: true, answer: { project: null }, on: null },
];

interface File {
  header: string;
  cells: readonly string[];
  remembered: Remembered;
  way: Way;
  /** What the person says of the unit; undefined when they say nothing. */
  unit: PriceUnit | null | undefined;
  /** A column of closing prices beside the asking ones. */
  closing?: { header: string; cells: readonly string[] };
}

const ASKING_COLUMN = { target: { standard: "Listing.listPrice" } } as const;
const CLOSING_COLUMN = { target: { standard: "Listing.closePrice" } } as const;

/** How each cell reads after «Tiếp», and the unit the import leaves for the next one. */
function readAfter({ header, cells, remembered, way, unit, closing }: File) {
  const headers = [HEADER_UNIT, header, ...(closing ? [closing.header] : [])];
  const rows = cells.map((c, i) => [
    `A1-${String(i + 1).padStart(2, "0")}`,
    c,
    ...(closing ? [closing.cells[i]!] : []),
  ]);
  const choices: Choices = {
    ...NO_CHOICES,
    columns: closing ? { 1: ASKING_COLUMN, 2: CLOSING_COLUMN } : { 1: ASKING_COLUMN },
  };
  const areaOf = (key: keyof Remembered, project: typeof SONG, name: string, day: string) => ({
    project,
    subdivisionName: name,
    ...(remembered[key] ? { priceUnit: remembered[key] } : {}),
    lastUsedAt: `2026-12-${day}T00:00:00Z`,
  });
  const names: ContextNames = {
    projects: [
      { source: "catalog", ...SONG, name: "Khu đô thị Sông Mẫu" },
      { source: "catalog", ...DOI, name: "Khu đô thị Đồi Mẫu" },
    ],
    complexes: [],
    areas: [
      areaOf("song", SONG, "Khu đô thị Sông Mẫu", "20"),
      areaOf("doi", DOI, "Khu đô thị Đồi Mẫu", "10"),
    ],
  };
  const table = {
    columns: matchColumns(headers, LAYER, choices, rows),
    rows,
    units: new Map(),
    names,
  };
  const origin = { fileName: way.isInFileName ? "Khu đô thị Sông Mẫu.csv" : "a.csv", sheets: [] };
  const answers: AboutAnswers = {
    ...(way.answer === undefined ? {} : { project: way.answer }),
    ...(unit === undefined ? {} : { priceUnit: { priceUnit: unit } }),
  };
  const project =
    way.guessesAgain && typeof way.answer === "object" && "project" in way.answer
      ? { project: way.answer.project }
      : {};
  const { lines } = aboutOf({ origin, ...project }, table);
  const about = aboutOf({ origin, contexts: settledOf(answered(lines, answers)) }, table);
  const marked = markTable({ headers, rows }, { ...BASE, about }, choices);
  const price = about.contexts.find((c) => c.priceUnit ?? c.priceBefore);
  const readIn = (col: number) => cells.map((_, r) => shown(marked, r, col));
  return {
    cells: readIn(1),
    ...(closing ? { closing: readIn(2) } : {}),
    leaves: unitToRemember(price),
  };
}

const isPlain = (header: string) => header === "Giá" || header === "Giá bán";
/** «Giá» counts nothing itself; the largest number each remembered unit asks about (AC-2, AC-3). */
const asksTo = (past: PriceUnit) => (past === "MillionPerSqm" ? 500_000_000 : 100_000_000);

/** Every header, column, way to a project and pair of remembered units, for one answer about the unit. */
function each(
  unit: File["unit"],
  check: (f: {
    file: File;
    now: ReturnType<typeof readAfter>;
    /** The unit the project the file is settled on remembers; `past` is the same one, none for đồng, which asks nothing. */
    spoken: PriceUnit | undefined;
    past: PriceUnit | undefined;
    where: string;
  }) => void,
) {
  let count = 0;
  for (const header of HEADERS)
    for (const cells of COLUMNS)
      for (const way of WAYS)
        for (const song of PAST)
          // The other project remembers nothing, or something else than the first one.
          for (const doi of [
            undefined,
            "Dong",
            song === "Million" ? "Billion" : "Million",
          ] as const) {
            if (doi && way.on !== "doi") continue;
            const remembered: Remembered = { song, ...(doi ? { doi } : {}) };
            const file = { header, cells, remembered, way, unit };
            const spoken = way.on ? remembered[way.on] : undefined;
            const where = `«${header}» ${cells[0]}, ${way.name}, ${song} remembered${doi ? `, then ${doi}` : ""}`;
            count += 1;
            check({
              file,
              now: readAfter(file),
              spoken,
              past: spoken === "Dong" ? undefined : spoken,
              where,
            });
          }
  expect(count, "the table lost some of its cells").toBe(HEADERS.length * COLUMNS.length * 44);
}
/** The same file and answers in a company that remembers no unit: how it read before this row (AC-5). */
const without = (file: File) => readAfter({ ...file, remembered: {} });

describe("who says the unit of a file, by how the file got its project", () => {
  it("the person names a unit: it is obeyed and remembered, whatever any project remembered", () => {
    for (const unit of PAST)
      each(unit, ({ file, now, where }) => {
        expect.soft(now, `the person's ${unit} is not obeyed: ${where}`).toEqual(without(file));
        expect.soft(now.leaves, `the person's ${unit} is not remembered: ${where}`).toBe(unit);
      });
  });

  it("the person leaves it empty: no unit is put back, and the remembered one can only ask", () => {
    each(null, ({ file, now, past, where }) => {
      const plain = without(file);
      if (!past || !isPlain(file.header)) {
        const what = "the unit a person took back is read again";
        expect.soft(now.cells, `${what}: ${where}`).toEqual(plain.cells);
      } else
        now.cells.forEach((cell, r) => {
          const n = bareInFull(file.cells[r]!) ?? 0;
          const isInDoubt = n >= 1_000_000 && n <= asksTo(past);
          const isAsk = cell === "hỏi" || cell === "m²";
          if (!isInDoubt || !isAsk)
            expect
              .soft(cell, `an empty answer writes another price: ${where}`)
              .toBe(plain.cells[r]);
        });
      // What it leaves, if anything, is what its project had: an empty answer teaches nothing.
      if (now.leaves !== plain.leaves)
        expect.soft(now.leaves, `an empty answer is remembered as a unit: ${where}`).toBe(past);
    });
  });

  it("the person says nothing: only the project the file is settled on speaks, as it does for a file that names it", () => {
    each(undefined, ({ file, now, spoken, where }) => {
      const what =
        file.way.on === null && !file.way.isInFileName
          ? "the unit of a project nobody confirmed still speaks"
          : "the unit of one project asks about the file of another";
      const same = spoken
        ? readAfter({ ...file, way: WAYS[0]!, remembered: { song: spoken } })
        : without(file);
      expect.soft(now.cells, `${what}: ${where}`).toEqual(same.cells);
      expect.soft(now.leaves, `${what}, left behind: ${where}`).toBe(same.leaves);
    });
  });

  it("the numbers of a file under a plain header never replace what its project remembers", () => {
    each(undefined, ({ file, now, past, where }) => {
      if (past && isPlain(file.header))
        expect.soft(now.leaves, `a guess replaced the remembered unit: ${where}`).toBe(past);
    });
  });

  it("left empty under a plain header, a number in full is still asked by the remembered unit", () => {
    const file = { header: "Giá", cells: COLUMNS[2], way: WAYS[0]!, unit: null };
    const read = readAfter({ ...file, remembered: { song: "Billion" } });
    expect(read.cells, "the remembered unit fell silent").toEqual([
      "4.65ty",
      "4.7ty",
      "4.8ty",
      "hỏi",
    ]);
    expect(read.leaves).toBe("Billion");
  });

  describe("a closing price beside it", () => {
    const homes = [4650, 4700, 4800, 5000, 5200, 5400];
    const spell = (n: number, mark: string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, mark);
    const ASKING = [
      ...["", ".", ","].map((mark) => homes.map((n) => spell(n * 1_000_000, mark))),
      homes.map(String),
      homes.map((n) => String(n / 1000).replace(".", ",")),
    ];
    const CLOSING = [
      homes.map(String),
      homes.map((n) => String(n / 1000).replace(".", ",")),
      homes.map(() => "75"),
      homes.map((n) => spell(n * 1000, ".")),
      homes.map((n) => spell(n * 1_000_000, ",")),
      ["4650", "4,65", "75", "4.650.000", "4.650.000.000", "465.000.000"],
    ];
    /** Each pair of columns under every way to a project, against the same file in a company that remembers nothing. */
    function beside(
      unit: File["unit"],
      check: (f: { file: File; now: string[]; plain: string[]; where: string }) => void,
    ) {
      for (const header of ["Giá", "Giá (triệu)", "Giá thuê", "Giá lạ"])
        for (const cells of ASKING)
          for (const closingHeader of ["Giá chốt", "Giá chốt (triệu)"])
            for (const closing of CLOSING)
              for (const way of WAYS)
                for (const song of PAST) {
                  const file: File = {
                    header,
                    cells,
                    remembered: { song, doi: song },
                    way,
                    unit,
                    closing: { header: closingHeader, cells: closing },
                  };
                  check({
                    file,
                    now: readAfter(file).closing!,
                    plain: without(file).closing!,
                    where: `«${closingHeader}» ${closing[0]} beside «${header}» ${cells[0]}, ${way.name}, ${song} remembered`,
                  });
                }
    }
    it("the unit left empty: the remembered one may ask about it and never writes it", () => {
      beside(null, ({ now, plain, where }) =>
        now.forEach((cell, r) => {
          if (!["hỏi", "m²", "xa"].includes(cell))
            expect.soft(cell, `an empty answer writes a closing price: ${where}`).toBe(plain[r]);
        }),
      );
    });
    it("the person's unit is obeyed there too, and a project nobody settled asks about nothing", () => {
      for (const unit of ["Dong", "Million", undefined] as const)
        beside(unit, ({ file, now, plain, where }) => {
          if (unit || file.way.on === null)
            expect.soft(now, `a closing price is not read as said: ${where}`).toEqual(plain);
        });
    });
  });
});

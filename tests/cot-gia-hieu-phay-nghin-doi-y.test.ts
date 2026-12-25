// Row cot-gia-hieu-phay-nghin, what the person answers on «Chọn tệp» against a remembered unit (AC-5, AC-10). A project
// nobody confirmed, or one the person changed, remembers nothing for the file: it then reads and leaves behind the same
// as a file whose project has no unit yet. A unit taken back never comes again from a header that names it. Every file
// goes the whole road of the screen: the guess, the answers, «Tiếp», the marks. All of them are made up.
import { describe, expect, it } from "vitest";

import {
  aboutOf,
  answered,
  markTable,
  matchColumns,
  settledOf,
  NO_CHOICES,
  type AboutAnswers,
  type ContextNames,
  type ImportContext,
  type PriceUnit,
} from "@/modules/imports";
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
] as const;

interface File {
  header: string;
  cells: readonly string[];
  /** The unit an earlier import left on Sông Mẫu; none when it never said one. */
  past: PriceUnit | undefined;
  /** Sông Mẫu is in the name of the file, or only guessed from the last import. */
  isNamed: boolean;
  answers: AboutAnswers;
}

/** How each cell reads after «Tiếp», and the unit the import leaves for the next one. */
function readAfter({ header, cells, past, isNamed, answers }: File) {
  const headers = [HEADER_UNIT, header];
  const rows = cells.map((c, i) => [`A1-${String(i + 1).padStart(2, "0")}`, c]);
  const choices = {
    ...NO_CHOICES,
    columns: { 1: { target: { standard: "Listing.listPrice" as const } } },
  };
  const names: ContextNames = {
    projects: [
      { source: "catalog", ...SONG, name: "Khu đô thị Sông Mẫu" },
      { source: "catalog", ...DOI, name: "Khu đô thị Đồi Mẫu" },
    ],
    complexes: [],
    areas: [
      {
        project: SONG,
        subdivisionName: "Khu đô thị Sông Mẫu",
        ...(past ? { priceUnit: past } : {}),
        lastUsedAt: "2026-12-20T00:00:00Z",
      },
    ],
  };
  const table = {
    columns: matchColumns(headers, LAYER, choices, rows),
    rows,
    units: new Map(),
    names,
  };
  const origin = { fileName: isNamed ? "Khu đô thị Sông Mẫu.csv" : "a.csv", sheets: [] };
  const read = (contexts?: ImportContext[]) => {
    const about = aboutOf({ origin, ...(contexts ? { contexts } : {}) }, table);
    const marked = markTable({ headers, rows }, { ...BASE, about }, choices);
    return { about, cells: cells.map((_, r) => shown(marked, r)).join(" ") };
  };
  const first = read();
  const after = read(settledOf(answered(first.about.lines, answers)));
  const price = after.about.contexts.find((c) => c.priceUnit ?? c.priceBefore);
  return { first: first.cells, after: after.cells, leaves: unitToRemember(price) };
}

/** Every header, column and remembered unit, against the same file with nothing remembered. */
function sweep(isNamed: boolean, answers: AboutAnswers, headers: readonly string[] = HEADERS) {
  return headers.flatMap((header) =>
    COLUMNS.flatMap((cells) =>
      PAST.map((past) => {
        const file = { header, cells, isNamed, answers };
        const where = `«${header}» ${cells[0]}, ${past} remembered`;
        return {
          where,
          now: readAfter({ ...file, past }),
          plain: readAfter({ ...file, past: undefined }),
        };
      }),
    ),
  );
}

describe("a unit goes with the project it was remembered of", () => {
  it("a project nobody confirmed, or one the person said no to, asks about nothing", () => {
    for (const [said, answers] of [
      ["not answered", {}],
      ["another project", { project: "other" }],
    ] as const)
      for (const { where, now, plain } of sweep(false, answers))
        expect
          .soft(now, `the unit of a project nobody confirmed still speaks (${said}): ${where}`)
          .toEqual(plain);
  });

  it("the project changed and nothing else: the first one's unit neither asks nor is left behind", () => {
    const answers = { project: { project: { choice: DOI, name: "Khu đô thị Đồi Mẫu" } } };
    for (const { where, now, plain } of sweep(true, answers)) {
      const what = `the unit of one project asks about the file of another: ${where}`;
      expect.soft([now.after, now.leaves], what).toEqual([plain.after, plain.leaves]);
    }
  });
});

describe("the unit of the file taken back", () => {
  const answers = { priceUnit: { priceUnit: null } };

  it("under a header that says how it is read, the header does not bring it again", () => {
    const own = HEADERS.filter((h) => h !== "Giá" && h !== "Giá bán");
    for (const { where, now, plain } of sweep(true, answers, own)) {
      const what = `the unit a person took back is read from the header again: ${where}`;
      expect.soft([now.after, now.leaves], what).toEqual([plain.after, plain.leaves]);
    }
  });

  it("under a plain header a number in full is still asked by the remembered unit", () => {
    const file = { header: "Giá", cells: COLUMNS[2], isNamed: true, answers };
    const read = readAfter({ ...file, past: "Billion" });
    expect(read.after, "the remembered unit fell silent").toBe("4.65ty 4.7ty 4.8ty hỏi");
    expect(read.leaves).toBe("Billion");
  });
});

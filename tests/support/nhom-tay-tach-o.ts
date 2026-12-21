// The split groups the hand answers of the fixture o-nhieu-nghia give, the way the step of values and codes draws them:
// one group a column and a way of cutting, listing each part of its cells with its place (row NT-C3, E3 and E7).
// Shared by the screen test and the browser test so both read the hand answers one way. Relative imports: the browser
// test runs under Playwright, which does not resolve the `@/` paths.

import { label } from "../../src/modules/company-config";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";

export type HandPart = { text: string; to: "value" | "note" | "signal"; deposit?: boolean };
export type HandCell = {
  row: number;
  code: string;
  column: string;
  raw: string;
  split: boolean;
  parts?: HandPart[];
  deposit?: boolean;
};

/** Where the screen says a column reads its part: the standard field's word, or the column's own new field. */
export const FIELD_OF_COLUMN: Readonly<Record<string, string>> = {
  "Pháp lý": label("LegalStatus"),
  "Loại căn": label("PropertySubType"),
  "Phân khu": "Phân khu",
  "Tình trạng căn": "Tình trạng căn",
};

/**
 * The lines a split cell shows, one a part. Two parts read and a sale word (row 51): the hand answer lists both read
 * parts, and its note says the rest stays as written and asks as today (d-20261220T094128Z-16), so the field reads them
 * as one text, from the first to the last.
 */
export function handLines(c: HandCell): string[] {
  const where = (p: HandPart) =>
    p.to === "note" ? C.toNote : p.to === "signal" ? C.toProposal : FIELD_OF_COLUMN[c.column]!;
  const parts = c.parts ?? [];
  const read = parts.filter((p) => p.to === "value");
  const rest =
    read.length > 1
      ? [
          C.partTo(
            c.raw.slice(
              c.raw.indexOf(read[0]!.text),
              c.raw.lastIndexOf(read.at(-1)!.text) + read.at(-1)!.text.length,
            ),
            FIELD_OF_COLUMN[c.column]!,
          ),
        ]
      : [];
  return [
    ...rest,
    ...parts
      .filter((p) => read.length < 2 || p.to !== "value")
      .map((p) => C.partTo(p.text, where(p))),
  ];
}

/**
 * The groups the screen must show for the split cells of the rows kept, each the sorted lines of its parts as JSON, in
 * sorted order: a column and its way of cutting make one group, however many cells and spellings share it.
 */
export function handGroups(cells: readonly HandCell[], kept: (row: number) => boolean): string[] {
  const keys = new Set(
    cells
      .filter((c) => c.split && kept(c.row))
      .map((c) => JSON.stringify([c.column, handLines(c).sort()])),
  );
  return [...keys].map((k) => JSON.stringify((JSON.parse(k) as [string, string[]])[1])).sort();
}

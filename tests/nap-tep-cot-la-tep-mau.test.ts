// Row nap-tep-cot-la-cho-bam-giu, AC-7: over the 87 sample files, every column a standard field took is matched as it
// was before the row, and no file asks for more than four presses while the company has room. What the code before the row
// matched was drawn once from commit 514cce87d into cot-chuan-truoc-cot-la.json, with the same helper (cot-mau-87.ts).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { FIELD_LIMIT } from "@/modules/company-config";
import {
  isHeld,
  matchColumns,
  NO_CHOICES,
  type ColumnMatch,
  type LayerView,
} from "@/modules/imports";
import { heldGroups, heldQuestions } from "@/modules/imports/held-columns";

import { SAMPLES, sampleTables, standardOf, type Sample } from "./cot-mau-87";

const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const before = JSON.parse(
  readFileSync(join(SAMPLES, "cot-chuan-truoc-cot-la.json"), "utf8"),
) as Record<string, string[]>;

let files: { sample: Sample; columns: ColumnMatch[] }[] = [];
beforeAll(async () => {
  files = (await sampleTables()).map((sample) => ({
    sample,
    columns: matchColumns(sample.headers, EMPTY, NO_CHOICES, sample.rows),
  }));
}, 120_000);

describe("the 87 sample files (AC-7)", () => {
  it("are the ones the older code read, column for column", () => {
    expect(files.map((f) => f.sample.file).sort()).toEqual(Object.keys(before).sort());
    expect(files).toHaveLength(87);
    for (const { sample, columns } of files)
      expect(columns).toHaveLength(before[sample.file]!.length);
  });

  it("match every column as before, but for the named numbers that count up (AC-9)", () => {
    const changed = files.flatMap(({ sample, columns }) =>
      columns.flatMap((c, i) => {
        const [was, is] = [before[sample.file]![i]!, standardOf(c)];
        return was === is ? [] : [`${sample.file} «${c.header}»: ${was} → ${is}`];
      }),
    );
    // Seven were dropped as a row number though they have a name: they wait now. The eighth was asked for the same
    // reason, and its values name the very field its header hints at, so it is matched with no question (NT-B, AC-2).
    expect(changed).toEqual([
      "hinh-dang/nhieu-trang.xlsx «Diện tích (m²) · Thông thủy»: ask header-hint → Unit.livingArea fixed value-guess",
      "tieu-de/dot-1-khong-11.csv «10»: skip no-unit-column → block no-unit-column",
      "tieu-de/dot-2-co-07.csv «Tháng 10»: skip sequence → own",
      "tieu-de/dot-2-co-07.csv «Tháng 11»: skip sequence → own",
      "tieu-de/dot-2-co-07.csv «Tháng 12»: skip sequence → own",
      "tieu-de/dot-2-co-09.csv «Giá thuê»: skip sequence → own",
      "tieu-de/dot-2-khong-16.csv «7»: skip no-unit-column → block no-unit-column",
      "tieu-de/dot-2-khong-21.csv «10»: skip no-unit-column → block no-unit-column",
    ]);
  });

  it("ask for four presses at most, in every file whose waiting columns have room", () => {
    const asked = files.map(({ sample, columns }) => ({
      file: sample.file,
      presses: heldQuestions(columns),
      over: Math.max(0, columns.filter(isHeld).length - FIELD_LIMIT),
    }));
    expect(asked.filter((a) => a.over > 0).map((a) => a.file)).toEqual(["ghep-cot/vuot-tran.xlsx"]);
    expect(asked.filter((a) => a.over === 0 && a.presses > 4)).toEqual([]);
    // The numbers the owner approved the row by: 402 waiting columns, 128 presses, one more for each column over. 47 of
    // them were asked about alone; two of those held prices in billions, which are no longer doubted, and two presses less.
    expect(files.flatMap((f) => f.columns).filter(isHeld)).toHaveLength(402);
    expect(files.flatMap((f) => heldGroups(f.columns).alone)).toHaveLength(45);
    expect(asked.reduce((n, a) => n + a.presses + a.over, 0)).toBe(126);
  });

  it("make no custom field anywhere before a press (AC-1)", () => {
    const made = files.flatMap(({ sample, columns }) =>
      columns
        .filter((c) => c.target && !("standard" in c.target) && !("skip" in c.target))
        .map((c) => `${sample.file} «${c.header}»`),
    );
    expect(made, "fields nobody pressed for").toEqual([]);
  });
});

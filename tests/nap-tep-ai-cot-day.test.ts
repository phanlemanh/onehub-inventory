// E1 (c) of row NT-E (nap-tep-ai-de-xuat, AC-4, AC-9): a column named for a row of houses («dãy») is never offered as the
// building, because the owner keeps it a field of the company's own (Hỏi-2 of nap-tep-ghep-cot-theo-chuan, ledger line
// d-20261211T124623Z-21). The rule is narrow: that one field, and only when the name says nothing of a building too.
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { RawMeaning } from "@/ai/column-meaning";
import { readTable, type ColumnMatch } from "@/modules/imports";
import { guardSuggestions, requestOf, SUGGESTABLE_TARGETS } from "@/modules/imports/suggest";

import { asPersonMeetsIt, EMPTY_LAYER, type FileKey } from "../evals/nap-tep-ai/ban-lam";
import { missesOfReal, scoreAnswer } from "../evals/nap-tep-ai/cham";

const ROOT = join(import.meta.dirname, "..");
const BUILDING = { standard: "Unit.buildingName" };
const column = (index: number, header: string): ColumnMatch => ({
  index,
  header,
  target: { newField: { name: header, kind: "single_select", options: ["AD2", "PB4"] } },
  mark: "fixed",
  why: "code-part",
  learnLabel: null,
});
/** What is left of the answers, the n-th one for a column named `headers[n]`. */
const kept = (headers: string[], meanings: unknown[]) =>
  guardSuggestions(
    meanings.map((meaning, index) => ({ index, meaning, reason: "Có căn cứ." })) as RawMeaning[],
    {
      asked: headers.map((header, index) => ({ index, header, why: "code-part", values: [] })),
      columns: headers.map((h, i) => column(i, h)),
      layer: EMPTY_LAYER,
    },
  ).map((s) => [s.index, s.meaning]);

describe("a column named for a row of houses", () => {
  for (const name of [
    ...["Dãy", "DÃY", "dãy", "Day", "mã dãy", "Mã Dãy", "MA DAY", "tên dãy", "Dãy nhà", "Dãy số"],
    ...["ma_day", "Khu/Dãy", "Dãy thấp tầng", " Dãy  ", "Dãy".normalize("NFD")],
  ])
    it(`«${name}» is not offered as the building`, () =>
      expect(kept([name], [BUILDING])).toEqual([]));

  for (const name of [
    ...["Toà/Dãy", "Dãy / Tòa", "TOA - DAY", "Block (dãy)", "Dãy/Tower", "Building or day"],
    ...["Toà", "Tòa nhà", "Block", "Tower", "Building", "Khu", "Ngày", "Holiday"],
  ])
    it(`control: «${name}» is still offered as the building`, () =>
      expect(kept([name], [BUILDING])).toEqual([[0, BUILDING]]));

  it("keeps every other guess of that column", () => {
    const others = SUGGESTABLE_TARGETS.filter((t) => t !== "Unit.buildingName");
    for (const standard of others)
      expect(kept(["mã dãy"], [{ standard }]), standard).toEqual([[0, { standard }]]);
    const custom = { name: "Dãy nhà", kind: "text", options: [] };
    expect(kept(["mã dãy"], [{ custom }])).toEqual([[0, { custom }]]);
  });

  it("leaves the building free for the column that is one", () =>
    expect(kept(["mã dãy", "Tower"], [BUILDING, BUILDING])).toEqual([[1, BUILDING]]));
});

describe("the files of E6 with such a column, when the model calls it a building", () => {
  const keysOf = (path: string) =>
    JSON.parse(readFileSync(join(ROOT, path), "utf8")) as Record<string, unknown>;
  const EVALS = "evals/nap-tep-ai";
  const REAL = "tests/fixtures/nhap-excel/ghep-cot";
  const scored = async (path: string, key: FileKey, answers: Record<number, unknown>) => {
    const name = basename(path);
    const t = await readTable(new File([readFileSync(join(ROOT, path))], name), name);
    if (!t.ok) throw new Error(`cannot read ${name}`);
    const met = asPersonMeetsIt(t.headers, t.rows, key);
    const raw = Object.entries(answers).map(([index, meaning]) => ({
      index: Number(index),
      meaning,
      reason: "Có căn cứ.",
    })) as RawMeaning[];
    const asked = requestOf(met.columns, t.rows);
    for (const r of raw) expect(asked.map((a) => a.index)).toContain(r.index);
    const guesses = guardSuggestions(raw, { asked, columns: met.columns, layer: EMPTY_LAYER });
    return { ...scoreAnswer(name, key, met, asked, raw), kept: guesses.map((g) => g.index) };
  };

  for (const [file, index] of [
    ["a-05.csv", 3],
    ["a-11.csv", 3],
    ["c-04.csv", 2],
  ] as const)
    it(`${file}: the column stays as the three tiers left it, which its key takes`, async () => {
      const key = keysOf(`${EVALS}/dap-an.json`)[file] as FileKey;
      const { score, mismatches, kept } = await scored(`${EVALS}/${file}`, key, {
        [index]: BUILDING,
      });
      // The key of a-05.csv takes the building too, so its score alone would stay right without the rule.
      expect(kept).toEqual([]);
      expect([score.wrong, score.columnsRight, mismatches]).toEqual([0, score.tiersRight, []]);
    });

  it("dang-that.xlsx: the two wrong answers of the first paid run leave 18 of 19 columns right", async () => {
    const { columns: key } = keysOf(`${REAL}/dap-an.json`)["dang-that.xlsx"] as {
      columns: FileKey;
    };
    const { score, mismatches } = await scored(`${REAL}/dang-that.xlsx`, key, {
      2: BUILDING,
      9: { standard: "Listing.standardStatus" },
    });
    expect([score.columnsRight, score.questions, missesOfReal(score)]).toEqual([18, 0, []]);
    expect(mismatches).toEqual([
      "answer key mismatch: dang-that.xlsx cột 9 «Tình trạng căn» → Listing.standardStatus",
    ]);
  });
});

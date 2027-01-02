// Task 4 of NT-C3 (AC-3, AC-4 at the unit level; E3/E4 on the screen and E9–E11 on Postgres come later), written before
// the code: every row the import creates with a sale word gets one proposal, asked once for all of them with their count;
// nothing changes until a person says yes; a yes sets «Ngừng hẳn · Chủ bán nơi khác» on every row whose status column
// does not say otherwise, a row whose status column says otherwise asks its own question; the answer travels in
// `choices.proposals`, never among the value answers the dictionary learns from.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { fold } from "@/modules/company-config";
import {
  cellKey,
  NO_CHOICES,
  readTable,
  type Choices,
  type LayerView,
  type MarkedTable,
  type Question,
} from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";

import { markKept as markTable } from "./cot-cho";

const TODAY = "2026-12-20";
const BASE: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
/** A company with its note field, so a note part of a cell that splits has a place to go (rule 56, S4 round 3 t5). */
const NOTE_LAYER: LayerView = {
  ...BASE,
  fields: [{ code: "gc", name: NOTE_HEADER, kind: "text", options: [] }],
};
const CATALOG = { kind: "catalog" as const, via: "catalog" as const };
const ctxOf = (
  rows: readonly (readonly string[])[],
  listed: readonly string[] = [],
  layer: LayerView = BASE,
) => ({
  layer,
  today: TODAY,
  units: new Map(rows.map((r) => [fold(r[0]!), { ...CATALOG, unitKeys: [`k-${fold(r[0]!)}`] }])),
  listed: new Set(listed.map((code) => `k-${fold(code)}`)),
});

type Proposal = Extract<Question, { kind: "status-proposal" }>;
const proposalsOf = (t: MarkedTable): Proposal[] =>
  t.questions.filter((q): q is Proposal => q.kind === "status-proposal");
const SOLD = { standardStatus: "Withdrawn", withdrawnReason: "sold_elsewhere" };

const HEADERS = ["Mã căn", "Pháp lý", "Trạng thái"];
const ROWS = [
  ["TO-1", "Sổ hồng, đã bán", ""],
  ["TO-2", "HĐMB - đã bán", "Đang bán"],
  ["TO-3", "Sổ hồng", "Đang bán"],
  ["TO-4", "HĐMB; bán rồi", ""],
  ["TO-5", "HĐMB", ""],
];
const mark = (
  choices: Choices = NO_CHOICES,
  rows = ROWS,
  listed: string[] = [],
  layer: LayerView = BASE,
) => markTable({ headers: HEADERS, rows }, ctxOf(rows, listed, layer), choices);
const withProposal = (sold: boolean): Choices => ({ ...NO_CHOICES, proposals: { sold } });

describe("one question for every row that says the unit is sold (AC-4)", () => {
  it("asks once, with the rows, the cells and the rows whose status column says otherwise", () => {
    expect(proposalsOf(mark()), "one question a row").toEqual([
      { kind: "status-proposal", signal: "sold", rows: [0, 1, 3], cells: 3, against: [1] },
    ]);
  });

  it("a row with two sale cells counts once among the rows and twice among the cells", () => {
    const rows = [["TO-1", "Sổ hồng, đã bán", "Đang bán, đã bán"], ...ROWS.slice(1)];
    const [q] = proposalsOf(mark(NO_CHOICES, rows));
    expect([q?.rows, q?.cells]).toEqual([[0, 1, 3], 4]);
  });

  it("no sale word, no question", () => {
    const rows = ROWS.map((r) => [r[0]!, r[1]!.replace(/[,;-] *(đã bán|bán rồi)/, ""), r[2]!]);
    expect(proposalsOf(mark(NO_CHOICES, rows))).toEqual([]);
  });
});

describe("nothing changes before a person says yes (AC-3)", () => {
  /** The same file with every sale part taken out of its cells, as if it never said sold. */
  const unsaid = ROWS.map((r) => [r[0]!, r[1]!.replace(/ *[,;-] *(đã bán|bán rồi)$/, ""), r[2]!]);
  const statusOf = (t: MarkedTable) => t.cells.map((r) => [r[2]!.mark, r[2]!.value, r[2]!.why]);

  it.each([
    ["unanswered", NO_CHOICES],
    ["refused", withProposal(false)],
  ])("%s: no row takes a status and every status cell reads as with no sale word", (_, choices) => {
    const t = mark(choices);
    expect(
      [t.rows.map((r) => r.statusTaken ?? null), statusOf(t)],
      "status changed before anyone said yes",
    ).toEqual([ROWS.map(() => null), statusOf(mark(NO_CHOICES, unsaid))]);
  });

  it("refusing is the same table as not answering", () => {
    expect(mark(withProposal(false))).toEqual(mark());
  });
});

describe("a yes sets the proposal on every row it covers (AC-3)", () => {
  it("rows whose status column agrees or is empty take «Ngừng hẳn · Chủ bán nơi khác»; others are left as they were", () => {
    const t = mark(withProposal(true));
    expect(t.rows.map((r) => r.statusTaken ?? null)).toEqual([SOLD, null, null, SOLD, null]);
  });

  it("a row whose status column says otherwise asks its own question: both are shown, neither is chosen", () => {
    const t = mark(withProposal(true));
    // Q11 (settled 20/12): with no answer the row keeps the status the file wrote («Đang bán», Active) — the cell asks
    // and carries that reading; the proposal is not taken for it.
    expect([t.cells[1]![2]!.mark, t.cells[1]![2]!.value, t.cells[1]![2]!.why]).toEqual([
      "ask",
      "Active",
      "proposal-against",
    ]);
    expect(t.rows[1]!.statusTaken, "the proposal was taken for a contested row").toBeUndefined();
    expect(t.cells[2]![2]!.value, "a row with no sale word changed").toBe("Active");
  });

  it("the question stays after the yes, so the screen shows what was said", () => {
    expect(proposalsOf(mark(withProposal(true)))).toEqual(proposalsOf(mark()));
  });
});

describe("a proposal is not a value answer (AC-4)", () => {
  it("a yes leaves every cell but the contested status cell as it was, and no cell reads as chosen", () => {
    const before = mark().cells;
    const after = mark(withProposal(true)).cells;
    const changed = after.flatMap((r, i) =>
      r.flatMap((c, j) => (JSON.stringify(c) === JSON.stringify(before[i]![j]) ? [] : [[i, j]])),
    );
    expect(changed, "a proposal reached the dictionary").toEqual([[1, 2]]);
    expect(after.flat().filter((c) => c.why === "chosen")).toEqual([]);
  });

  it("positive control: a person's own answer for a cell does read as chosen", () => {
    const t = mark({ ...withProposal(true), cells: { [cellKey(1, 2)]: { value: "Active" } } });
    expect(t.cells.flat().filter((c) => c.why === "chosen")).toHaveLength(1);
  });
});

describe("only rows the import creates carry a note and a proposal (Q10)", () => {
  // The company has its note field, so a note part of a split cell has a place to go (with none, every such cell stays
  // whole and no row could carry a note at all).
  it("a row whose unit is already listed and a row left out for a repeated unit carry neither", () => {
    const rows = [...ROWS, ["TO-1", "Sổ đỏ, chủ đi vắng, đã bán", ""]];
    const t = mark(withProposal(true), rows, ["TO-2"], NOTE_LAYER);
    expect(
      t.rows.map((r) => [r.fate, r.note ?? null, r.proposal ?? null, r.statusTaken ?? null]),
    ).toEqual([
      ["create", null, "sold", SOLD],
      ["listed", null, null, null],
      ["create", null, null, null],
      ["create", null, "sold", SOLD],
      ["create", null, null, null],
      ["blocked", null, null, null],
    ]);
    expect(proposalsOf(t).map((q) => [q.rows, q.against])).toEqual([[[0, 3], []]]);
  });

  // «Sổ đỏ» is no value the column reads, so that cell gives no note on any row: the same check again with a cell whose
  // note part does reach a created row (the control below).
  it("a listed row and a repeated row whose cell has a note part carry neither", () => {
    const cell = "Sổ hồng, chủ đi vắng, đã bán";
    const rows = [...ROWS, ["TO-1", cell, ""], ["TO-8", cell, ""]];
    const t = mark(withProposal(true), rows, ["TO-8"], NOTE_LAYER);
    expect(
      [5, 6].map((r) => [t.rows[r]!.fate, t.rows[r]!.note ?? null, t.rows[r]!.proposal ?? null]),
    ).toEqual([
      ["blocked", null, null],
      ["listed", null, null],
    ]);
  });

  it("positive control: the same cell on a row the import creates carries the note and the proposal", () => {
    const rows = [...ROWS, ["TO-6", "Sổ hồng, chủ đi vắng, đã bán", ""]];
    const t = mark(withProposal(true), rows, [], NOTE_LAYER);
    expect([t.rows[5]!.fate, t.rows[5]!.note ?? null, t.rows[5]!.proposal ?? null]).toEqual([
      "create",
      "chủ đi vắng",
      "sold",
    ]);
  });
});

describe("the fixture: one question over its sold rows", () => {
  it("asks once for every created row the hand answers give a proposal, with the rows that disagree", async () => {
    const dir = join(import.meta.dirname, "fixtures", "nhap-excel", "o-nhieu-nghia");
    const name = "o-nhieu-nghia.xlsx";
    const file = await readTable(new File([readFileSync(join(dir, name))], name), name);
    if (!file.ok) throw new Error(file.problem);
    const hand = JSON.parse(readFileSync(join(dir, "dap-an.json"), "utf8")) as {
      rows: { row: number; proposal: string | null; against: boolean }[];
    };
    const t = markTable({ headers: file.headers, rows: file.rows }, ctxOf(file.rows), NO_CHOICES);
    const created = (r: number) => t.rows[r]!.fate === "create";
    const want = hand.rows.filter((r) => r.proposal === "sold").map((r) => r.row - 1);
    const [q, ...more] = proposalsOf(t);
    expect([q?.rows, more]).toEqual([want.filter(created), []]);
    expect(q?.against).toEqual(
      hand.rows.filter((r) => r.against && created(r.row - 1)).map((r) => r.row - 1),
    );
  });
});

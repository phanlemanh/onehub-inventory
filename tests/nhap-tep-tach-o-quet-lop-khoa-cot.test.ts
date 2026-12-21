// Rule 56 class sweep of NT-C3 (Q11, written before the fix): an answer must land only on the cells it was asked about.
// A question a spelling causes is asked about every cell of that spelling and is answered under the column's key; a
// question one row causes — its status cell contested by its own sale word, or a withdrawal its own row gives no reason
// for — is answered for that row alone, under the row's key, and never remembered. With no answer, a contested row
// writes its status as the file wrote it. Table of paths: _acceptance/nap-tep-tach-o-nhieu-nghia/evidence/quet-lop-khoa-cot.md.
import { describe, expect, it } from "vitest";

import { fold } from "@/modules/company-config";
import {
  cellKey,
  cellsAt,
  markTable,
  NO_CHOICES,
  valueKey,
  writtenValueOf,
  type Choices,
  type LayerView,
  type MarkedTable,
  type Question,
} from "@/modules/imports";

const BASE: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const CATALOG = { kind: "catalog" as const, via: "catalog" as const };
const ctxOf = (rows: readonly (readonly string[])[]) => ({
  layer: BASE,
  today: "2026-12-20",
  units: new Map(rows.map((r) => [fold(r[0]!), { ...CATALOG, unitKeys: [`k-${fold(r[0]!)}`] }])),
  listed: new Set<string>(),
});
const SOLD = { standardStatus: "Withdrawn", withdrawnReason: "sold_elsewhere" };
type ValueQ = Extract<Question, { kind: "value" }>;
const valueQuestions = (t: MarkedTable) =>
  t.questions.filter((q): q is ValueQ => q.kind === "value");

const HEADERS = ["Mã căn", "Pháp lý", "Trạng thái"];
const STATUS = 2;
/** Two rows against their status column with the same spelling, one against with an unknown spelling, and controls. */
const ROWS = [
  ["TO-1", "Sổ hồng, đã bán", "Đang bán"],
  ["TO-2", "HĐMB - đã bán", "Đang bán"],
  ["TO-3", "Sổ hồng", "Đang bán"],
  ["TO-4", "HĐMB", "Còn hàng"],
  ["TO-5", "Sổ hồng; đã bán", "Còn hàng"],
  ["TO-6", "Sổ hồng", "Còn hàng"],
];
const mark = (choices: Partial<Choices> = {}, rows = ROWS, headers = HEADERS) =>
  markTable({ headers, rows }, ctxOf(rows), { ...NO_CHOICES, ...choices });
const YES = { proposals: { sold: true } };
const status = (t: MarkedTable) =>
  t.cells.map((r) => [r[STATUS]!.mark, r[STATUS]!.value, r[STATUS]!.why]);

describe("a contested status cell is asked for its own row (Q11)", () => {
  it("each contested row asks its own question under its row's key; the spelling's question leaves it out", () => {
    const qs = valueQuestions(mark(YES)).filter((q) => q.column === STATUS);
    expect(qs.map((q) => [q.key, q.why, q.row ?? null, q.cells])).toEqual([
      [cellKey(0, STATUS), "proposal-against", 0, 1],
      [cellKey(1, STATUS), "proposal-against", 1, 1],
      [valueKey(STATUS, "Còn hàng"), "unknown-value", null, 2],
      [cellKey(4, STATUS), "proposal-against", 4, 1],
    ]);
  });

  it("(a) two rows with the same spelling: answering one changes only that row", () => {
    const before = status(mark(YES));
    const t = mark({ ...YES, cells: { [cellKey(1, STATUS)]: { value: "Incomplete" } } });
    const changed = status(t).flatMap((s, r) =>
      JSON.stringify(s) === JSON.stringify(before[r]) ? [] : [r],
    );
    expect(changed, "a row answer landed on another row").toEqual([1]);
    expect(status(t)[1]).toEqual(["fixed", "Incomplete", "chosen"]);
  });

  it("(a) a status the import cannot set is no answer: the row still asks", () => {
    const t = mark({ ...YES, cells: { [cellKey(1, STATUS)]: { value: "Pending" } } });
    expect(status(t)).toEqual(status(mark(YES)));
  });

  it("(a) a row answer that takes the proposal withdraws that row alone, sold elsewhere", () => {
    const t = mark({ ...YES, cells: { [cellKey(0, STATUS)]: { value: "Withdrawn" } } });
    expect(t.rows.map((r) => r.statusTaken ?? null)).toEqual([SOLD, null, null, null, null, null]);
  });

  it("(a) a row answer of none keeps that row's status as the file wrote it, asking nothing more", () => {
    const t = mark({ ...YES, cells: { [cellKey(0, STATUS)]: { value: null } } });
    expect(status(t)[0]).toEqual(status(mark())[0]);
  });

  it("(a) an answer to the spelling's question does not land on the contested row of that spelling", () => {
    const t = mark({
      ...YES,
      values: { [valueKey(STATUS, "Còn hàng")]: { value: "Active", remember: false } },
    });
    expect([status(t)[3]![1], status(t)[5]![1]]).toEqual(["Active", "Active"]);
    expect(status(t)[4], "a column answer landed on a contested row").toEqual([
      "ask",
      null,
      "proposal-against",
    ]);
  });

  it("(a) a row answer outside a contested row changes nothing", () => {
    const t = mark({ ...YES, cells: { [cellKey(2, STATUS)]: { value: "Incomplete" } } });
    expect(status(t)).toEqual(status(mark(YES)));
  });

  it("(c) with no answer a contested row writes its status as the file wrote it", () => {
    const t = mark(YES);
    const plain = mark();
    expect(
      t.cells.map((r) => writtenValueOf(r[STATUS]!)),
      "status changed without an answer",
    ).toEqual(plain.cells.map((r) => writtenValueOf(r[STATUS]!)));
    expect(t.cells.map((r) => writtenValueOf(r[STATUS]!))).toEqual([
      "Active",
      "Active",
      "Active",
      null,
      null,
      null,
    ]);
    expect(status(t)[0]).toEqual(["ask", "Active", "proposal-against"]);
  });

  it("(c) any other cell that asks writes nothing, as before", () => {
    const t = mark(YES);
    const asking = t.cells.flat().filter((c) => c.mark === "ask" && c.why !== "proposal-against");
    expect(asking.length).toBeGreaterThan(0);
    expect(asking.map(writtenValueOf)).toEqual(asking.map(() => null));
  });
});

describe("a withdrawal its own row gives no reason for is asked for that row (sweep: status-needs)", () => {
  const headers = ["Mã căn", "Trạng thái", "Lý do ngừng"];
  const rows = [
    ["TO-1", "Ngừng hẳn", "Chủ bán nơi khác"],
    ["TO-2", "Ngừng hẳn", ""],
    ["TO-3", "Ngừng hẳn", ""],
  ];
  const at = 1;

  it("each such row asks under its own key", () => {
    const qs = valueQuestions(mark({}, rows, headers)).filter((q) => q.column === at);
    expect(qs.map((q) => [q.key, q.why, q.row ?? null])).toEqual([
      [cellKey(1, at), "status-needs", 1],
      [cellKey(2, at), "status-needs", 2],
    ]);
  });

  it("answering one changes that row alone; the row with a reason keeps its withdrawal", () => {
    const before = mark({}, rows, headers).cells.map((r) => r[at]);
    const t = mark({ cells: { [cellKey(1, at)]: { value: "Active" } } }, rows, headers);
    const changed = t.cells.flatMap((r, i) =>
      JSON.stringify(r[at]) === JSON.stringify(before[i]) ? [] : [i],
    );
    expect(changed, "a row answer landed on another row").toEqual([1]);
    expect([t.cells[1]![at]!.value, t.cells[0]![at]!.value]).toEqual(["Active", "Withdrawn"]);
  });
});

describe("a question a spelling causes is asked about every cell of it (sweep: by design)", () => {
  it("one question names every cell of the spelling, and its answer reads them all", () => {
    const [q] = valueQuestions(mark()).filter((x) => x.column === STATUS);
    expect([q?.key, q?.cells, q?.row ?? null]).toEqual([valueKey(STATUS, "Còn hàng"), 3, null]);
    const t = mark({
      values: { [valueKey(STATUS, "Còn hàng")]: { value: "Active", remember: false } },
    });
    expect([3, 4, 5].map((r) => t.cells[r]![STATUS]!.value)).toEqual([
      "Active",
      "Active",
      "Active",
    ]);
  });
});

describe("row answers in batches are counted in the whole file", () => {
  it("a batch reads the answers of its own rows at its own place and no other", () => {
    const cells = {
      [cellKey(3, 2)]: { value: "Active" },
      [cellKey(205, 2)]: { value: "Pending" },
      [cellKey(400, 2)]: { value: null },
    };
    expect(cellsAt(cells, 200, 200)).toEqual({ [cellKey(5, 2)]: { value: "Pending" } });
    expect(cellsAt(cells, 0, 200)).toEqual({ [cellKey(3, 2)]: { value: "Active" } });
    expect(cellsAt(undefined, 0, 200)).toEqual({});
  });
});

describe("a price question and a repeated code (sweep: by design)", () => {
  it("a price the column cannot read is asked of every cell of its spelling, and its answer reaches those cells alone", () => {
    const headers = ["Mã căn", "Giá"];
    const rows = [
      ["TO-1", "3"],
      ["TO-2", "3"],
      ["TO-3", "3"],
      ["TO-4", "300"],
      ["TO-5", "300"],
    ];
    const qs = valueQuestions(mark({}, rows, headers)).filter((q) => q.column === 1);
    expect(qs.map((q) => [q.key, q.why, q.cells])).toEqual([
      [valueKey(1, "300"), "price-unread", 2],
    ]);
    const t = mark(
      { values: { [valueKey(1, "300")]: { value: "3", remember: false } } },
      rows,
      headers,
    );
    const reached = t.cells.flatMap((r, i) => (r[1]!.why === "chosen" ? [i] : []));
    expect(reached, "the answer reached a cell its question did not count").toEqual([3, 4]);
  });

  it("a code on several rows is answered with the row that makes the listing", () => {
    const rows = [
      ["TO-1", "HĐMB", ""],
      ["TO-1", "Sổ hồng", ""],
    ];
    const [q] = mark({}, rows).questions.filter((x) => x.kind === "unit-repeated");
    expect(q && "key" in q ? q.key : null).toBe(valueKey(0, "TO-1"));
    const t = mark({ values: { [valueKey(0, "TO-1")]: { value: "2", remember: false } } }, rows);
    expect(t.rows.map((r) => r.fate)).toEqual(["blocked", "create"]);
  });
});

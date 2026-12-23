// Row NT-D (nap-tep-boi-canh-va-bo-sung), E8: what the machine supplies for a file, on the hand-written answers of
// tests/fixtures/nhap-excel/boi-canh/dap-an-dong-nhom.json. One describe, run by name from the record's chay.sh.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { ListingPropertySubType } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import {
  contextAt,
  fillsOf,
  finishColumnOf,
  kindAnswerKey,
  markTable,
  NO_CHOICES,
  storiesIn,
  supplementRow,
  type Fill,
  type ImportContext,
  type LayerView,
  type SupplementAnswers,
  type UnitFound,
} from "@/modules/imports";

interface KindCase {
  id: string;
  /** Null: the file has no such column. */
  cell: string | null;
  /** «kinds» is written by the cell's word; the question it answers is the one about the context's kind. */
  answer: SupplementAnswers;
  writes: ListingPropertySubType | null;
  source?: string;
  fill: Partial<Fill> | null;
}
const ANSWERS = JSON.parse(
  readFileSync(
    new URL("./fixtures/nhap-excel/boi-canh/dap-an-dong-nhom.json", import.meta.url),
    "utf8",
  ),
) as { kind: KindCase[]; stories: [string, number | null][] };

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const UNIT = label("Unit");
const KIND = label("PropertySubType");
const FINISH = "Tình trạng hoàn thiện";
const SONG_MAU = { choice: { subdivisionKey: "song-mau" }, name: "Khu đô thị Sông Mẫu" };
const FILE: ImportContext[] = [
  { scope: "file", project: SONG_MAU, source: "file-name" },
  { scope: "file", complexName: "Khu Bến Thuyền", source: "file-name" },
  { scope: "file", propertySubType: "Townhouse", source: "file-name" },
];

function read(
  headers: string[],
  rows: string[][],
  a: SupplementAnswers,
  all: ImportContext[] = FILE,
  units: [string, UnitFound][] = [],
) {
  const marked = markTable(
    { headers, rows },
    { layer: LAYER, today: "2026-12-22", units: new Map(units), listed: new Set() },
    NO_CHOICES,
  );
  const kindAt = headers.indexOf(KIND);
  const finishAt = headers.indexOf(FINISH);
  return {
    marked,
    fills: fillsOf(marked, rows, all, a),
    writes: rows.map((row, r) =>
      supplementRow(
        contextAt(all, r, row),
        {
          ...(kindAt >= 0 ? { kind: { text: row[kindAt]!, cell: marked.cells[r]![kindAt]! } } : {}),
          ...(finishAt >= 0 ? { finish: row[finishAt]! } : {}),
        },
        a,
      ),
    ),
  };
}
const about = (kind: ListingPropertySubType, a: SupplementAnswers): SupplementAnswers =>
  a.kinds
    ? {
        ...a,
        kinds: Object.fromEntries(
          Object.entries(a.kinds).map(([word, said]) => [kindAnswerKey(kind, word), said]),
        ),
      }
    : a;
const kindCase = (c: KindCase) =>
  c.cell === null
    ? read([UNIT], [["LK05-12"]], about("Townhouse", c.answer))
    : read([UNIT, KIND], [["LK05-12", c.cell]], about("Townhouse", c.answer));
const byId = (id: string) => ANSWERS.kind.find((c) => c.id === id)!;

describe("supplement rules", () => {
  it("the company's word stays until somebody answers", () => {
    expect(
      kindCase(byId("khac-chua")).writes[0]!.kind,
      "company cell «Biệt thự» overwritten without an answer",
    ).toBeUndefined();
  });

  it("a formula's error is not an empty cell", () => {
    expect(
      kindCase(byId("loi")).writes[0]!.kind,
      "formula error taken as an empty cell",
    ).toBeUndefined();
  });

  it("the number of stories waits for «Lấy»", () => {
    const table = (a: SupplementAnswers) =>
      read([UNIT, FINISH], [["LK05-12", "Thô 5 tầng"]], a).writes[0]!.stories;
    expect(table({}), "stories written before «Lấy»").toBeUndefined();
    expect(table({ stories: "blank" })).toBeUndefined();
    expect(table({ stories: "take" })).toEqual({ value: 5, source: "File" });
  });

  it("only the four fields are ever supplied, each under one of the four marks", () => {
    const headers = [UNIT, KIND, FINISH, label("DirectionFaces"), label("LivingArea")];
    const rows = [
      ["LK05-12", "", "Thô 5 tầng", "", ""],
      ["LK05-13", "Biệt thự", "Thô", "Đông Nam", ""],
      ["LK05-14", "Nhà phố", "5 tầng hướng Đông", "", "90"],
    ];
    for (const a of [{}, { stories: "take" }, { blank: ["project", "kind"] }] as const) {
      const { fills, writes } = read(headers, rows, a as SupplementAnswers);
      for (const field of new Set([
        ...fills.map((f) => f.field as string),
        ...writes.flatMap((w) => Object.keys(w)),
      ]))
        expect(["project", "complex", "kind", "stories"], `${field} supplemented`).toContain(field);
      for (const f of fills) expect(["keep", "fixed", "ask", "block"]).toContain(f.mark);
    }
  });

  it.each(ANSWERS.kind.map((c) => [c.id, c] as const))("the kind of unit: %s", (_, c) => {
    const { writes, fills } = kindCase(c);
    expect(writes[0]!.kind).toEqual(
      c.writes === null ? undefined : { value: c.writes, source: c.source },
    );
    const mine = fills.filter((f) => f.field === "kind");
    if (c.fill === null) expect(mine).toEqual([]);
    else {
      expect(mine).toHaveLength(1);
      expect(mine[0]).toMatchObject({ value: "Townhouse", source: "file-name", ...c.fill });
    }
  });

  it("the table answers every pair: four cells, four answers", () => {
    const cellOf = (c: KindCase) =>
      ({ "": "empty", "Nhà phố": "same", "Biệt thự": "other", "#REF!": "error" })[c.cell ?? "-"];
    const saidOf = (c: KindCase) =>
      Object.values(c.answer.kinds ?? {})[0] ?? c.answer.blank?.[0] ?? "none";
    const pairs = new Set(
      ANSWERS.kind.flatMap((c) => (cellOf(c) ? [`${cellOf(c)} ${saidOf(c)}`] : [])),
    );
    const every = ["empty", "same", "other", "error"].flatMap((c) =>
      ["none", "keep", "change", "kind"].map((a) => `${c} ${a}`),
    );
    expect([...pairs].toSorted(), "a pair of the matrix has no answer").toEqual(every.toSorted());
  });

  it("one answer is about one proposal: another kind for the same word is another question", () => {
    const all: ImportContext[] = [
      { scope: "group", from: 0, to: 1, propertySubType: "Townhouse", source: "group-row" },
      {
        scope: "group",
        from: 1,
        to: 2,
        propertySubType: "Single Family Residence",
        source: "group-row",
      },
    ];
    const rows = [
      ["LK05-12", label("SubTypeCondominium")],
      ["LK05-13", label("SubTypeCondominium")],
    ];
    const said = {
      kinds: { [kindAnswerKey("Townhouse", label("SubTypeCondominium"))]: "change" as const },
    };
    const { writes, fills } = read([UNIT, KIND], rows, said, all);
    expect(writes[0]!.kind).toEqual({ value: "Townhouse", source: "Typed" });
    expect(
      writes[1]!.kind,
      "a question nobody answered changed the company's word",
    ).toBeUndefined();
    expect(fills.map((f) => [f.value, f.mark])).toEqual([
      ["Townhouse", "fixed"],
      ["Single Family Residence", "ask"],
    ]);
    // Back on the first step the file turns out to be about villas: the answer about town houses says nothing of them.
    const villas: ImportContext[] = [
      { scope: "file", propertySubType: "Single Family Residence", source: "person" },
    ];
    expect(
      read([UNIT, KIND], rows, said, villas).writes.map((w) => w.kind),
      "a question nobody answered changed the company's word",
    ).toEqual([undefined, undefined]);
  });

  // The number of stories is read from the column that says how far the house is finished, never from a column of days.
  it.each([
    [["Ngày bàn giao", "Hoàn thiện"], 1],
    [["Thời gian bàn giao", "Bàn giao"], 1],
    [["Bàn giao", "Tình trạng hoàn thiện"], 1],
    [["Ngày hoàn thiện", "Bàn giao thô/hoàn thiện"], 1],
    [["Mã căn", "Tiêu chuẩn bàn giao"], 1],
    [["Mã căn", "Ngày bàn giao"], -1],
    [["Mã căn", "NGAY BAN GIAO"], -1],
    [["Mã căn", "Quý bàn giao"], -1],
    [["Mã căn", "Quy ban giao"], -1],
    [["Mã căn", "Năm hoàn thiện"], -1],
    [["Mã căn", "Hạn_bàn giao"], -1],
    // A word of time without its accents is another word here.
    [["Mã căn", "Quy cách hoàn thiện"], 1],
    [["Mã căn", "Quy  cách bàn giao"], 1],
    [["Mã căn", "QUY CACH HOAN THIEN"], 1],
    [["Mã căn", "Quy chuẩn bàn giao"], 1],
    [["Mã căn", "Hoàn thiện thang máy"], 1],
  ] as const)("of the columns %j the finish is column %d", (headers, at) => {
    const columns = headers.map((header, index) => ({ index, header, target: null }));
    expect(
      finishColumnOf(columns as never),
      "the stories were looked for in a column of days",
    ).toBe(at);
  });

  it.each(ANSWERS.stories)("«%s» says %s stories", (text, stories) => {
    expect(storiesIn(text)).toBe(stories);
  });

  it("project and subdivision go to waiting units only, and never where the row's own cell says it", () => {
    const rows = [["A1-01"], ["LK05-12"], ["LK05-13"]];
    const found: [string, UnitFound][] = [
      ["a1-01", { kind: "catalog", via: "catalog", unitKeys: ["u1"] }],
    ];
    const { fills, writes } = read([UNIT], rows, {}, FILE, found);
    expect(fills.filter((f) => f.field === "project")).toEqual([
      { field: "project", value: SONG_MAU.name, cells: 2, mark: "fixed", source: "file-name" },
    ]);
    expect(fills.filter((f) => f.field === "complex")).toEqual([
      { field: "complex", value: "Khu Bến Thuyền", cells: 2, mark: "fixed", source: "file-name" },
    ]);
    expect(writes[1]).toMatchObject({ project: SONG_MAU, complex: "Khu Bến Thuyền" });

    const byColumn: ImportContext[] = [
      { scope: "column", column: 1, text: "song mau", project: SONG_MAU, source: "column" },
    ];
    const own = read([UNIT, "Dự án"], [["LK05-12", "Sông Mẫu"]], {}, byColumn);
    expect(own.fills).toEqual([]);
    expect(own.writes[0]).toMatchObject({ project: SONG_MAU });
  });

  it("«Để trống» on the project leaves its subdivision out too", () => {
    const { writes, fills } = read([UNIT], [["LK05-12"]], { blank: ["project"] });
    expect(writes[0]).toEqual({ kind: { value: "Townhouse", source: "Supplemented" } });
    expect(fills.map((f) => [f.field, f.mark])).toEqual([
      ["project", "keep"],
      ["complex", "keep"],
      ["kind", "fixed"],
    ]);
  });

  it("counts the rows the import creates, one line for each value", () => {
    const all: ImportContext[] = [
      ...FILE.slice(0, 1),
      { scope: "sheet", from: 0, to: 2, propertySubType: "Townhouse", source: "sheet-name" },
      { scope: "sheet", from: 2, to: 4, propertySubType: "Condominium", source: "sheet-name" },
    ];
    const rows = [["LK05-12"], ["LK05-13"], ["LK05-14"], ["LK05-14"]];
    const { fills } = read([UNIT], rows, {}, all);
    expect(fills.filter((f) => f.field === "kind").map((f) => [f.value, f.cells])).toEqual([
      ["Townhouse", 2],
      ["Condominium", 1],
    ]);
  });
});

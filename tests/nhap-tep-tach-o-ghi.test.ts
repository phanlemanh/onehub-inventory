// Task 5 of NT-C3 at the unit level (the writes themselves are tests/db/nhap-tep-tach-o.db.test.ts), written before the
// code: where a row's note goes (the company's note field, or the file's own note column read as data, never a label),
// when a note cannot be kept (no field for it, too long after what the file wrote),
// the note of every row read again at the last batch exactly as each batch read it, and the cell of a new field read at
// the last batch with its row and the key its answer was given under.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { fold, TEXT_VALUE_LIMIT } from "@/modules/company-config";
import {
  cellKey,
  depositCount,
  matchColumns,
  markValue,
  NO_CHOICES,
  readTable,
  valueKey,
  type Choices,
  type ColumnMatch,
  type LayerView,
} from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import {
  fileNotesOf,
  noteHomeOf,
  noteRule,
  readKeyOf,
  sentAtEnd,
  withFileNote,
} from "@/modules/imports/split-write";

import { markKept as markTable } from "./cot-cho";

const TODAY = "2026-12-20";
const BASE: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const CATALOG = { kind: "catalog" as const, via: "catalog" as const };
const ctxOf = (rows: readonly (readonly string[])[], layer: LayerView = BASE) => ({
  layer,
  today: TODAY,
  units: new Map(rows.map((r) => [fold(r[0]!), { ...CATALOG, unitKeys: [`k-${fold(r[0]!)}`] }])),
  listed: new Set<string>(),
});
const field = (code: string, name: string, kind: "text" | "number" = "text") => ({
  code,
  name,
  kind,
  options: [] as string[],
});
/** A column the person made a new field of: its place in the file, its header (the field's name) and the field's kind. */
type Pick = readonly [index: number, header: string, kind?: "text" | "single_select"];
/** Options a choice field needs to be made at all (a choice field with none is refused by the layer's rule). */
const PICK_OPTIONS = ["Đã xem", "Chưa xem"];
/**
 * The file's columns as matchColumns reads them when the person chose a new field for each pick (shape 2, S4 round 4:
 * the columns come from the matcher, not built by hand). The other headers are plain words nobody named.
 */
function pickedColumns(layer: LayerView, picks: readonly Pick[]): ColumnMatch[] {
  const width = Math.max(...picks.map(([index]) => index)) + 1;
  const headers = Array.from({ length: width }, (_, i) =>
    i === 0 ? "Mã căn" : (picks.find(([index]) => index === i)?.[1] ?? `Cột ${i}`),
  );
  const columns = Object.fromEntries(
    picks.map(([index, name, kind = "text"]) => [
      index,
      {
        target: {
          newField: { name, kind, options: kind === "single_select" ? PICK_OPTIONS : [] },
        },
      },
    ]),
  );
  return matchColumns(headers, layer, { ...NO_CHOICES, columns });
}

describe("where a row's note goes", () => {
  it.each([
    [
      "the company's text field of the note header's name",
      { ...BASE, fields: [field("gc", NOTE_HEADER)] },
      [],
      { kind: "field", code: "gc" },
    ],
    [
      "the same name written otherwise",
      { ...BASE, fields: [field("gc", "ghi chú.")] },
      [[4, "GHI CHÚ"]],
      { kind: "field", code: "gc" },
    ],
    [
      "a field of that name of another kind",
      { ...BASE, fields: [field("gc", NOTE_HEADER, "number")] },
      [[4, NOTE_HEADER]],
      { kind: "none" },
    ],
    ...["Ghi chú", "GHI CHÚ", "ghi chu:", " Ghi  chú "].map(
      (header) =>
        [
          `the file's note column, headed «${header}»`,
          BASE,
          [
            [2, "Khác"],
            [7, header],
          ],
          { kind: "column", column: 7 },
        ] as const,
    ),
    [
      "a note column made into a choice field",
      BASE,
      [[7, NOTE_HEADER, "single_select"]],
      { kind: "none" },
    ],
    // NT-C3: no-column note field — waits on a labels PR. Until then no field is made for the notes.
    ["no note column and no note field", BASE, [[3, "Khác"]], { kind: "none" }],
  ] as const)("%s", (_, layer, picks, want) => {
    const columns = pickedColumns(layer as LayerView, picks as readonly Pick[]);
    const picked = (picks as readonly Pick[]).map(([index]) => {
      const target = columns[index]!.target;
      return target !== null && "newField" in target;
    });
    expect(picked, "control: every pick is a new field column").toEqual(picked.map(() => true));
    expect(noteHomeOf(layer as LayerView, columns)).toEqual(want);
  });
});

describe("when a row's note cannot be kept", () => {
  it("no parts, no note; parts join in order", () => {
    expect(noteRule([], { kind: "column", column: 2 }, "")).toBeNull();
    expect(noteRule(["a", "b"], { kind: "column", column: 2 }, "")).toEqual({ note: "a, b" });
  });

  it("the file's own text comes first, and the whole must fit the field", () => {
    expect(withFileNote("khách đã xem", "chủ k nghe máy")).toBe("khách đã xem · chủ k nghe máy");
    expect(withFileNote("  ", "chủ k nghe máy")).toBe("chủ k nghe máy");
    const long = "x".repeat(TEXT_VALUE_LIMIT - 5);
    expect(noteRule(["chủ k nghe máy"], { kind: "field", code: "gc" }, long)).toEqual({
      whole: "note-too-long",
    });
  });

  it("no field for it: the cell stays whole", () => {
    expect(noteRule(["chủ k nghe máy"], { kind: "none" }, "")).toEqual({ whole: "note-no-field" });
  });
});

describe("the table keeps a cell whole when its note cannot be kept", () => {
  it("a file with no note column, for a company with no note field: a part for the note keeps its cell whole, a sale word still comes out", () => {
    const rows = [
      ["TO-1", "Sổ hồng, chủ k nghe máy"],
      ["TO-2", "Sổ hồng, đã bán"],
      ["TO-3", "Sổ hồng"],
    ];
    const t = markTable({ headers: ["Mã căn", "Pháp lý"], rows }, ctxOf(rows), NO_CHOICES);
    // S4 round 1: the whole cell reads as it did before row NT-C3 — its text is the value written, nothing is lost.
    expect(
      [0, 1].map((r) => [
        t.cells[r]![1]!.mark,
        t.cells[r]![1]!.why,
        t.cells[r]![1]!.value,
        t.rows[r]!.note ?? null,
      ]),
      "a note with no field to go to",
    ).toEqual([
      ["keep", "text", "Sổ hồng, chủ k nghe máy", null],
      ["fixed", "split", "Sổ hồng", null],
    ]);
    expect(t.cells[0]![1]!.split, "a cell kept whole carries no split").toBeUndefined();
    expect(t.rows[1]!.proposal).toBe("sold");
  });

  it("a closed cell kept whole asks as it did before the split, and its answer, given for the whole cell, is written", () => {
    const rows = [["TO-1", "Căn hộ, chủ k nghe máy"]];
    const alone = markTable(
      { headers: ["Mã căn", "Loại căn"], rows: [["TO-1", "Căn hộ"]] },
      ctxOf(rows),
      NO_CHOICES,
    ).cells[0]![1]!;
    expect(alone.mark, "control: «Căn hộ» alone reads as a value").not.toBe("ask");
    const t = markTable({ headers: ["Mã căn", "Loại căn"], rows }, ctxOf(rows), NO_CHOICES);
    expect([t.cells[0]![1]!.mark, t.cells[0]![1]!.value, t.cells[0]![1]!.split]).toEqual([
      "ask",
      null,
      undefined,
    ]);
    const answered: Choices = {
      ...NO_CHOICES,
      values: {
        [valueKey(1, "Căn hộ, chủ k nghe máy")]: { value: String(alone.value), remember: false },
      },
    };
    const u = markTable({ headers: ["Mã căn", "Loại căn"], rows }, ctxOf(rows), answered);
    expect(
      [u.cells[0]![1]!.mark, u.cells[0]![1]!.value],
      "the answer to the whole cell's question changes the cell",
    ).toEqual(["fixed", String(alone.value)]);
  });

  it("what the file wrote in the note's own column counts toward the field's length", () => {
    const rows = [
      ["TO-1", "Sổ hồng, chủ k nghe máy", "x".repeat(TEXT_VALUE_LIMIT - 5)],
      ["TO-2", "Sổ hồng, chủ k nghe máy", "khách đã xem"],
      ["TO-3", "Sổ hồng", ""],
    ];
    const layer = { ...BASE, fields: [field("gc", NOTE_HEADER)] };
    const t = markTable(
      { headers: ["Mã căn", "Pháp lý", NOTE_HEADER], rows },
      ctxOf(rows, layer),
      NO_CHOICES,
    );
    expect(t.columns[2]!.target).toEqual({ custom: "gc" });
    expect(
      [t.cells[0]![1]!.why, t.cells[0]![1]!.value, t.rows[0]!.note ?? null],
      "a note the field cannot hold",
    ).toEqual(["text", "Sổ hồng, chủ k nghe máy", null]);
    expect(t.rows[1]!.note).toBe("chủ k nghe máy");
  });
});

describe("a cell kept whole keeps what the preview counts and what a person answered (S4 round 2)", () => {
  it("a cell kept whole for want of a note field still counts its «đã cọc»", () => {
    const rows = [
      ["TO-1", "Sổ hồng, đã cọc"],
      ["TO-2", "Sổ hồng"],
      ["TO-3", "HĐMB"],
    ];
    const t = markTable({ headers: ["Mã căn", "Pháp lý"], rows }, ctxOf(rows), NO_CHOICES);
    expect(t.cells[0]![1]!.split, "the cell is read whole").toBeUndefined();
    expect(depositCount(t), "the deposit is counted wherever the note goes").toBe(1);
  });

  it("paired control: the same file for a company with a note field splits the cell and counts its «đã cọc» once", () => {
    const rows = [
      ["TO-1", "Sổ hồng, đã cọc"],
      ["TO-2", "Sổ hồng"],
      ["TO-3", "HĐMB"],
    ];
    const layer = { ...BASE, fields: [field("gc", NOTE_HEADER)] };
    const t = markTable({ headers: ["Mã căn", "Pháp lý"], rows }, ctxOf(rows, layer), NO_CHOICES);
    const cell = t.cells[0]![1]!;
    expect([cell.value, cell.split?.note, cell.split?.signal], "the cell splits").toEqual([
      "Sổ hồng",
      ["đã cọc"],
      null,
    ]);
    expect([t.rows[0]!.note, depositCount(t)]).toEqual(["đã cọc", 1]);
  });

  it("a yes to the sale proposal leaves a row's own answer to its withdrawal question as the person gave it", () => {
    const headers = ["Mã căn", "Trạng thái", "Pháp lý"];
    const rows = [
      ["TO-1", "Ngừng hẳn", "Sổ hồng, đã bán"],
      ["TO-2", "", "Sổ hồng, đã bán"],
    ];
    const answered: Choices = {
      ...NO_CHOICES,
      proposals: { sold: true },
      cells: { [cellKey(0, 1)]: { value: "Active" } },
    };
    const t = markTable({ headers, rows }, ctxOf(rows), answered);
    expect(
      [t.cells[0]![1]!.mark, t.cells[0]![1]!.value, t.cells[0]![1]!.why],
      "the person's answer for the row",
    ).toEqual(["fixed", "Active", "chosen"]);
    expect(t.rows[0]!.statusTaken, "the proposal does not overwrite it").toBeUndefined();
    expect(
      t.rows[1]!.statusTaken?.standardStatus,
      "a row with no status of its own takes the proposal",
    ).toBe("Withdrawn");
  });
});

describe("a status cell a row rule replaces keeps the parts of its split (S4 round 3, t3)", () => {
  const layer = { ...BASE, fields: [field("gc", NOTE_HEADER)] };
  const headers = ["Mã căn", "Trạng thái"];
  const run = (rows: string[][], choices: Choices = NO_CHOICES) =>
    markTable({ headers, rows }, ctxOf(rows, layer), choices);

  it("control: a status cell no rule replaces gives its note part to the row", () => {
    expect(run([["TO-1", "Đang bán - chủ đi vắng"]]).rows[0]!.note).toBe("chủ đi vắng");
  });

  it.each([
    ["status-needs", NO_CHOICES],
    ["chosen", { ...NO_CHOICES, cells: { [cellKey(0, 1)]: { value: "Active" } } } as Choices],
  ])("a status cell that becomes «%s» still gives its note part to the row", (why, choices) => {
    const t = run([["TO-1", "Ngừng hẳn - chủ đi vắng"]], choices);
    expect(t.cells[0]![1]!.why).toBe(why);
    expect(t.rows[0]!.note, "the text «chủ đi vắng» reaches no place").toBe("chủ đi vắng");
  });

  it("its sale word still makes the proposal, and a yes takes it", () => {
    const rows = [["TO-1", "Ngừng hẳn - đã bán"]];
    expect(run(rows).rows[0]!.proposal).toBe("sold");
    const yes = run(rows, { ...NO_CHOICES, proposals: { sold: true } });
    expect(yes.rows[0]!.statusTaken?.withdrawnReason).toBe("sold_elsewhere");
  });

  it.each([
    ["Đang bán - đã bán, đã cọc, chủ đi vắng", "Active", "proposal-against"],
    ["Đang bán - đã bán, đã cọc, chủ đi vắng", "Withdrawn", "proposal-against"],
    // Withdrawn without a reason asks for one first; the answer Active then stands against the yes.
    ["Ngừng hẳn - đã bán, đã cọc, chủ đi vắng", "Active", "status-needs"],
  ])(
    "a status cell against a yes keeps its parts once the person answers the row («%s» → %s)",
    (raw, value, asked) => {
      const rows = [["TO-1", raw]];
      const yes: Choices = { ...NO_CHOICES, proposals: { sold: true } };
      const before = run(rows, yes);
      const answered = run(rows, { ...yes, cells: { [cellKey(0, 1)]: { value } } });
      // Control: before the answer the cell asks with its split and its «đã cọc».
      expect([before.cells[0]![1]!.why, depositCount(before)]).toEqual([asked, 1]);
      expect(answered.cells[0]![1]!.why).toBe("chosen");
      expect(answered.cells[0]![1]!.split, "the answered cell lost its split").toEqual(
        before.cells[0]![1]!.split,
      );
      expect(depositCount(answered), "the preview lost the cell's «đã cọc»").toBe(1);
      expect(answered.rows[0]!.note).toBe(before.rows[0]!.note);
    },
  );

  it("its «đã cọc» is still counted", () => {
    const t = run([["TO-1", "Ngừng hẳn - đã cọc"]]);
    expect(depositCount(t)).toBe(1);
  });
});

describe("a sale proposal never overwrites the reason the file gave (S4 round 2, independent review)", () => {
  it("a yes leaves a row whose reason column says otherwise as the file wrote it, and shows both", () => {
    const headers = ["Mã căn", "Pháp lý", "Trạng thái", "Lý do ngừng"];
    const rows = [
      ["TO-1", "Sổ hồng, đã bán", "Ngừng hẳn", "Chủ đổi ý"],
      ["TO-2", "Sổ hồng, đã bán", "", "Chủ đổi ý"],
      ["TO-3", "Sổ hồng, đã bán", "", ""],
      ["TO-4", "Sổ hồng", "Đang bán", ""],
    ];
    const yes: Choices = { ...NO_CHOICES, proposals: { sold: true } };
    const t = markTable({ headers, rows }, ctxOf(rows), yes);
    expect(
      t.rows.map((r) => r.statusTaken?.withdrawnReason ?? null),
      "a yes overwrote a reason the file gave",
    ).toEqual([null, null, "sold_elsewhere", null]);
    expect(
      [0, 1].map((r) => [t.cells[r]![2]!.mark, t.cells[r]![2]!.why]),
      "a row whose reason says otherwise asks its own question",
    ).toEqual([
      ["ask", "proposal-against"],
      ["ask", "proposal-against"],
    ]);
    expect(t.cells[0]![3]!.value, "the file's reason").toBe("owner_changed_mind");
  });
});

describe("the note column of a sheet and the company's note field", () => {
  const rows = [
    ["TO-1", "Sổ hồng, chủ k nghe máy", "khách đã xem"],
    ["TO-2", "Sổ hồng", ""],
  ];

  it.each(["Ghi chú", "GHI CHÚ", "ghi chu:"])(
    "a column headed «%s» becomes a field named exactly as the file wrote it, and holds the notes",
    (header) => {
      const t = markTable(
        { headers: ["Mã căn", "Pháp lý", header], rows },
        ctxOf(rows),
        NO_CHOICES,
      );
      expect(t.columns[2]!.target).toEqual({
        newField: { name: header, kind: "text", options: [] },
      });
      expect(noteHomeOf(BASE, t.columns)).toEqual({ kind: "column", column: 2 });
      expect([t.cells[0]![1]!.why, t.rows[0]!.note]).toEqual(["split", "chủ k nghe máy"]);
    },
  );

  // NT-C3: no-column note field — waits on a labels PR. A note column with no text is skipped, so it makes no field.
  it("an empty note column makes no field: the note parts keep their cells whole", () => {
    const empty = rows.map((r) => [r[0]!, r[1]!, ""]);
    const t = markTable(
      { headers: ["Mã căn", "Pháp lý", NOTE_HEADER], rows: empty },
      ctxOf(empty),
      NO_CHOICES,
    );
    expect(t.columns[2]!.target).toEqual({ skip: true });
    expect(noteHomeOf(BASE, t.columns)).toEqual({ kind: "none" });
    expect([t.cells[0]![1]!.why, t.cells[0]![1]!.value, t.rows[0]!.note ?? null]).toEqual([
      "text",
      "Sổ hồng, chủ k nghe máy",
      null,
    ]);
  });

  it("a company field «ghi chú.» holds the notes of a sheet with no note column: no field is made for them", () => {
    const layer = { ...BASE, fields: [field("gc", "ghi chú.")] };
    const two = rows.map((r) => r.slice(0, 2));
    const t = markTable(
      { headers: ["Mã căn", "Pháp lý"], rows: two },
      ctxOf(two, layer),
      NO_CHOICES,
    );
    expect(noteHomeOf(layer, t.columns)).toEqual({ kind: "field", code: "gc" });
    expect(
      t.columns.filter((c) => c.target && "newField" in c.target),
      "a second note field",
    ).toEqual([]);
    expect([t.cells[0]![1]!.why, t.rows[0]!.note]).toEqual(["split", "chủ k nghe máy"]);
  });

  it("a company field named as the sheet's note column takes that column, and the notes after its text", () => {
    const layer = { ...BASE, fields: [field("gc", NOTE_HEADER)] };
    const t = markTable(
      { headers: ["Mã căn", "Pháp lý", NOTE_HEADER], rows },
      ctxOf(rows, layer),
      NO_CHOICES,
    );
    expect(t.columns[2]!.target).toEqual({ custom: "gc" });
    expect(noteHomeOf(layer, t.columns)).toEqual({ kind: "field", code: "gc" });
    expect(t.rows[0]!.note).toBe("chủ k nghe máy");
  });
});

/** The fixture as the screen reads it. */
async function fixture() {
  const dir = join(import.meta.dirname, "fixtures", "nhap-excel", "o-nhieu-nghia");
  const name = "o-nhieu-nghia.xlsx";
  const file = await readTable(new File([readFileSync(join(dir, name))], name), name);
  if (!file.ok) throw new Error(file.problem);
  return { headers: file.headers, rows: file.rows };
}
/** The cells the last batch carries, as the screen sends them. */
const atEnd = (columns: readonly ColumnMatch[], rows: readonly (readonly string[])[]) =>
  Object.fromEntries(
    rows.flatMap((r, i) => sentAtEnd(columns).map((j) => [`${i}:${j}`, r[j] ?? ""])),
  );

describe("the last batch reads every row's note as the preview did", () => {
  it("the cells sent at the end are the new fields' and the split columns'", async () => {
    const f = await fixture();
    const t = markTable(f, ctxOf(f.rows), NO_CHOICES);
    const headers = sentAtEnd(t.columns).map((j) => f.headers[j]);
    expect(headers).toEqual(["Phân khu", "Loại căn", "Pháp lý", "Tình trạng căn", "Ghi chú"]);
  });

  it("the fixture with its own note column: each created row's note, and no other", async () => {
    const f = await fixture();
    const t = markTable(f, ctxOf(f.rows), NO_CHOICES);
    const notes = fileNotesOf(t.columns, atEnd(t.columns, f.rows), { layer: BASE, today: TODAY });
    const want = t.rows.flatMap((r, i) => (r.fate === "create" && r.note ? [[i, r.note]] : []));
    const got = [...notes]
      .filter(([i]) => t.rows[i]!.fate === "create")
      .toSorted((a, b) => a[0] - b[0]);
    expect(got, "the end wrote another note than the preview showed").toEqual(want);
    expect(want.length).toBeGreaterThan(5);
  });

  it("the fixture without its note column: no note anywhere, every note part keeps its cell whole", async () => {
    const f = await fixture();
    const at = f.headers
      .map((h, j) => (fold(h) === fold(NOTE_HEADER) ? -1 : j))
      .filter((j) => j >= 0);
    const sheet = {
      headers: at.map((j) => f.headers[j]!),
      rows: f.rows.map((r) => at.map((j) => r[j] ?? "")),
    };
    const t = markTable(sheet, ctxOf(sheet.rows), NO_CHOICES);
    const notes = fileNotesOf(t.columns, atEnd(t.columns, sheet.rows), {
      layer: BASE,
      today: TODAY,
    });
    expect([[...notes], t.rows.filter((r) => r.note).length]).toEqual([[], 0]);
    // The cells that hold a note part when the note column is there are read whole without it: no split, and a cell that
    // reads keeps its whole text (S4 round 1: nothing is lost).
    const full = markTable(f, ctxOf(f.rows), NO_CHOICES);
    const held = full.cells.flatMap((row, r) =>
      row.flatMap((c, j) => ((c.split?.note.length ?? 0) > 0 ? [{ r, j }] : [])),
    );
    expect(held.length, "control: the fixture holds note parts").toBeGreaterThan(5);
    for (const { r, j } of held) {
      const k = at.indexOf(j);
      const cell = t.cells[r]![k]!;
      expect(cell.split, `row ${r}, column ${j} is read whole`).toBeUndefined();
      if (cell.mark === "keep") expect(cell.value).toBe(sheet.rows[r]![k]);
    }
  });
});

describe("the last batch reads a new field's cell with its row and the key its answer was given under", () => {
  const HEADERS = ["Mã căn", "Tình trạng căn"];
  const ROWS = [
    ["TO-1", "Thô"],
    ["TO-2", "Thô, đã bán"],
    ["TO-3", "Hoàn thiện"],
    ["TO-4", "Nguyễn Văn Mẫu, đã bán"],
    ["TO-5", "nguyễn văn mẫu, đã bán"],
    ["TO-6", "Thô cơ bản, đã bán"],
    ["TO-7", "Hoàn thiện"],
    ["TO-8", "Thô"],
  ];

  it("every cell of the column gives at the end the value the preview gave", () => {
    const first = markTable({ headers: HEADERS, rows: ROWS }, ctxOf(ROWS), NO_CHOICES);
    // The person answers every question of the column with its first option, as the screen sends it.
    const values: Choices["values"] = {};
    for (const q of first.questions)
      if (q.kind === "value")
        values[q.key] = { value: q.options?.[0]?.value ?? "Thô", remember: false };
    const choices = { ...NO_CHOICES, values };
    const t = markTable({ headers: HEADERS, rows: ROWS }, ctxOf(ROWS), choices);
    const column = t.columns[1]!;
    const end = ROWS.map((r, row) => {
      const read = { layer: BASE, today: TODAY, facts: column.facts, row };
      return markValue(column.target!, r[1]!, {
        ...read,
        choice: values[readKeyOf(column, r[1]!, row, read)],
      }).value;
    });
    expect(end, "a new field's cell read at the end otherwise").toEqual(
      t.cells.map((r) => r[1]!.value),
    );
    expect(readKeyOf(column, "Thô, đã bán", 1, { layer: BASE, today: TODAY })).toBe(
      valueKey(1, "Thô"),
    );
  });
});

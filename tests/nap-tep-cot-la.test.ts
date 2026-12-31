// Row nap-tep-cot-la-cho-bam-giu: a column no standard field takes waits for a person, and nothing of it goes anywhere
// before the press. The rules here are the ones the server runs (mark.ts, table.ts); the doors are measured on Postgres in
// tests/db/nap-tep-cot-la.db.test.ts and the presses on the screen in tests/nap-tep-cot-la-man.test.tsx.
import { describe, expect, it } from "vitest";

import { FIELD_LIMIT } from "@/modules/company-config";
import {
  aboutOf,
  heldQuestions,
  isHeld,
  keptCellsOf,
  markTable,
  matchColumns,
  NO_CHOICES,
  willCreate,
  type Choices,
  type ColumnMatch,
  type LayerView,
  type MarkedTable,
  type Target,
} from "@/modules/imports";
import { pasteTable } from "@/modules/imports/ui/paste-add-plan";

import { sampleTables } from "./cot-mau-87";

const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const field = (code: string, name: string) => ({ code, name, kind: "text" as const, options: [] });
const withFields = (n: number): LayerView => ({
  ...EMPTY,
  fields: Array.from({ length: n }, (_, i) => field(`cu-${i}`, `Trường cũ ${i}`)),
});
const chosen = (index: number, target: Target): Choices => ({
  ...NO_CHOICES,
  columns: { [index]: { target } },
});
/** A file of the unit code and one more column. */
const table = (header: string, cells: string[]) => ({
  headers: ["Mã căn", header],
  rows: cells.map((c, i) => [`S1.02-0${i + 1}`, c]),
});
const marked = (
  t: { headers: string[]; rows: string[][] },
  layer: LayerView = EMPTY,
  choices: Choices = NO_CHOICES,
) => markTable(t, { layer, today: "2026-12-31", units: new Map(), listed: new Set() }, choices);
const second = (t: { headers: string[]; rows: string[][] }, layer?: LayerView, choices?: Choices) =>
  marked(t, layer, choices).columns[1]!;
const keep = (c: ColumnMatch): Choices => chosen(c.index, c.proposed!);

/** The unit code, as a template of the company writes it down. */
const CODE = { standard: "Unit.unitNumber" };
const PHONES = ["0900 000 001", "0900 000 002", "0900 000 003"];
const NAMES = ["Nguyễn Văn Mẫu", "Trần Thị Thử", "Lê Văn Mẫu"];
const BARE = ["Mẫu", "Thử", "Lan"];
const PRICES = ["1.234.000", "2.345.000", "3.456.000"];

/** The names round four of the owner-column row let through; each must wait whatever its cells hold. */
const ROUND_FOUR = [
  "Người bán",
  "Email chủ đề",
  "Chủ Trung",
  "Hotel chủ đề nghị",
  "USDT chủ đề nghị",
  "HSĐT chủ đề nghị",
  "Hotel chủ đề đạt",
  "Hotel chủ trì hoãn",
  "Hotel chủ động viên",
  "Hotel de nghi chu",
  "Hotel de nghi owner",
  "Officetel nghi vendor",
  "Hotel ghi seller",
  "Hotel khách",
  "Hotel người bán",
  "Hotel đại diện",
  "Chủ nhân",
  "Phòng khách thuê Hotel",
  "Nhà khách mua Hotel",
  "Hotel khach san sang mua",
  "Hotel ba Lan",
];
const spelled = ROUND_FOUR.flatMap((h) => [h, h.normalize("NFD"), h.replace(/ /, " \u200b")]);

describe("a column nobody answered makes no field and keeps no cell (AC-1)", () => {
  for (const [what, cells] of Object.entries({ PHONES, NAMES, BARE, PRICES }))
    it.each(spelled)(`«%s», cells of ${what}`, (header) => {
      const t = table(header, cells);
      const m = marked(t);
      const c = m.columns[1]!;
      expect(c.target && "newField" in c.target, "a new field nobody pressed").toBeFalsy();
      expect(keptCellsOf(m, t.rows).filter((k) => k.col === 1 && c.mark === "block")).toEqual([]);
      if (isHeld(c)) expect(m.canApply, "a waiting column went through").toBe(false);
    });

  it("waits as a blocked column that carries the field it would go into, apart from its header", () => {
    const c = second(table("Ghi chép", ["a b", "c d", "e f"]));
    expect(c).toMatchObject({ target: null, mark: "block", why: "new-field" });
    expect(c.proposed).toEqual({ newField: { name: "Ghi chép", kind: "text", options: [] } });
  });

  it("waits past the limit of fields too, and says how many places are left", () => {
    const m = marked(table("Ghi chép", BARE), withFields(FIELD_LIMIT));
    expect(isHeld(m.columns[1]!)).toBe(true);
    expect(m.customFields.room).toBe(0);
    expect(m.keptCount, "cells kept while the column waits").toBe(0);
    expect(marked(table("Ghi chép", BARE), withFields(18)).customFields.room).toBe(2);
  });

  it("the third column of one name waits under a name of its own", () => {
    const headers = ["Mã căn", "Lô", "Lô", "Lô"];
    const rows = BARE.map((b, i) => [`S1.02-0${i + 1}`, `${b} x`, `${b} y`, `${b} z`]);
    const cols = marked({ headers, rows }).columns.slice(1);
    expect(cols.every(isHeld)).toBe(true);
    const names = cols.map((c) => (c.proposed as { newField: { name: string } }).newField.name);
    expect(new Set(names).size).toBe(3);
    const all: Choices = {
      ...NO_CHOICES,
      columns: Object.fromEntries(cols.map((c) => [c.index, { target: c.proposed! }])),
    };
    expect(marked({ headers, rows }, EMPTY, all).columns.map((c) => c.mark)).not.toContain("block");
  });

  it("a name longer than a field may hold waits under a shorter one", () => {
    const c = second(table("Ghi chép ".repeat(8).trim(), BARE));
    expect(isHeld(c)).toBe(true);
    expect((c.proposed as { newField: { name: string } }).newField.name.length).toBeLessThanOrEqual(
      40,
    );
  });

  it("the stack column of a code that does not compose waits, and an answer to it holds", () => {
    const headers = ["Tòa", "Tầng", "Trục"];
    const rows = [
      ["S1", "3", "x9"],
      ["S1", "4", "y7"],
      ["S2", "5", "z1"],
    ];
    const at = (choices: Choices) => marked({ headers, rows }, EMPTY, choices).columns[2]!;
    const c = at(NO_CHOICES);
    expect(isHeld(c)).toBe(true);
    expect(at(keep(c)).target).toEqual(c.proposed);
    expect(at(chosen(2, { skip: true })).target).toEqual({ skip: true });
  });
});

/** A company with a field for notes: without one a cell with a note in it is never cut. */
const NOTED: LayerView = { ...EMPTY, fields: [field("ghi-chu", "Ghi chú")] };
/** A table read with a project and a kind said for the whole file, as the first step sends them. */
function withContext(
  t: { headers: string[]; rows: string[][] },
  choices: Choices = NO_CHOICES,
  layer: LayerView = NOTED,
): MarkedTable {
  const units = new Map();
  const project = { choice: { subdivisionKey: "song-mau" }, name: "Khu đô thị Sông Mẫu" };
  const about = aboutOf(
    {
      origin: {
        fileName: "bang.xlsx",
        sheets: [{ name: "Trang tính1", from: 0, to: t.rows.length, titleRows: [] }],
      },
      contexts: [
        { scope: "file", source: "person", project },
        { scope: "file", source: "person", propertySubType: "Townhouse" },
      ],
    },
    {
      columns: matchColumns(t.headers, layer, choices, t.rows),
      rows: t.rows,
      units,
      names: { projects: [], complexes: [], areas: [] },
    },
  );
  return markTable(t, { layer, today: "2026-12-31", units, listed: new Set(), about }, choices);
}

/**
 * Everything the steps say of what the machine will do, but that nothing is written yet and what is asked about the
 * columns that wait in `waiting`.
 */
function saidOf(m: MarkedTable, waiting: MarkedTable) {
  const heldAt = new Set(waiting.columns.flatMap((c) => (isHeld(c) ? [c.index] : [])));
  return {
    supplied: m.about?.fills,
    questions: m.questions.filter((q) => q.kind !== "column" || !heldAt.has(q.column)),
    rows: m.rows.map((r) => {
      const { fate: _, waits: __, ...said } = r;
      return { ...said, willCreate: willCreate(r) };
    }),
  };
}
const dropHeld = (m: MarkedTable, choices: Choices): Choices => ({
  ...choices,
  columns: {
    ...choices.columns,
    ...Object.fromEntries(
      m.columns.filter(isHeld).map((c) => [c.index, { target: { skip: true } }]),
    ),
  },
});

describe("what the machine will do is said while a column waits (AC-7 of nap-tep-boi-canh-va-bo-sung, AC-3 and AC-7 of nap-tep-tach-o-nhieu-nghia)", () => {
  const t = {
    headers: ["Mã căn", "Pháp lý", "Loại hình", "Hoàn thiện"],
    rows: [
      ["LK01-01", "Sổ hồng - đã bán", "", "Thô 5 tầng"],
      ["LK01-02", "Sổ hồng - chủ k nghe máy", "Biệt thự", "Thô 5 tầng"],
      ["LK01-03", "Sổ hồng", "", "Thô 4 tầng"],
    ],
  };

  it("only a waiting column stops the rows: the same is said before the press as after it", () => {
    const waiting = withContext(t);
    expect(waiting.columns.filter(isHeld).map((c) => c.header)).toEqual(["Hoàn thiện"]);
    const pressed = withContext(t, keep(waiting.columns[3]!));
    expect(pressed.about!.fills.map((f) => f.field)).toEqual(
      expect.arrayContaining(["project", "kind", "stories"]),
    );
    expect(waiting.about!.fills, "supplied while the column waits").toEqual(pressed.about!.fills);
    expect(
      waiting.questions.filter((q) => q.kind === "status-proposal"),
      "the sale words while the column waits",
    ).toEqual([expect.objectContaining({ signal: "sold", rows: [0] })]);
    expect(waiting.rows[1]!.note).toBe("chủ k nghe máy");
    expect(saidOf(waiting, waiting)).toEqual(saidOf(pressed, waiting));
    expect(waiting.rows.map((r) => r.fate)).toEqual(["blocked", "blocked", "blocked"]);
    expect([waiting.canApply, waiting.createCount]).toEqual([false, 0]);
  });

  it("another reason stops them too: nothing is promised, as for any row that makes no listing", () => {
    const more = {
      headers: [...t.headers, "Một", "Hai"],
      rows: t.rows.map((r, k) => [...r, `một ${k}`, `hai ${k}`]),
    };
    const own = { target: { custom: "cu-0" } };
    const both: Choices = { ...NO_CHOICES, columns: { 4: own, 5: own } };
    const m = withContext(more, both, withFields(1));
    expect(m.columns.map((c) => c.mark === "block")).toEqual([
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
    expect(m.columns.filter(isHeld).map((c) => c.header)).toEqual(["Hoàn thiện"]);
    expect(m.about!.fills, "supplied to rows that make no listing").toEqual([]);
    expect(m.questions.filter((q) => q.kind === "status-proposal")).toEqual([]);
    expect(m.rows.some(willCreate)).toBe(false);
  });

  it("every sample file with one more unknown column says what it says once its columns are dropped", async () => {
    const files = await sampleTables();
    expect(files.length).toBeGreaterThanOrEqual(87);
    const said = { supplied: 0, sold: 0, notes: 0 };
    for (const f of files) {
      const wide = {
        headers: [...f.headers, "Lời dặn thử"],
        rows: f.rows.map((r, k) => [...f.headers.map((_, j) => r[j] ?? ""), `dặn thử ${k}`]),
      };
      for (const choices of [NO_CHOICES, { ...NO_CHOICES, proposals: { sold: true } }]) {
        const waiting = withContext(wide, choices);
        if (wide.rows.length > 0) expect(waiting.columns.at(-1)!.mark, f.file).toBe("block");
        const answered = withContext(wide, dropHeld(waiting, choices));
        expect(saidOf(waiting, waiting), f.file).toEqual(saidOf(answered, waiting));
        said.supplied += waiting.about!.fills.length;
        said.sold += waiting.questions.filter((q) => q.kind === "status-proposal").length;
        said.notes += waiting.rows.filter((r) => r.note).length;
      }
    }
    // The files do have each of the three: an empty side would compare nothing.
    expect(Object.entries(said).filter(([, n]) => n === 0)).toEqual([]);
  }, 120_000);
});

describe("a column taken out of a standard field waits again (AC-1)", () => {
  const t = table("Hướng ban công", ["Đông", "Tây", "Nam"]);
  it("no field comes of it before the press", () => {
    expect(isHeld(second(t))).toBe(false);
    const c = second(t, EMPTY, { ...NO_CHOICES, returned: [1] });
    expect(isHeld(c), "the column taken out waits").toBe(true);
    expect(c.proposed && "newField" in c.proposed).toBe(true);
  });
  it("the person's answer stands over the return", () => {
    const c = second(t, EMPTY, { ...chosen(1, { skip: true }), returned: [1] });
    expect(c.target).toEqual({ skip: true });
  });
  it("an owner's column is never returned to the block", () => {
    const c = second(table("SĐT chủ", PHONES), EMPTY, { ...NO_CHOICES, returned: [1] });
    expect(c.why).toBe("owner-column");
    expect(isHeld(c)).toBe(false);
  });
});

describe("a press of «Giữ» (AC-2)", () => {
  it.each([
    ["Nội thất kèm", ["có", "không", "có"], "boolean"],
    ["Ngân hàng", ["VCB", "BIDV", "VCB", "BIDV"], "single_select"],
    ["Ngày xem", ["01/12/2026", "02/12/2026", "05/12/2026"], "date"],
    ["Ghi chép", ["một dòng", "dòng khác", "dòng nữa"], "text"],
  ])("«%s» goes in with its kind and every value", (header, cells, kind) => {
    const t = table(header, cells);
    const c = second(t);
    expect(c.proposed).toMatchObject({ newField: { name: header, kind } });
    const m = marked(t, EMPTY, keep(c));
    expect(m.columns[1]).toMatchObject({ target: c.proposed, pressed: true });
    expect(m.cells.map((r) => r[1]!.value).filter((v) => v === null)).toEqual([]);
    expect(m.customFields.room).toBe(FIELD_LIMIT - 1);
  });

  it("a part of the unit code stays one after the press, so its cells never split", () => {
    const t = {
      headers: ["Mã căn", "Phân khu"],
      rows: [
        ["S1.02-0101", "S1.02"],
        ["S1.02-0102", "S1.02"],
        ["S2.05-0103", "S2.05"],
      ],
    };
    const c = second(t);
    expect(c).toMatchObject({ mark: "block", why: "code-part" });
    expect(second(t, EMPTY, keep(c))).toMatchObject({ why: "code-part", target: c.proposed });
  });
});

describe("columns that look like a person's are asked one by one (AC-3)", () => {
  const signOf = (header: string, cells: string[]) => second(table(header, cells)).sign;
  it.each([
    ["Người bán", BARE, "name"],
    ["Đại diện".normalize("NFD"), BARE, "name"],
    ["Ghi chép", ["gọi 0900 000 001", "x", "y"], "cells"],
    ["Ghi chép", ["mau@example.com", "x", "y"], "cells"],
    ["Ghi chép", ["Nguyễn Văn Mẫu", "x", "y"], "cells"],
    ["DT chính", ["60", "62", "1234567"], "phone-or-area"],
  ])("«%s» %j", (header, cells, sign) => expect(signOf(header, cells)).toBe(sign));
  it("a column of measures and an ordinary one are answered with the rest", () => {
    expect(signOf("DT chính", ["60", "62,5", "64"])).toBeUndefined();
    expect(signOf("Ngân hàng", ["VCB", "BIDV", "VCB"])).toBeUndefined();
  });
  it("the questions are one for each person's column and one for all the rest", () => {
    const m = marked({
      headers: ["Mã căn", "Người bán", "Ngân hàng", "Ghi chép"],
      rows: BARE.map((b, i) => [`S1.02-0${i + 1}`, b, "VCB", `dòng ${b}`]),
    });
    expect(heldQuestions(m.columns)).toBe(2);
    expect(heldQuestions([])).toBe(0);
  });
});

describe("the owner's columns stay out (AC-5)", () => {
  it.each(["SĐT chủ", "Tên chủ nhà"])("«%s» is not offered, and a keep is refused", (header) => {
    const t = table(header, PHONES);
    expect(isHeld(second(t))).toBe(false);
    const asked = second(
      t,
      EMPTY,
      chosen(1, { newField: { name: header, kind: "text", options: [] } }),
    );
    expect(asked).toMatchObject({ target: null, mark: "block", why: "owner-column" });
  });
});

describe("the answers are remembered (AC-6)", () => {
  const t = table("Ngân hàng", ["VCB", "BIDV", "VCB", "BIDV"]);
  const remembered = (column: { custom: string } | { skip: true }): LayerView => ({
    ...EMPTY,
    // Another name than the header: what is remembered is the pair, not the name.
    fields: [field("nh", "Nơi vay")],
    templates: [{ id: "m", signature: ["ma can", "ngan hang"], columns: [CODE, column] }],
  });
  it("a kept column goes to the field chosen for it, a dropped one stays out", () => {
    expect(second(t, remembered({ custom: "nh" }))).toMatchObject({ target: { custom: "nh" } });
    expect(second(t, remembered({ skip: true })).target).toEqual({ skip: true });
    expect(marked(t, remembered({ custom: "nh" })).customFields.names).toEqual({ nh: "Nơi vay" });
  });
  it("the same «Giữ» sent again after the import made its field goes to that field, not to a second one", () => {
    // Two tabs with one file: the second one applies after the first has made the field.
    const asked: Target = { newField: { name: "Nơi vay", kind: "text", options: [] } };
    const c = second(t, remembered({ custom: "nh" }), chosen(1, asked));
    expect(c, "the field made by the first import").toMatchObject({ target: { custom: "nh" } });
    // Control: another name is another field, as the person asked.
    const other: Target = { newField: { name: "Bên cho vay", kind: "text", options: [] } };
    expect(second(t, remembered({ custom: "nh" }), chosen(1, other)).target).toEqual(other);
  });
  it("a remembered answer can be asked again and changed", () => {
    const layer = remembered({ skip: true });
    const again = second(t, layer, { ...NO_CHOICES, returned: [1] });
    expect(isHeld(again)).toBe(true);
    const kept = second(t, layer, keep(again)).target;
    expect(kept, "the template over the person").toEqual(again.proposed);
    expect(second(t, remembered({ custom: "nh" }), chosen(1, { skip: true })).target).toEqual({
      skip: true,
    });
  });
});

describe("a press stands over what the company remembers (AC-1, AC-2)", () => {
  const t = table("Giá", ["3 tỷ", "4 tỷ", "5 tỷ"]);
  const layer: LayerView = {
    ...EMPTY,
    templates: [
      {
        id: "m",
        signature: ["ma can", "gia"],
        columns: [CODE, { standard: "Listing.listPrice" }],
      },
    ],
  };
  const out: Choices = { ...NO_CHOICES, returned: [1] };

  it("control: nobody answered, and the column goes where it went before", () => {
    expect(second(t, layer)).toMatchObject({
      target: { standard: "Listing.listPrice" },
      why: "template",
    });
  });
  it("a remembered column taken out of its standard field is dropped by «Bỏ cột»", () => {
    expect(isHeld(second(t, layer, out)), "the column taken out waits").toBe(true);
    const dropped = second(t, layer, { ...out, columns: { 1: { target: { skip: true } } } });
    expect(dropped.target, "the column went back to the price").toEqual({ skip: true });
  });
  it("and is kept by «Giữ» in the field its row named", () => {
    const { proposed } = second(t, layer, out);
    const kept = second(t, layer, { ...out, columns: { 1: { target: proposed! } } });
    expect(kept.target, "the column went back to the price").toEqual(proposed);
  });
  it("another standard field chosen for it is the one it goes into", () => {
    const area: Target = { standard: "Unit.livingArea" };
    expect(second(t, layer, { ...chosen(1, area), returned: [1] }).target).toEqual(area);
  });
});

describe("two tabs with one file: the second «Giữ» answers the column too (AC-2, AC-10)", () => {
  it("a column of phones kept in both tabs does not wait again after the first import", () => {
    const t = table("Ghi nhanh", PHONES);
    const asked = second(t);
    expect(asked.sign).toBe("cells");
    const after: LayerView = {
      ...EMPTY,
      fields: [field("gn", "Ghi nhanh")],
      templates: [
        {
          id: "m",
          signature: ["ma can", "ghi nhanh"],
          columns: [CODE, { custom: "gn" }],
        },
      ],
    };
    // Control: without the press it is asked, for a phone goes into a field whose name says no such thing.
    expect(isHeld(second(t, after))).toBe(true);
    const again = second(t, after, keep(asked));
    expect(isHeld(again), "a column already answered waits again").toBe(false);
    expect(again).toMatchObject({ target: { custom: "gn" }, mark: "fixed" });
  });
});

describe("a column remembered for a field no longer in use waits (AC-1, AC-4)", () => {
  const retired = (header: string): LayerView => ({
    ...EMPTY,
    templates: [
      {
        id: "m",
        signature: ["ma can", header],
        columns: [CODE, { custom: "da-ngung" }],
      },
    ],
  });
  it("nothing of it is kept, and it still says why it is asked", () => {
    const t = table("Người bán", PHONES);
    const m = marked(t, retired("nguoi ban"));
    expect(keptCellsOf(m, t.rows), "cells kept while the column waits").toHaveLength(0);
    expect(m.columns[1]).toMatchObject({ mark: "block", target: null, why: "target-retired" });
    expect(isHeld(m.columns[1]!)).toBe(true);
    const kept = second(t, retired("nguoi ban"), keep(m.columns[1]!));
    expect(kept.target).toEqual(m.columns[1]!.proposed);
  });
  it("an empty one is left out without a question", () => {
    expect(second(table("Người bán", ["", "", ""]), retired("nguoi ban"))).toMatchObject({
      target: { skip: true },
      why: "empty-column",
    });
  });
});

describe("a column the company's template leaves out", () => {
  const remembered: LayerView = {
    ...EMPTY,
    templates: [{ id: "m", signature: ["ma can", "x"], columns: [CODE, { skip: true }] }],
  };
  it.each([
    ["empty", ["", "", ""], "empty-column"],
    ["one a person dropped", ["ý 1", "ý 2", "ý 3"], undefined],
  ])(
    "%s: its answer stays the template's, and it says whether there is anything to ask",
    (_, cells, nothing) => {
      const c = second(table("x", cells), remembered);
      expect([c.why, c.target, c.nothingToAsk]).toEqual(["template", { skip: true }, nothing]);
    },
  );
});

describe("a named column of numbers that count up is not dropped (AC-9)", () => {
  it.each(["Giá thuê", "Tháng 10", "Nợ", "Cột 2"])("«%s» is not taken for the row number", (h) => {
    expect(second(table(h, ["10", "11", "12", "13"])).why).not.toBe("sequence");
  });
  it.each(["", "STT", "Thứ tự", "No.", "#"])("«%s» still is", (h) => {
    expect(second(table(h, ["1", "2", "3", "4"]))).toMatchObject({
      why: "sequence",
      target: { skip: true },
    });
  });
});

describe("a column named as a field the company has (AC-10)", () => {
  const layer: LayerView = { ...EMPTY, fields: [field("gc", "Ghi chú"), field("lh", "Hotline")] };
  it("goes into it without a question and takes no place", () => {
    const m = marked(table("Ghi chú", ["xem nhà", "đã xem", "chờ"]), layer);
    expect(m.columns[1]).toMatchObject({ target: { custom: "gc" }, mark: "keep" });
    expect(m.customFields).toEqual({ room: FIELD_LIMIT - 2, names: { gc: "Ghi chú" } });
  });
  it.each([["gọi 0900 000 001"], ["mau@example.com"]])("waits when a cell holds «%s»", (cell) => {
    const t = table("Ghi chú", [cell, "x", "y"]);
    const c = second(t, layer);
    expect(c, "a cell of a person went into the field unasked").toMatchObject({
      mark: "block",
      sign: "stray",
      proposed: { custom: "gc" },
    });
    expect(marked(t, layer, keep(c)).columns[1]).toMatchObject({ target: { custom: "gc" } });
    expect(marked(t, layer, keep(c)).canApply).toBe(true);
  });
  it("does not wait when the field's name says such a thing", () => {
    expect(second(table("Hotline", PHONES), layer)).toMatchObject({ target: { custom: "lh" } });
  });
});

describe("a block pasted into the grid (AC-8)", () => {
  it("makes no field and leaves nothing waiting: a grid column goes to its own field or is dropped", () => {
    const plan = pasteTable(
      [
        { field: "Listing.unitNumber", header: "Mã căn" },
        { field: "custom:gc", header: "Ghi chú", custom: "gc" },
        { field: "Listing.unknown", header: "Người bán" },
      ],
      BARE.map((b, i) => [`S1.02-0${i + 1}`, `dặn ${i}`, b]),
    );
    const m = marked(plan, { ...EMPTY, fields: [field("gc", "Ghi chú")] }, plan.choices);
    expect(m.columns.slice(1).map((c) => c.target)).toEqual([{ custom: "gc" }, { skip: true }]);
    expect(m.columns.some(isHeld)).toBe(false);
    expect(keptCellsOf(m, plan.rows)).toEqual([]);
    // Control: the same three columns in a file, with no choice sent, do wait.
    expect(marked(plan, EMPTY).columns.slice(1).every(isHeld)).toBe(true);
  });
});

describe("no cell of a person becomes a choice (AC-11)", () => {
  const cells = ["Nguyễn Văn Mẫu", "Trần Thị Thử", "Nguyễn Văn Mẫu", "Trần Thị Thử"];
  it("the field offered is a text field", () => {
    expect(second(table("Phụ trách", cells)).proposed, "names offered as choices").toEqual({
      newField: { name: "Phụ trách", kind: "text", options: [] },
    });
  });
  it("a list sent for such a column is made a text field", () => {
    const sent: Target = {
      newField: { name: "Phụ trách", kind: "single_select", options: [cells[0]!, cells[1]!] },
    };
    const c = second(table("Phụ trách", cells), EMPTY, chosen(1, sent));
    expect(c.target, "names sent as choices").toEqual({
      newField: { name: "Phụ trách", kind: "text", options: [] },
    });
  });
  it("a dropped column carries nothing of its cells", () => {
    const c = second(table("Phụ trách", cells), EMPTY, chosen(1, { skip: true }));
    expect(JSON.stringify(c)).not.toMatch(/Mẫu|Thử/);
  });
});

it("matchColumns without rows proposes nothing", () => {
  expect(matchColumns(["Mã căn", "Ghi chép"], EMPTY, NO_CHOICES)[1]!.proposed).toBeUndefined();
});

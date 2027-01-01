// Row nap-tep-cot-la-cho-bam-giu: a column no standard field takes waits for a person, and nothing of it goes anywhere
// before the press. The rules here are the ones the server runs (mark.ts, table.ts); the doors are measured on Postgres in
// tests/db/nap-tep-cot-la.db.test.ts and the presses on the screen in tests/nap-tep-cot-la-man.test.tsx.
import { describe, expect, it } from "vitest";

import { FIELD_LIMIT, templateSignature } from "@/modules/company-config";
import {
  aboutOf,
  heldQuestions,
  isHeld,
  isUnanswered,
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
import { AnswerSchema } from "@/modules/imports/target-schema";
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
/** What a template of the company writes down for a column: its standard field, else that it was left out. */
const templateColumnOf = ({ target }: ColumnMatch) => {
  if (!target || !("standard" in target)) return { skip: true as const };
  return target.standard === "unitCode" ? CODE : { standard: target.standard };
};
const PHONES = ["0900 000 001", "0900 000 002", "0900 000 003"];
const NAMES = ["Nguyễn Văn Mẫu", "Trần Thị Thử", "Lê Văn Mẫu"];
const BARE = ["Mẫu", "Thử", "Lan"];
const MIXED = ["a b", "c d", "e f"];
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
/** The four of them that name the owner: the machine leaves these out by itself and asks nothing. */
const OWNERS = ["Hotel khách", "Hotel người bán", "Hotel đại diện", "Chủ nhân"];
const spellings = (h: string) => [...new Set([h, h.normalize("NFD"), h.replace(/ /, " \u200b")])];
const spelled = ROUND_FOUR.flatMap((h) =>
  spellings(h).map((s) => [s, OWNERS.includes(h)] as const),
);

describe("a column nobody answered makes no field and keeps no cell (AC-1)", () => {
  it("the matrix is whole: 21 names, three spellings of 15 and two of the 6 typed without marks", () => {
    expect(ROUND_FOUR).toHaveLength(21);
    expect(spelled).toHaveLength(15 * 3 + 6 * 2);
  });
  for (const [what, cells] of Object.entries({ PHONES, NAMES, BARE, PRICES }))
    it.each(spelled)(`«%s», cells of ${what} (the owner's: %s)`, (header, isOwners) => {
      const t = table(header, cells);
      const m = marked(t);
      const c = m.columns[1]!;
      expect(c.target && "newField" in c.target, "a new field nobody pressed").toBeFalsy();
      expect(
        keptCellsOf(m, t.rows).filter((k) => k.col === 1),
        "a cell kept as written while nobody answered",
      ).toEqual([]);
      expect(isHeld(c), "waits for a person").toBe(!isOwners);
      if (isOwners) expect(c).toMatchObject({ target: { skip: true }, why: "owner-column" });
      else expect(m.canApply, "a waiting column went through").toBe(false);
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

describe("the unit code column the company remembers is not traded for another (AC-1, AC-4)", () => {
  const headers = ["Mã căn", "Tòa", "Tầng", "Ký hiệu"];
  const WHOLE = ["S1-12-01", "S1-12-02", "S1-14-01", "S1-14-02", "S1-15-02"];
  const row = (code: string, i: number) => [`a${i}`, "S1", code.split("-")[1] ?? "14", code];
  const place = [{ standard: "Unit.buildingName" }, { standard: "Unit.floor" }];
  const layer: LayerView = {
    ...EMPTY,
    templates: [
      { id: "m", signature: templateSignature(headers), columns: [CODE, ...place, { skip: true }] },
    ],
  };
  // As the screen sends it: the remembered column taken out and dropped, another picked for the unit code.
  const other: Choices = {
    ...NO_CHOICES,
    columns: { 0: { target: { skip: true } }, 3: { target: { standard: "unitCode" } } },
    returned: [0],
  };
  it.each([
    ["every code whole", WHOLE.map(row)],
    ["one bare code of floor 14", [...WHOLE, "01"].map(row)],
    ["a bare code whose tower and floor are blank", [...WHOLE.map(row), ["a9", "", "", "01"]]],
    [
      "bare codes, the tower and the floor on the first row only",
      ["01", "02", "03", "04", "05"].map((c, i) => [`a${i}`, i ? "" : "S1", i ? "" : "14", c]),
    ],
  ])("%s: the column waits and nothing goes in", (_, rows) => {
    const m = marked({ headers, rows }, layer, other);
    expect(isHeld(m.columns[3]!), "another unit code column went in").toBe(true);
    expect([m.canApply, m.createCount]).toEqual([false, 0]);
  });
  it("control: a file without the remembered code column takes the one picked, as before the row", () => {
    const renamed = {
      headers: ["Ký hiệu", "Tòa", "Tầng", "Giá bán"],
      rows: WHOLE.map((code, i) => [code, "S1", code.split("-")[1]!, `${i + 3} tỷ`]),
    };
    const was = {
      id: "m",
      signature: templateSignature(["Mã căn", "Tòa", "Tầng", "Giá bán"]),
      columns: [CODE, ...place, { standard: "Listing.listPrice" }],
    };
    const m = marked(
      renamed,
      { ...EMPTY, templates: [was] },
      {
        ...NO_CHOICES,
        columns: { 0: { target: { standard: "unitCode" } }, 2: { target: { skip: true } } },
        returned: [2],
      },
    );
    expect([m.canApply, m.createCount], "a renamed code column cannot be picked").toEqual([
      true,
      5,
    ]);
  });
  it("control: with nothing remembered the picked column is the unit code", () => {
    const m = marked({ headers, rows: WHOLE.map(row) }, EMPTY, other);
    expect([m.canApply, m.createCount]).toEqual([true, 5]);
  });
});

describe("a column waits or has its answer, never both (AC-1, AC-2, AC-4)", () => {
  const headers = ["Tòa", "Tầng", "Trục", "Giá bán"];
  const rowsOf = (tower: (k: number) => string) =>
    Array.from({ length: 20 }, (_, k) => [
      tower(k),
      String((k % 20) + 2).padStart(2, "0"),
      String((k % 9) + 1).padStart(2, "0"),
      "3 tỷ",
    ]);
  const composes = { headers, rows: rowsOf((k) => `A0${(k % 3) + 1}`) };
  const stands = { headers, rows: rowsOf((k) => `Block ${k}`) };
  /** The company once composed its codes of these columns: it remembers the third one as the unit code. */
  const REMEMBERED: LayerView = {
    ...EMPTY,
    templates: [
      {
        id: "m",
        signature: ["toa", "tang", "truc", "gia ban"],
        columns: [
          { standard: "Unit.buildingName" },
          { standard: "Unit.floor" },
          CODE,
          { standard: "Listing.listPrice" },
        ],
      },
    ],
  };

  it("a stack column that made the unit code is asked nothing", () => {
    const m = marked(composes);
    expect(m.columns[2]).toMatchObject({ target: { standard: "unitCode" }, why: "composed" });
    expect(m.columns[2]!.sign).toBeUndefined();
    expect(heldQuestions(m.columns), "the unit code is asked about").toBe(0);
  });
  it("one a person dropped stays dropped, and is no unit code behind their back", () => {
    const m = marked(composes, EMPTY, chosen(2, { skip: true }));
    expect(m.columns[2]!.target, "the dropped column went in as the code").toEqual({ skip: true });
  });
  it("one a person kept goes into its own field", () => {
    const own: Target = { newField: { name: "Trục", kind: "text", options: [] } };
    expect(marked(composes, EMPTY, chosen(2, own)).columns[2]!.target).toEqual(own);
  });

  it("control: a remembered unit code that no longer composes waits", () => {
    expect(marked(composes, REMEMBERED).columns[2]!.why).toBe("composed");
    expect(isHeld(marked(stands, REMEMBERED).columns[2]!)).toBe(true);
  });
  it("one cell that is no stack among the first ten is enough, and the answer holds there too", () => {
    const rows = composes.rows.map((r, k) => (k === 2 ? [r[0]!, r[1]!, "x9y", r[3]!] : r));
    const c = marked({ headers, rows }, REMEMBERED).columns[2]!;
    expect(isHeld(c)).toBe(true);
    const kept = marked({ headers, rows }, REMEMBERED, chosen(2, c.proposed!)).columns[2]!;
    expect(kept.target, "the answer was lost and the column still blocks").toEqual(c.proposed);
  });
  it("the answers to the other columns, and every other choice, stand as they were", () => {
    const wide = {
      headers: [...headers, "Lời dặn", "Ý kiến"],
      rows: stands.rows.map((r, k) => [...r, `dặn ${k}`, `góp ${k}`]),
    };
    const before = marked(wide, REMEMBERED);
    const others: Choices = {
      ...NO_CHOICES,
      columns: { 4: { target: before.columns[4]!.proposed! }, 5: { target: { skip: true } } },
      skipRows: [3],
    };
    const own = before.columns[2]!.proposed!;
    const sent: Choices = { ...others, columns: { ...others.columns, 2: { target: own } } };
    const [was, now] = [marked(wide, REMEMBERED, others), marked(wide, REMEMBERED, sent)];
    expect(now.columns[2]!.target).toEqual(own);
    const rest = (m: MarkedTable) => m.columns.filter((c) => c.index !== 2).map((c) => c.target);
    expect(rest(now), "another answer was lost").toEqual(rest(was));
    expect(rest(now).slice(-2)).toEqual([before.columns[4]!.proposed, { skip: true }]);
    expect(now.rows[3]!.fate).toBe(was.rows[3]!.fate);
    expect(now.rows[3]!.fate, "the row left out").not.toBe(now.rows[4]!.fate);
  });
  it.each([
    ["kept", (c: ColumnMatch): Target => c.proposed!],
    ["dropped", (): Target => ({ skip: true })],
    ["sent to another field", (): Target => ({ standard: "Unit.livingArea" })],
  ])("and once %s it has that answer", (_, answer) => {
    const target = answer(marked(stands, REMEMBERED).columns[2]!);
    const c = marked(stands, REMEMBERED, chosen(2, target)).columns[2]!;
    expect(isHeld(c), "the answer was lost and the column still blocks").toBe(false);
    expect(c.target).toEqual(target);
  });

  it("one asked again makes the code again, and then asks nothing", () => {
    const m = marked(composes, EMPTY, { ...NO_CHOICES, returned: [2] });
    expect(m.columns[2]!.why).toBe("composed");
    expect(heldQuestions(m.columns), "the unit code is asked about").toBe(0);
  });
  it("nor does one remembered for a field of the company, with a phone below the rows that are tried", () => {
    const layer: LayerView = {
      ...EMPTY,
      fields: [field("rieng", "Ghi chú riêng")],
      templates: REMEMBERED.templates.map((t) => ({
        ...t,
        columns: t.columns.map((c, i) => (i === 2 ? { custom: "rieng" } : c)),
      })),
    };
    const rows = composes.rows.map((r, k) =>
      k === 15 ? [r[0]!, r[1]!, "0 900 000 001", r[3]!] : r,
    );
    const m = marked({ headers, rows }, layer);
    expect(m.columns[2]!.why).toBe("composed");
    expect(heldQuestions(m.columns), "the unit code is asked about").toBe(0);
    // Control: where the three make no code, the phone has the column asked about.
    const apart = rows.map((r, k) => [`Block ${k}`, ...r.slice(1)]);
    expect(isHeld(marked({ headers, rows: apart }, layer).columns[2]!)).toBe(true);
  });
  describe("the remembered unit code column chosen by hand again, one cell of the three no stack", () => {
    const code: Target = { standard: "unitCode" };
    const odd = composes.rows.map((r, k) => (k === 2 ? [r[0]!, "x9y", r[2]!, r[3]!] : r));
    it.each([
      ["chosen", []],
      ["taken out and chosen", [2]],
    ])("%s, it still waits, and no row goes in under the bare stack", (_, returned) => {
      const m = marked({ headers, rows: odd }, REMEMBERED, { ...chosen(2, code), returned });
      expect(isHeld(m.columns[2]!), "a bare stack is taken for a unit code").toBe(true);
      expect(m.canApply).toBe(false);
      expect(m.rows.every((r) => r.fate === "blocked" && !r.unit)).toBe(true);
    });
    it.each([
      ["chosen", []],
      ["taken out and chosen", [2]],
    ])("control: %s where the three make a code, the whole code goes in", (_, returned) => {
      const m = marked(composes, REMEMBERED, { ...chosen(2, code), returned });
      expect(m.columns[2]!.why).toBe("composed");
    });
  });
  it("another column chosen for the code while the remembered one is kept: the answer stands, the code waits", () => {
    const wide = {
      headers: [...headers, "Ký hiệu"],
      rows: stands.rows.map((r) => [...r, `${r[0]}-${r[1]}-${r[2]}`]),
    };
    const layer = {
      ...EMPTY,
      templates: [
        {
          ...REMEMBERED.templates[0]!,
          signature: [...REMEMBERED.templates[0]!.signature, "ky hieu"],
          columns: [...REMEMBERED.templates[0]!.columns, { skip: true as const }],
        },
      ],
    };
    const kept = marked(wide, layer).columns[2]!.proposed!;
    const both: Choices = {
      ...NO_CHOICES,
      columns: { 2: { target: kept }, 4: { target: { standard: "unitCode" } } },
    };
    const { columns } = marked(wide, layer, both);
    expect(columns[2]!.target, "the answer was lost and the column still blocks").toEqual(kept);
    expect(isHeld(columns[4]!), "another unit code column went in").toBe(true);
  });

  /** Why a column may block a file without waiting: each has a line of its own on the step. */
  const SEEN = ["no-unit-column", "same-target", "field-refused", "owner-column"];
  /** The two rules that hold on every path; the words name the one a column breaks. */
  function broken(columns: readonly ColumnMatch[], choices: Choices): string[] {
    return columns.flatMap((c) => {
      const answer = choices.columns[c.index]?.target;
      const isDropped = !!c.target && "skip" in c.target;
      return [
        isHeld(c) && c.target ? "used by the machine and still asked about" : "",
        isHeld(c) && c.mark !== "block" ? "waits and does not block" : "",
        isHeld(c) && answer ? "answered and still waits" : "",
        answer && "skip" in answer && !isDropped ? "said to be dropped and used" : "",
        c.mark === "block" && !isHeld(c) && !SEEN.includes(c.why) ? `blocks unseen: ${c.why}` : "",
      ].flatMap((x) => (x ? [`${c.header}: ${x}`] : []));
    });
  }
  /** A press as the screen sends it: a column moved off a standard field is said to be taken out of it. */
  const press = (choices: Choices, c: ColumnMatch, target: Target | null): Choices => ({
    ...choices,
    columns: target ? { ...choices.columns, [c.index]: { target } } : choices.columns,
    ...(c.target && "standard" in c.target
      ? { returned: [...(choices.returned ?? []), c.index] }
      : {}),
  });

  it("holds on every path through every sample file and the tables of three columns", async () => {
    const parts = ["Căn", "Số căn", "Trục", "Trục căn"].flatMap((stack) =>
      [composes, stands].map((t, k) => ({
        file: `${stack} ${k === 0 ? "composes" : "does not"}`,
        headers: ["Tòa", "Tầng", stack, "Giá bán", "Lời dặn"],
        // A phone below the rows that are tried: the columns still compose, and this one looks like a person's.
        rows: t.rows.map((r, i) => [...r.with(2, i === 15 ? PHONES[0]! : r[2]!), `dặn ${i}`]),
      })),
    );
    const tables = [...parts, ...(await sampleTables())];
    expect(tables.length).toBeGreaterThanOrEqual(8 + 87);
    const wrong: string[] = [];
    const seen = { waits: 0, composed: 0, moved: 0, remembered: 0 };
    for (const f of tables) {
      const rows = f.rows.slice(0, 40);
      const read = (layer: LayerView, choices: Choices) =>
        matchColumns(f.headers, layer, choices, rows);
      const first = read(EMPTY, NO_CHOICES);
      const signature = templateSignature(f.headers);
      type Memory = ReturnType<typeof templateColumnOf> | { custom: string };
      const remembering = (columns: Memory[]): LayerView => ({
        ...EMPTY,
        fields: [field("rieng", "Ghi chú riêng")],
        templates: [{ id: "m", signature, columns }],
      });
      const layers = [
        EMPTY,
        remembering(first.map(templateColumnOf)),
        // The company remembers another column as the code, as after a file whose three columns composed, or as a field.
        ...[CODE, { custom: "rieng" }].flatMap((as) =>
          first.map((c) => remembering(first.map((o) => (o === c ? as : templateColumnOf(o))))),
        ),
      ];
      for (const layer of layers) {
        const say = (columns: readonly ColumnMatch[], choices: Choices, path: string) => {
          for (const b of broken(columns, choices)) wrong.push(`${f.file} · ${path} · ${b}`);
        };
        const start = read(layer, NO_CHOICES);
        say(start, NO_CHOICES, "untouched");
        seen.composed += start.filter((c) => c.why === "composed").length;
        seen.remembered += start.filter((c) => isHeld(c) && layer !== EMPTY).length;
        // Each column that waits, or that makes the code, kept, dropped or taken out of its field by itself.
        for (const c of start.filter((x) => isHeld(x) || x.composed)) {
          seen.waits += 1;
          for (const target of [{ skip: true } as const, ...(c.proposed ? [c.proposed] : [null])]) {
            const choices = press(NO_CHOICES, c, target);
            const after = read(layer, choices);
            say(after, choices, `${c.header} answered`);
            seen.moved += choices.returned ? 1 : 0;
          }
        }
        // And all of them together: nothing waits, and nothing blocks that has no line of its own.
        const all = start.filter(isHeld).reduce((x, c) => press(x, c, c.proposed!), NO_CHOICES);
        const done = read(layer, all);
        say(done, all, "all kept");
        if (done.some(isHeld)) wrong.push(`${f.file} · all kept · something still waits`);
        for (const c of start.filter(isHeld))
          if (JSON.stringify(done[c.index]!.target) !== JSON.stringify(c.proposed))
            wrong.push(`${f.file} · all kept · ${c.header}: not the answer that was sent`);
      }
    }
    expect([...new Set(wrong)].slice(0, 20), "a column that breaks a rule").toEqual([]);
    expect(Object.entries(seen).filter(([, n]) => n < 8)).toEqual([]);
  }, 240_000);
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
  it("a file of columns with no name still remembers the ones that have a name", () => {
    const t = {
      headers: ["Mã căn", "Lời dặn", "", "", "", "", ""],
      rows: ["một", "hai", "ba"].map((w, i) => [
        `S1.02-0${i + 1}`,
        `lời ${w}`,
        ...Array(5).fill(`chữ ${w}`),
      ]),
    };
    const template = {
      id: "m",
      signature: templateSignature(t.headers),
      columns: [CODE, { custom: "f1" }, ...Array(5).fill({ skip: true })],
    };
    const c = second(t, { ...EMPTY, fields: [field("f1", "Dặn dò")], templates: [template] });
    expect(c.target, "the named column of such a file asked again").toEqual({ custom: "f1" });
  });
  it("a column with no name is read afresh each time: its place says nothing of what the next file has there", () => {
    const headers = ["Mã căn", "", "Giá bán"];
    const sheet = (cells: string[]) => ({
      headers,
      rows: cells.map((c, i) => [`S1.02-0${i + 1}`, c, `${i + 3} tỷ`]),
    });
    const remembered = (column: { standard: string } | { custom: string } | { skip: true }) => ({
      ...EMPTY,
      fields: [field("c2", "Cột 2")],
      templates: [
        {
          id: "m",
          signature: templateSignature(headers),
          columns: [CODE, column, { standard: "Listing.listPrice" }],
        },
      ],
    });
    // An area the last time, the numbers of the rows this time.
    const counted = second(
      sheet(["1", "2", "3", "4"]),
      remembered({ standard: "Unit.livingArea" }),
    );
    expect(counted, "row numbers written as areas").toMatchObject({ why: "sequence" });
    for (const column of [{ custom: "c2" }, { skip: true as const }])
      expect(
        isHeld(
          second(
            sheet(["Nguyễn Văn Mẫu", "Trần Thị Thử", "ghi thêm", "hỏi lại"]),
            remembered(column),
          ),
        ),
        "cells gone where the place said, unasked",
      ).toBe(true);
  });
  it("the template of the very same file goes before one of another file that shares its headers", () => {
    const layer: LayerView = {
      ...EMPTY,
      fields: [field("nh", "Nơi vay")],
      templates: [
        {
          id: "a",
          signature: ["ma can", "ngan hang", "loi dan"],
          columns: [CODE, { custom: "nh" }, { skip: true }],
        },
        { id: "b", signature: ["ma can", "ngan hang"], columns: [CODE, { skip: true }] },
      ],
    };
    expect(second(t, layer).target, "the answer of another file").toEqual({ skip: true });
  });
  it("a column the machine left out for being empty is read afresh, and one a person dropped is not", () => {
    const left = (column: { skip: true; auto?: true }): LayerView => ({
      ...EMPTY,
      templates: [{ id: "m", signature: ["ma can", "ngan hang"], columns: [CODE, column] }],
    });
    expect(isHeld(second(t, left({ skip: true, auto: true }))), "cells left out unasked").toBe(
      true,
    );
    expect(second(t, left({ skip: true })).target).toEqual({ skip: true });
    const empty = second(table("Ngân hàng", ["", "", ""]), left({ skip: true, auto: true }));
    expect(empty).toMatchObject({ why: "empty-column", target: { skip: true } });
  });
  it("a row number remembered by its name stays out, whichever rows the next file has", () => {
    const layer: LayerView = {
      ...EMPTY,
      templates: [{ id: "m", signature: ["ma can", "stt"], columns: [CODE, { skip: true }] }],
    };
    const first = second(table("STT", ["1", "2", "3", "4"]));
    expect(isUnanswered(first), "a named row number is asked about again").toBe(false);
    for (const cells of [
      ["1", "4", "9", "12"],
      ["1", "2"],
    ])
      expect(second(table("STT", cells), layer).target).toEqual({ skip: true });
  });
  // Every two and every three of these side by side, twins included, each answered three ways, and the same file again.
  const COLUMNS: [string, string[]][] = [
    ["Phòng khách", ["rộng", "vừa ý", "nhỏ gọn"]],
    ["Phòng khách", ["", "", ""]],
    ["", ["", "", ""]],
    ["", ["1", "2", "3"]],
    ["STT", ["1", "2", "3"]],
    ["STT", ["dòng đầu", "dòng giữa", "dòng cuối"]],
    ["Column1", ["1", "2", "3"]],
    ["Giá gốc", ["3 tỷ", "4 tỷ", "5 tỷ"]],
    ["Đợt", ["lô x1", "lô x2", "lô x1"]],
    ["Ghi nhận của người đi xem nhà lần đầu tiên trong tuần", ["thích", "chê xa", "hỏi thêm"]],
  ];
  const places = COLUMNS.map((_, i) => i);
  const pairs = places.flatMap((a) => places.map((b) => [a, b]));
  const sets = [...pairs, ...pairs.flatMap((p) => places.map((c) => [...p, c]))];
  const ANSWERS: [string, (nth: number) => boolean][] = [
    ["every one kept", () => true],
    ["every one dropped", () => false],
    ["one kept, one dropped", (nth) => nth % 2 === 0],
  ];
  /** What the last batch writes of an import: its new fields and its template (store.ts, learnAtEnd). */
  const learned = (columns: readonly ColumnMatch[], layer: LayerView, headers: string[]) => {
    const fields = [...layer.fields];
    const to = columns.map((c) => {
      if (isUnanswered(c)) return { skip: true as const, auto: true as const };
      const t = c.target!;
      if ("skip" in t) return { skip: true as const };
      if ("custom" in t) return t;
      if ("standard" in t) return templateColumnOf(c);
      const code = `f${fields.length}`;
      fields.push({ code, ...t.newField });
      return { custom: code };
    });
    const templates = [{ id: "m", signature: templateSignature(headers), columns: to }];
    return { ...EMPTY, fields, templates };
  };
  it("the pairs and the threes are whole", () => expect(sets).toHaveLength(100 + 1000));
  it.each(ANSWERS)("%s: the same file again asks nothing and goes where it went", (_, isKept) => {
    const wrong: string[] = [];
    for (const set of sets) {
      const t = {
        headers: ["Mã căn", ...set.map((i) => COLUMNS[i]![0])],
        rows: [0, 1, 2].map((r) => [`S1.02-0${r + 1}`, ...set.map((i) => COLUMNS[i]![1][r]!)]),
      };
      const waiting = marked(t).columns.filter(isHeld);
      const said: Choices = {
        ...NO_CHOICES,
        columns: Object.fromEntries(
          waiting.map((c, nth) => [
            c.index,
            { target: isKept(nth) ? c.proposed! : { skip: true as const } },
          ]),
        ),
      };
      const first = marked(t, EMPTY, said);
      let layer = learned(first.columns, EMPTY, t.headers);
      if (!first.canApply) wrong.push(`${set}: the first import does not go in`);
      for (const turn of [2, 3]) {
        const again = marked(t, layer);
        const next = learned(again.columns, layer, t.headers);
        const isSame = JSON.stringify(next) === JSON.stringify(layer);
        if (!again.canApply || again.columns.some(isHeld) || !isSame)
          wrong.push(`${set}, turn ${turn}: ${again.columns.map((c) => `${c.mark}/${c.why}`)}`);
        layer = next;
      }
    }
    expect(wrong.slice(0, 5), "asked or sent elsewhere the second time").toEqual([]);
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
  // Every size of file: the numbers alone would say a price at 12 rows and an area at 100.
  it.each(
    ["Column1", "Cột 1", "11.5"].flatMap((h) =>
      [8, 12, 30, 60, 100, 200].map((n) => [h, n] as const),
    ),
  )("«%s» of %i rows waits, and is no price and no area", (h, n) => {
    const cells = Array.from({ length: n }, (_, i) => String(i + 1));
    expect(isHeld(second(table(h, cells))), "the numbers of the rows written as a measure").toBe(
      true,
    );
  });
  it("control: numbers that do not count up under such a name are still read as an area", () => {
    const cells = ["75", "68", "102", "54", "88", "91", "47", "120", "66", "73", "59", "81"];
    expect(second(table("Column1", cells)).target).toEqual({ standard: "Unit.livingArea" });
  });
  it.each(["", "STT", "Số TT", "Số thứ tự", "Thứ tự", "No.", "#"])("«%s» still is", (h) => {
    expect(second(table(h, ["1", "2", "3", "4"])), "the row number is asked about").toMatchObject({
      why: "sequence",
      target: { skip: true },
    });
  });
});

describe("the door takes every answer the block offers (AC-2)", () => {
  const taken = (c: ColumnMatch) => AnswerSchema.safeParse(c.proposed).success;
  const LONG = [
    "Bàn giao hoàn thiện cơ bản, chưa có thiết bị bếp",
    "Đủ nội thất cao cấp ".repeat(20),
  ];
  const list = [0, 1, 0, 1, 0, 1].map((i) => LONG[i]!);
  it("a choice longer than a short word, as long as its cell", () => {
    const c = second(table("Bàn giao", list));
    expect(c.proposed, "control: a list of long choices").toMatchObject({
      newField: { kind: "single_select" },
    });
    expect(taken(c), "the door refuses what the block offers").toBe(true);
  });
  it.each([
    ["a header of 90 letters", "Tên ".repeat(23), MIXED],
    ["sixty values", "Đợt", Array.from({ length: 180 }, (_, i) => `lô ${i % 60}`)],
    ["days", "Ngày xem", ["01/02/2026", "02/02/2026", "03/02/2026"]],
    ["numbers", "Điểm", ["7,5", "2,5", "9"]],
    ["yes and no", "Đã xem", ["có", "không", "có"]],
    ["emoji", "Dặn 🏠".repeat(12), MIXED],
  ])("%s", (_, header, cells) => {
    const c = second(table(header, cells));
    expect(isHeld(c), "control: the column waits").toBe(true);
    expect(taken(c), "the door refuses what the block offers").toBe(true);
  });
  it("every waiting column of the sample files", async () => {
    let waiting = 0;
    const refused: string[] = [];
    for (const f of await sampleTables())
      for (const c of marked(f).columns.filter(isHeld)) {
        waiting += 1;
        if (!taken(c)) refused.push(`${f.file} «${c.header}»`);
      }
    expect(waiting).toBeGreaterThan(100);
    expect(refused).toEqual([]);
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
  // One phone in full is the easy case: a sheet drops the zero of a number, and people write two or three in one cell.
  // Every spelling is made, none picked: each start a phone may have, each sign between its groups, one to three of them.
  const digits = ["900000001", "900000002", "900000003"];
  const grouped = (n: string, by: string) => [n.slice(0, 3), n.slice(3, 6), n.slice(6)].join(by);
  const written = ["0", "", "84", "+84", "+84 ", "(+84) "].flatMap((start) =>
    ["", " ", ".", "-"].flatMap((by) =>
      [" / ", "-", ", ", "\n", " "].flatMap((between) =>
        [1, 2, 3].map((n) =>
          digits
            .slice(0, n)
            .map((d) => start + grouped(d, by))
            .join(between),
        ),
      ),
    ),
  );
  const around = (phone: string) => [phone, `gọi ${phone}`, `${phone} (chị [Tên])`];
  it("waits however the phone is written", () => {
    const cells = [...new Set(written.flatMap(around))];
    expect(cells.length, "the spellings made").toBeGreaterThan(700);
    const passed = cells.filter(
      (cell) => !isHeld(second(table("Ghi chú", [cell, "x", "y"]), layer)),
    );
    expect(passed, "a phone went in unasked").toEqual([]);
  });
  it("a sum or a measure is no phone: it goes in", () => {
    const sums = ["10.350.000.000", "3.950.000.000", "8500000000 đồng", "12,5 tỷ", "70 m2", "2027"];
    const asked = sums.filter((cell) => isHeld(second(table("Ghi chú", [cell, "x", "y"]), layer)));
    expect(asked, "a sum was asked about as a phone").toEqual([]);
    // In a field of numbers a bare sum is one too; in a field of words nothing tells it from a phone, and it is asked.
    const amount = { ...field("gg", "Giá gốc"), kind: "number" as const };
    const withAmount: LayerView = { ...layer, fields: [...layer.fields, amount] };
    const bare = ["950000000", "8500000000", "3950000000"];
    expect(second(table("Giá gốc", bare), withAmount)).toMatchObject({ target: { custom: "gg" } });
    expect(isHeld(second(table("Ghi chú", bare), layer)), "words").toBe(true);
  });
  it.each(["Giá USDT", "HSĐT", "TSĐT dự án"])("«%s» says no phone: a phone in it waits", (name) => {
    const c = second(table(name, PHONES), { ...EMPTY, fields: [field("x", name)] });
    expect(isHeld(c), `a phone went in unasked under «${name}»`).toBe(true);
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
  it.each([
    "Cơ cấu căn",
    "Có thang máy",
    "Phòng khách",
    "Tên tòa",
    "Chi phí",
    "Ảnh",
    "Chủ đầu tư",
    "Cổ phần",
    "Dãy",
  ])("ordinary words under «%s» stay choices: only the cells say whose they are", (header) => {
    const t = table(header, ["loại ba", "loại hai", "loại ba", "loại hai"]);
    const c = second(t);
    expect(c.proposed, "a list lost to the name of its column").toMatchObject({
      newField: { kind: "single_select", options: ["loại ba", "loại hai"] },
    });
    expect(second(t, EMPTY, keep(c)).target).toEqual(c.proposed);
  });
  it("known limit: bare given names become choices once kept, and their column is asked alone", () => {
    const c = second(table("Chủ Trung", ["Lan", "Mẫu", "Lan", "Mẫu"]));
    expect([isHeld(c), c.sign]).toEqual([true, "name"]);
    expect(c.proposed).toMatchObject({ newField: { options: ["Lan", "Mẫu"] } });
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
  // Every kind the machine reads out of the other cells, with one cell of a person among them; none may stay that kind.
  const KINDS: [string, string[]][] = [
    ["number", ["10", "25", "31", "47"]],
    ["date", ["12/05/2026", "13/06/2026", "14/07/2026", "15/08/2026"]],
  ];
  const THEIRS = [
    "0900000001",
    "0900 000 001",
    "+84900000001",
    "001000000001",
    "[ten]@vi-du.vn",
    "Nguyễn Văn Mẫu",
    "anh Mẫu",
  ];
  it.each(KINDS.flatMap(([kind, cells]) => THEIRS.map((one) => [kind, one, cells] as const)))(
    "a column of kind %s with «%s» in it is kept as written, in a text field",
    (kind, one, others) => {
      expect(second(table("Ghi nhanh", others)).proposed, "control: the kind").toMatchObject({
        newField: { kind },
      });
      const t = table("Ghi nhanh", [...others, one]);
      const waiting = second(t);
      expect(waiting.proposed, "a person's cell among cells of a kind").toEqual({
        newField: { name: "Ghi nhanh", kind: "text", options: [] },
      });
      const sent: Target = {
        newField: { name: "Ghi nhanh", kind: kind as "number", options: [] },
      };
      expect(second(t, EMPTY, chosen(1, sent)).target, "the kind sent for it").toEqual({
        newField: { name: "Ghi nhanh", kind: "text", options: [] },
      });
    },
  );
  // Yes and no has no choices to read, and the signed row nap-tep-co-khong-doc-dung-nghia writes no such cell on a listing.
  it.each(THEIRS)(
    "a column of yes and no with «%s» in it stays one, and that cell is asked",
    (one) => {
      const t = table("Ghi nhanh", ["có", "không", "có", "không", one]);
      const field = { newField: { name: "Ghi nhanh", kind: "boolean" as const, options: [] } };
      expect(second(t).proposed, "the kind of a yes-or-no column").toEqual(field);
      const m = marked(t, EMPTY, chosen(1, field));
      expect(m.columns[1]!.target, "the kind sent for it").toEqual(field);
      expect(m.cells.map((r) => r[1]!.value)).toEqual([true, false, true, false, null]);
      expect(m.cells.at(-1)![1], "a person's cell is not asked").toMatchObject({ mark: "ask" });
    },
  );
  // The guess reads bare letters, so «Cô» and «có» look alike to it: the column stays yes and no, and takes no cell of it.
  it.each([
    ["names after «Cô»", ["Cô Mẫu", "Cô Thử", "Cô Mẫu Hai"]],
    [
      "a phone among bare words",
      ["co sổ", "chua có sổ", "co sổ đỏ", "chua có sổ", "co sổ", "chị Mẫu 0900000001"],
    ],
  ])("%s: the column is of yes and no, and a person is asked about each cell", (_, cells) => {
    const t = table("Ghi nhanh", cells);
    const { proposed } = second(t);
    expect(proposed, "the kind of a column read as yes and no").toEqual({
      newField: { name: "Ghi nhanh", kind: "boolean", options: [] },
    });
    const m = marked(t, EMPTY, chosen(1, proposed!));
    expect(m.cells.map((r) => [r[1]!.value, r[1]!.mark])).toEqual(cells.map(() => [null, "ask"]));
  });
  it.each([
    ["phones", ["0900000001", "0900000002", "0900000003"]],
    ["phones that come again", ["0900000001", "0900000002", "0900000001", "0900000002"]],
    ["citizen's cards", ["001000000001", "001000000005", "001000000003"]],
    ["codes with a zero before", ["012", "045", "178"]],
    ["more digits than a number holds", ["19001234567890123", "19001234567890124"]],
    ["more decimals than a number holds", ["3.14159265358979323846", "2.71828182845904523536"]],
  ])("%s keep every digit", (_, cells) => {
    expect(second(table("Ghi nhanh", cells)).proposed, "digits lost to a number").toMatchObject({
      newField: { kind: "text" },
    });
  });
  it.each([
    [["8500000000", "3500003000"]],
    [["0,5", "0,75", "1,2"]],
    [["68.5", "70", "102"]],
    [["5,5", "7", "8", "9", "08/05/2026"]],
    // What Excel holds of a division: seventeen digits, and a number gives back every one of them.
    [["33.333333333333336", "35.666666666666664", "38"]],
    [["1.5", "0.30000000000000004", "2.5"]],
    [["33,333333333333336", "35,666666666666664", "38,5"]],
    [["33.333333333333336 m2", "35,666666666666664 m²", "38 m2"]],
    [["-33.333333333333336", "-2.5", "4"]],
  ])("control: %s stays a column of numbers", (cells) => {
    expect(second(table("Ghi nhanh", cells)).proposed).toMatchObject({
      newField: { kind: "number" },
    });
  });
  it.each([
    ["0,5", "0,75", "1,2"],
    ["0.5", "0.75", "1.2"],
    ["1/2", "0/3", "1/4"],
  ])("«%s», «%s», «%s» are no yes and no: every cell goes into the field", (...cells) => {
    const t = table("Ghi nhanh", cells);
    const m = marked(t, EMPTY, keep(second(t)));
    expect(
      m.cells.map((r) => r[1]!.mark),
      "cells of a kept column left out",
    ).not.toContain("ask");
  });
  it("a dropped column carries nothing of its cells", () => {
    // Cells that do become choices: names never do, so with them the case would hold for a column nobody dropped too.
    const lots = ["lô x1", "lô x2", "lô x1", "lô x2"];
    expect(JSON.stringify(second(table("Đợt", lots)).proposed), "control: choices").toMatch(
      /lô x1/,
    );
    const c = second(table("Đợt", lots), EMPTY, chosen(1, { skip: true }));
    expect(c.target).toEqual({ skip: true });
    expect(JSON.stringify(c), "a dropped column still carries its cells").not.toMatch(/lô x/);
  });
});

it("matchColumns without rows proposes nothing", () => {
  expect(matchColumns(["Mã căn", "Ghi chép"], EMPTY, NO_CHOICES)[1]!.proposed).toBeUndefined();
});

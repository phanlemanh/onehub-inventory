// Row nap-tep-cot-la-cho-bam-giu on this lane's Postgres: the three doors of /api/v1/imports through the real handlers, the
// identity door and withCompany, under the API role that does not own the tables. A column nobody answered makes no field
// and leaves no cell anywhere; what a person kept goes where they were told. Every case has its control beside it.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

/** The one gate every written cell text passes: shut, it writes nothing, as the detector of row NT-C4 may answer. */
const gate = vi.hoisted(() => ({ isShut: false }));
vi.mock("@/modules/imports/cell-out", async (original) => {
  const real = await original<typeof import("@/modules/imports/cell-out")>();
  return {
    ...real,
    cellOut: (cell: Parameters<typeof real.cellOut>[0]) =>
      gate.isShut ? null : real.cellOut(cell),
  };
});

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { FIELD_LIMIT } from "@/modules/company-config";
import { withCompany } from "@/modules/identity/with-company";
import { isHeld, NO_CHOICES } from "@/modules/imports";
import { readAsShown } from "@/modules/listings/as-shown";
import { customerCopies } from "@/modules/sharing";
import { unitCard } from "@/modules/sharing/unit-card";

import { keepHeld } from "../cot-cho";
import {
  addField,
  answer,
  apply,
  catalogCodes,
  customOf,
  DROP,
  fieldsOf,
  file,
  importWorld,
  open,
  preview,
  runsOf,
  write,
  type Env,
  type Table,
} from "./cot-la-cua";

beforeEach(() => {
  gate.isShut = false;
});

/** Every table that belongs to a company, asked of the database so a new one is read too, as one string. */
async function everythingWritten(e: Env): Promise<string> {
  const { rows } = await e.w.db.owner.query<{ name: string }>(
    `select c.table_name as name from information_schema.columns c
       join information_schema.tables t using (table_schema, table_name)
      where c.table_schema = 'public' and c.column_name = 'company_id' and t.table_type = 'BASE TABLE'`,
  );
  const tables = rows.map((r) => r.name);
  // The ones an import writes a text of a file into: the file's own record, and what the company learns of it.
  for (const table of ["listings", "import_runs", "company_fields", "company_import_templates"])
    expect(tables).toContain(table);
  for (const table of ["company_value_aliases", "company_pending_units", "company_labels"])
    expect(tables).toContain(table);
  const parts = await Promise.all(
    tables.map((table) =>
      e.w.db.owner.query(`select to_jsonb(t) as row from "${table}" t where company_id = $1`, [
        e.w.A,
      ]),
    ),
  );
  return JSON.stringify(parts.map((p) => p.rows));
}

describe("no answer, no field and no cell, at each of the three doors (AC-1, AC-4)", () => {
  it.each([
    ["phones", ["0900 000 001", "0900 000 002", "0900 000 003"]],
    ["names", ["Nguyễn Văn Mẫu", "Trần Thị Thử", "Lê Văn Mẫu"]],
    ["bare names", ["Mẫu Một", "Thử Hai", "Lan Ba"]],
    ["prices", ["1.234.000", "2.345.000", "3.456.000"]],
  ])(
    "a column of %s waits at the preview and is refused at the open; nothing stands",
    async (_, cells) => {
      const e = await importWorld(`khong_tra_loi_${cells[0]!.length}`);
      const t = file(await catalogCodes(e, 3), "Người bán", cells);
      const o = await open(e, "LA", t, NO_CHOICES);
      expect(isHeld(o.m.columns[1]!), "the column nobody answered waits").toBe(true);
      expect([o.m.canApply, o.status, o.error]).toEqual([false, 400, "blocked-cells"]);
      expect([await fieldsOf(e), await runsOf(e)]).toEqual([[], []]);
      for (const cell of cells) expect(await everythingWritten(e)).not.toContain(cell);
      // Control: the same file, kept, makes the field and writes each cell into it.
      const kept = await apply(e, "LA", t, keepHeld(o.m.columns));
      const [field] = await fieldsOf(e);
      expect(field!.name).toBe("Người bán");
      const asRead = (cell: string) =>
        field!.kind === "number" ? Number(cell.replaceAll(".", "")) : cell;
      const written = (await customOf(e, kept.id)).map((c) => c[field!.code]);
      expect(written.toSorted()).toEqual(cells.map(asRead).toSorted());
    },
  );

  it("columns past the twenty fields wait like the others: none is kept aside as text", async () => {
    const e = await importWorld("vuot_tran");
    for (let i = 0; i < FIELD_LIMIT - 1; i += 1) await addField(e, `co_san_${i}`, `Có sẵn ${i}`, i);
    const codes = await catalogCodes(e, 3);
    const t: Table = {
      headers: ["Mã căn", "Lời dặn A", "Lời dặn B"],
      rows: codes.map((c, i) => [c, `dặn A số ${i}`, `dặn B số ${i}`]),
    };
    const o = await open(e, "LA", t, NO_CHOICES);
    expect([o.status, o.error]).toEqual([400, "blocked-cells"]);
    expect(o.m.customFields.room).toBe(1);
    expect(await everythingWritten(e)).not.toContain("dặn A số");
    // Both kept is one too many: the door refuses, whatever a client sends.
    const both = await open(e, "LA", t, keepHeld(o.m.columns));
    expect([both.status, both.error]).toEqual([400, "blocked-cells"]);
    // One kept and one dropped fits; the dropped one leaves no text anywhere.
    const one = answer(keepHeld(o.m.columns), 2, DROP);
    await apply(e, "LA", t, one);
    expect(await fieldsOf(e)).toHaveLength(FIELD_LIMIT);
    expect(await everythingWritten(e)).toContain("dặn A số 0");
    expect(await everythingWritten(e)).not.toContain("dặn B số");
  });

  it("the writing door refuses a column that waits too, and writes nothing", async () => {
    const e = await importWorld("cua_ghi");
    const t = file(await catalogCodes(e, 3), "Lời dặn", ["dặn một", "dặn hai", "dặn ba"]);
    const waits = await preview(e, "LA", t, NO_CHOICES);
    const choices = keepHeld(waits.m.columns);
    const o = await open(e, "LA", t, choices);
    const pinned = (await runsOf(e))[0]!.columns;
    const pin = (columns: unknown) =>
      e.w.db.owner.query("update import_runs set columns = $2::jsonb where id::text = $1", [
        o.id,
        JSON.stringify(columns),
      ]);
    // The door before this one opens no such import, so the waiting column is put on an open one by hand.
    await pin([pinned[0], waits.m.columns[1]]);
    const said = await write(e, "LA", o.id, t, choices, o.m);
    expect([said.status, said.error]).toEqual([400, "blocked-cells"]);
    expect([await fieldsOf(e), await customOf(e, o.id)]).toEqual([[], []]);
    expect(await everythingWritten(e)).not.toContain("dặn một");
    // Control: the column as it was answered, and the same batch is written.
    await pin(pinned);
    expect(await write(e, "LA", o.id, t, choices, o.m)).toMatchObject({ status: 200, created: 3 });
  });

  it("an import opened by the code before this row writes no more: 409 table-changed, and no field", async () => {
    const e = await importWorld("mo_o_ma_cu");
    const t = file(await catalogCodes(e, 3), "Lời dặn", ["dặn một", "dặn hai", "dặn ba"]);
    const waits = await preview(e, "LA", t, NO_CHOICES);
    const choices = keepHeld(waits.m.columns);
    const o = await open(e, "LA", t, choices);
    const pinned = (await runsOf(e))[0]!.columns;
    expect(pinned[1]).toMatchObject({ pressed: true });
    const pin = (columns: unknown) =>
      e.w.db.owner.query("update import_runs set columns = $2::jsonb where id::text = $1", [
        o.id,
        JSON.stringify(columns),
      ]);
    const { pressed: _, ...unpressed } = pinned[1]!;
    const overflow = { ...unpressed, target: null, mark: "keep", why: "field-overflow" };
    // As that code wrote a field it made by itself: these two reasons, and no sign of a press.
    const byItself = ["new-field", "code-part"].map((why) => ({ ...unpressed, why }));
    for (const old of [unpressed, ...byItself, overflow]) {
      await pin([pinned[0], old]);
      const said = await write(e, "LA", o.id, t, choices, o.m);
      expect([said.status, said.error], "a batch of an import opened before the row").toEqual([
        409,
        "table-changed",
      ]);
      expect([await fieldsOf(e), await customOf(e, o.id)]).toEqual([[], []]);
    }
    // Control: pinned as this code pins it, the same batch is written, and sent twice it answers what it wrote.
    await pin(pinned);
    expect(await write(e, "LA", o.id, t, choices, o.m)).toMatchObject({ status: 200, created: 3 });
    await pin([pinned[0], unpressed]);
    expect(await write(e, "LA", o.id, t, choices, o.m)).toMatchObject({ status: 200, created: 3 });
    expect(await customOf(e, o.id)).toHaveLength(3);
  });
});

describe("what a person answered is remembered with the file (AC-6, AC-10)", () => {
  it("the same file again: the kept column goes to its field, the dropped one is dropped, nothing waits", async () => {
    const e = await importWorld("nap_lai");
    const codes = await catalogCodes(e, 6);
    const table = (from: number): Table => ({
      headers: ["Mã căn", "Người bán", "Lời dặn"],
      rows: codes
        .slice(from, from + 3)
        .map((c, i) => [c, `[Tên] bán ${from + i}`, `dặn ${from + i}`]),
    });
    const waits = await preview(e, "LA", table(0), NO_CHOICES);
    await apply(e, "LA", table(0), answer(keepHeld(waits.m.columns), 1, DROP));
    const [field] = await fieldsOf(e);
    expect(field!.name).toBe("Lời dặn");
    const again = await apply(e, "LA", table(3), NO_CHOICES);
    expect(again.m.columns.map((c) => [isHeld(c), c.target])).toEqual([
      [false, { standard: "unitCode" }],
      [false, { skip: true }],
      [false, { custom: field!.code }],
    ]);
    expect(await fieldsOf(e)).toHaveLength(1);
    const written = await customOf(e, again.id);
    expect(written.map((c) => c[field!.code]).sort()).toEqual(["dặn 3", "dặn 4", "dặn 5"]);
    expect(await everythingWritten(e)).not.toContain("[Tên] bán");
  });

  it("a phone on its way into a field whose name says no such thing is asked every time, and kept there", async () => {
    const e = await importWorld("so_may_truong_cu");
    await addField(e, "loi_dan", "Lời dặn");
    const codes = await catalogCodes(e, 6);
    const plain = file(codes.slice(0, 3), "Lời dặn", ["xem sáng", "xem chiều", "xem tối"]);
    // Control: words go into the field of that name without a question.
    expect((await preview(e, "LA", plain, NO_CHOICES)).m.canApply).toBe(true);
    const phones = ["0900 000 001", "0900 000 002", "0900 000 003"];
    for (const from of [0, 3]) {
      const t = file(codes.slice(from, from + 3), "Lời dặn", phones);
      const o = await open(e, "LA", t, NO_CHOICES);
      expect([o.status, o.m.columns[1]!.sign]).toEqual([400, "stray"]);
      const kept = await apply(e, "LA", t, keepHeld(o.m.columns));
      const written = await customOf(e, kept.id);
      expect(written.map((c) => c["loi_dan"]).sort()).toEqual(phones);
    }
    expect(await fieldsOf(e)).toHaveLength(1);
  });
});

describe("what the block offers goes in through the door (AC-2)", () => {
  it("a column of long choices is kept as the list it was before the row, every cell in its place", async () => {
    const e = await importWorld("lua_chon_dai");
    const long = [
      "Bàn giao hoàn thiện cơ bản, chưa có thiết bị bếp",
      "Bàn giao đầy đủ nội thất cao cấp của chủ đầu tư",
    ];
    const cells = [0, 1, 0, 1, 0, 1].map((i) => long[i]!);
    const t = file(await catalogCodes(e, 6), "Bàn giao", cells);
    const waits = await preview(e, "LA", t, NO_CHOICES);
    expect(waits.m.columns[1]!.proposed, "control: long choices").toMatchObject({
      newField: { kind: "single_select" },
    });
    const kept = await apply(e, "LA", t, keepHeld(waits.m.columns));
    const [made] = await fieldsOf(e);
    expect(made!.kind).toBe("single_select");
    const written = await customOf(e, kept.id);
    expect(written.map((c) => c[made!.code]).sort()).toEqual([...cells].sort());
  });

  // Every limit a text meets on its way, one letter under and over it: a field name 40, an answer once 80, a text field
  // 500, a cell 2,000; and the number of choices a field holds, 30.
  const long = (seed: string, length: number, end: string) =>
    seed.repeat(length).slice(0, length - 1) + end;
  const inTurn = (a: string, b: string) => [0, 1, 2, 3, 4, 5].map((i) => (i % 2 ? b : a));
  const WORDS = ["a b", "c d", "e f", "g h", "i k", "l m"];
  const OFFERED: [string, string, string[]][] = [
    ...[39, 40, 41, 80, 81, 499, 500, 501, 2000].map((n): [string, string, string[]] => [
      `two choices of ${n} letters`,
      `Bàn giao ${n}`,
      inTurn(long("bàn giao thô ", n, "x"), long("đủ nội thất ", n, "y")),
    ]),
    ...[1, 2, 29, 30, 31].map((n): [string, string, string[]] => [
      `${n} choices`,
      `Đợt ${n}`,
      Array.from({ length: n * 3 }, (_, i) => `lô ${i % n}`),
    ]),
    ...[500, 501, 2000].map((n): [string, string, string[]] => [
      `prose of ${n} letters`,
      `Lời ${n}`,
      WORDS.map((w, i) => long(`${w} từ ${i} `, n, "z")),
    ]),
    ["a header of 200 letters", long("lời rất dài ", 200, "x"), WORDS],
    ["a header cut inside an emoji", `${"a".repeat(39)}🏠 nhà`, WORDS],
    ["a header of signs", "???", WORDS],
    ["a header with a line break", "Lời\n\tdặn", WORDS],
    ["a header of apart marks", "Lời hẹn".normalize("NFD"), WORDS],
    [
      "choices apart by a sign",
      "Kiểu sơn",
      ["Đỏ-son", "đỏ son.", "ĐỎ SON", "Xanh", "xanh.", "Xanh"],
    ],
    ["choices of signs", "Dấu", inTurn("-", "?")],
    ["choices with an emoji", "Nét", inTurn("👨‍👩‍👧 đủ", "🏠 thô")],
    ["half an emoji", "Nửa", inTurn("a\ud83d", "b c")],
    ["choices over two lines", "Gói", inTurn("bàn giao\nthô", "đủ\r\nnội thất")],
    ["prose over three lines", "Dặn dò", WORDS.map((w) => `${w}\n\nxem lại\t${w}`)],
    ["a zero byte", "Không", inTurn("a\u0000b", "c d")],
    ["days", "Hẹn", ["01/02/2026", "02/02/2026", "03/02/2026", "31/02/2026", "x", "1/1/26"]],
    ["yes and no", "Đã gặp", inTurn("có", "không")],
    ["errors of a formula", "Tính", ["#REF!", "a b", "#N/A", "c d", "e", "f"]],
  ];
  it("whatever its header and its cells, a column that can be kept can be applied, and no cell is lost", async () => {
    let field = 0;
    // A company holds twenty fields: a new one for every fifteen columns.
    for (let from = 0; from < OFFERED.length; from += 15) {
      const e = await importWorld(`moi_dang_${from}`);
      for (const [what, header, cells] of OFFERED.slice(from, from + 15)) {
        field += 1;
        const codes = cells.map(
          (_, i) => `S${field}.${String(Math.floor(i / 9) + 2)}-0${(i % 9) + 1}`,
        );
        const t = file(codes, header, cells);
        const waits = await preview(e, "LA", t, NO_CHOICES);
        expect(waits.status, `${what}: the preview`).toBe(200);
        expect(isHeld(waits.m.columns[1]!), `${what}: control, the column waits`).toBe(true);
        const choices = keepHeld(waits.m.columns);
        const o = await open(e, "LA", t, choices);
        expect([o.status, o.error], `${what}: the open`).toEqual([201, undefined]);
        const w = await write(e, "LA", o.id, t, choices, o.m);
        expect([w.status, w.error], `${what}: the batch`).toEqual([200, undefined]);
        const { code } = (await fieldsOf(e)).at(-1)!;
        const values = (await customOf(e, o.id)).map((c) => c[code] ?? null);
        const shown = o.m.cells.map((r) => r[1]!.value);
        expect(values.map(String).sort(), `${what}: not what the preview showed`).toEqual(
          shown.map(String).sort(),
        );
        const held = values.filter((v) => v !== null).length;
        expect(held + o.m.keptCount, `${what}: a cell went nowhere`).toBe(cells.length);
      }
    }
  });
  it.each([40, 41, 80, 81, 2000])(
    "a choice of %i letters answers a strange cell of the next file",
    async (n) => {
      const e = await importWorld(`tra_loi_${n}`);
      const [a, b] = [long("bàn giao thô ", n, "x"), long("đủ nội thất ", n, "y")];
      const codes = await catalogCodes(e, 12);
      const first = file(codes.slice(0, 6), "Bàn giao", inTurn(a, b));
      await apply(e, "LA", first, keepHeld((await preview(e, "LA", first, NO_CHOICES)).m.columns));
      const second = file(codes.slice(6), "Bàn giao", [a, "lạ hẳn", b, "lạ hẳn", a, b]);
      const asked = await preview(e, "LA", second, NO_CHOICES);
      const question = asked.m.questions.find((q) => q.kind === "value");
      if (question?.kind !== "value") throw new Error("control: the strange cell is asked about");
      const said = { value: a, remember: true, raw: "lạ hẳn" };
      const o = await open(e, "LA", second, { ...NO_CHOICES, values: { [question.key]: said } });
      expect([o.status, o.error], "the door refuses a choice of the field").toEqual([
        201,
        undefined,
      ]);
      const w = await write(
        e,
        "LA",
        o.id,
        second,
        { ...NO_CHOICES, values: { [question.key]: said } },
        o.m,
      );
      expect([w.status, w.error], "the choice cannot be remembered").toEqual([200, undefined]);
      const [made] = await fieldsOf(e);
      const values = (await customOf(e, o.id)).map((c) => c[made!.code]);
      expect(values.sort()).toEqual([a, a, a, a, b, b].sort());
    },
  );
});

describe("the unit code column remembered from a file where it was chosen by hand (AC-1)", () => {
  const code = { target: { standard: "unitCode" as const } };
  const HEADERS = ["Tòa", "Tầng", "Căn", "Giá chào"];
  /** Three units of one tower on one floor; the first floor cell reads as none, so no whole code can be made. */
  const units = (tower: string, floor: string, price: string, first = "x9y"): Table => ({
    headers: HEADERS,
    rows: ["01", "02", "03"].map((stack, i) => [tower, i === 0 ? first : floor, stack, price]),
  });
  const withArea = (t: Table): Table => ({
    headers: [...t.headers, "Diện tích"],
    rows: t.rows.map((r) => [...r, "70"]),
  });
  const unitsOf = async (e: Env) =>
    (
      await e.w.db.owner.query<{ code: string }>(
        "select raw_code as code from company_pending_units where company_id = $1 order by raw_code",
        [e.w.A],
      )
    ).rows.map((r) => r.code);
  const again = { ...NO_CHOICES, columns: { 2: code } };
  const noTower = { ...NO_CHOICES, columns: { 0: { target: DROP } }, returned: [0] };

  it.each([
    ["another floor, chosen again", units("S1", "14", "9 tỷ"), again],
    [
      "another floor, taken out and chosen again",
      units("S1", "14", "9 tỷ"),
      { ...again, returned: [2] },
    ],
    ["another floor and one more column", withArea(units("S1", "14", "9 tỷ")), again],
    ["another floor, the tower taken out", units("S1", "14", "9 tỷ"), noTower],
    ["another tower, chosen again", units("S2", "12", "9 tỷ"), again],
    [
      "another tower, taken out and chosen again",
      units("S2", "12", "9 tỷ"),
      { ...again, returned: [2] },
    ],
  ])("%s: the file is blocked, not put into the units of the first", async (name, t, choices) => {
    const e = await importWorld(`ma_tran_${name.replace(/[^a-z]+/g, "_").slice(0, 30)}`);
    await apply(e, "LA", units("S1", "12", "3 tỷ"), again);
    expect(await unitsOf(e)).toEqual(["01", "02", "03"]);
    // Their listings are over: an open one would keep the second file out by itself.
    await e.w.db.owner.query(
      "update listings set standard_status = 'Withdrawn', withdrawn_reason = 'unreachable'",
    );
    await e.w.db.owner.query("update listing_pending_units set open = false");
    const { m } = await preview(e, "LA", t, choices);
    expect(
      m.rows.map((r) => r.unit),
      "a unit of the first file taken for one of the second",
    ).toEqual([null, null, null]);
    expect(m.canApply).toBe(false);
    expect((await open(e, "LA", t, choices)).status).toBe(400);
  });
  it("control: with every floor read, the whole code is made, and three units more stand beside the first", async () => {
    const e = await importWorld("ma_tran_du");
    await apply(e, "LA", units("S1", "12", "3 tỷ"), again);
    await apply(e, "LA", units("S1", "14", "9 tỷ", "14"), { ...again, returned: [2] });
    expect(await unitsOf(e)).toEqual(["01", "02", "03", "S1.14.01", "S1.14.02", "S1.14.03"]);
  });
});

describe("what stands on the record of an import (AC-11)", () => {
  it("a kept column with a person's data is a text field with no choices; a dropped one leaves no cell", async () => {
    const e = await importWorld("lua_chon");
    const codes = await catalogCodes(e, 6);
    const t: Table = {
      headers: ["Mã căn", "Nhóm khách", "Nhóm hàng"],
      rows: codes.map((c, i) => [
        c,
        i % 2 ? "Nguyễn Văn Mẫu" : "Trần Thị Thử",
        i % 2 ? "x1" : "x2",
      ]),
    };
    const waits = await preview(e, "LA", t, NO_CHOICES);
    await apply(e, "LA", t, answer(keepHeld(waits.m.columns), 2, DROP));
    expect((await fieldsOf(e)).map((f) => [f.kind, f.options])).toEqual([["text", []]]);
    const [run] = await runsOf(e);
    expect(JSON.stringify(run!.columns)).not.toMatch(/Nguyễn Văn Mẫu|x1|x2/);
    expect(JSON.stringify(run!.kept)).not.toMatch(/x1|x2/);
  });

  it("a cell the gate of cell-out.ts refuses is in no field and no kept text of the import", async () => {
    const e = await importWorld("cua_ghi");
    await addField(e, "ghi_chu", "Ghi chú");
    const codes = await catalogCodes(e, 3);
    const t: Table = {
      headers: ["Mã căn", "Lời dặn", "Ghi chú", "Hướng", "Toà"],
      rows: codes.map((c, i) => [c, `dấu-một ${i}`, `dấu-hai ${i}`, "Đông, dấu-ba", "dấu-bốn"]),
    };
    const waits = await preview(e, "LA", t, NO_CHOICES);
    const choices = keepHeld(waits.m.columns);
    const o = await open(e, "LA", t, choices);
    expect(o.status).toBe(201);
    gate.isShut = true;
    expect(await write(e, "LA", o.id, t, choices, o.m)).toMatchObject({ status: 200, created: 3 });
    const shut = JSON.stringify([await customOf(e, o.id), (await runsOf(e)).map((r) => r.kept)]);
    const marks = ["dấu-một", "dấu-hai", "dấu-ba", "dấu-bốn"];
    expect(
      marks.filter((mark) => shut.includes(mark)),
      "cells past the gate",
    ).toEqual([]);
    // Control: with the gate open the same file writes all four.
    const e2 = await importWorld("cua_ghi_mo");
    await addField(e2, "ghi_chu", "Ghi chú");
    gate.isShut = false;
    const kept = await apply(e2, "LA", t, choices);
    const openGate = JSON.stringify([
      await customOf(e2, kept.id),
      (await runsOf(e2)).map((r) => r.kept),
    ]);
    for (const mark of marks) expect(openGate).toContain(mark);
  });
});

describe("a cell of a person, read back from the listing, by the kind of its column (AC-3, AC-10, AC-11)", () => {
  // The screen's marks are measured in nap-tep-cot-la.test.ts; only the listing says what the company can read.
  const CLEAN: Record<string, string[]> = {
    text: ["dặn một", "dặn hai", "dặn ba", "dặn bốn"],
    single_select: ["loại một", "loại hai", "loại một", "loại hai"],
    number: ["10", "25", "31", "47"],
    date: ["12/05/2026", "13/06/2026", "14/07/2026", "15/08/2026"],
    boolean: ["có", "không", "có", "không"],
  };
  const kinds = Object.keys(CLEAN);
  const NAMES = kinds.map((_, k) => `Mục ${"abcde"[k]} riêng`);
  const sheet = (run: string, last?: string): Table => ({
    headers: ["Mã căn", ...NAMES],
    rows: [0, 1, 2, 3, ...(last ? [4] : [])].map((i) => [
      `${run}-12.0${i + 1}`,
      ...kinds.map((kind) => CLEAN[kind]![i] ?? last!),
    ]),
  });
  /** The columns whose field holds the cell on some listing of the import, and every field of the company by its kind. */
  async function where(e: Env, runId: string, cell: string) {
    const fields = await fieldsOf(e);
    const listings = await customOf(e, runId);
    const holds = (code: string) =>
      listings.some((l) => JSON.stringify(l[code] ?? null).includes(cell));
    return {
      made: NAMES.map((n) => fields.find((f) => f.name === n)?.kind),
      on: NAMES.filter((n) => holds(fields.find((f) => f.name === n)!.code)),
      note: listings.some((l) => JSON.stringify(l["ghi_chu"] ?? null).includes(cell)),
    };
  }

  it.each([
    ["phone", "0900 000 001", "stray"],
    ["phone in words", "dặn gọi 0900 000 001", "stray"],
    ["name", "Nguyễn Văn Mẫu", undefined],
  ])("a %s: new columns are asked alone, and the fields the company has", async (_, cell, sign) => {
    const e = await importWorld(`o_nguoi_${cell.length}`);
    await addField(e, "ghi_chu", "Ghi chú");
    const t = sheet("M", cell);
    const waits = (await preview(e, "LA", t, NO_CHOICES)).m.columns.slice(1);
    expect(waits.map((c) => [isHeld(c), c.sign])).toEqual(kinds.map(() => [true, "cells"]));
    const first = await apply(e, "LA", t, keepHeld(waits));
    expect(await where(e, first.id, cell), "a person's cell on the listing, new fields").toEqual({
      made: ["text", "text", "text", "text", "boolean"],
      on: NAMES.slice(0, 4),
      note: false,
    });
    // The same columns in another company of the test: its fields were made of clean cells, so each has its own kind.
    const own = await importWorld(`o_nguoi_cu_${cell.length}`);
    await addField(own, "ghi_chu", "Ghi chú");
    const clean = sheet("S");
    await apply(
      own,
      "LA",
      clean,
      keepHeld((await preview(own, "LA", clean, NO_CHOICES)).m.columns),
    );
    const next = sheet("H", cell);
    const again = (await preview(own, "LA", next, NO_CHOICES)).m.columns;
    expect(again.slice(1).map((c) => [isHeld(c), c.sign])).toEqual(
      kinds.map(() => [sign !== undefined, sign]),
    );
    const second = await apply(own, "LA", next, keepHeld(again));
    expect(await where(own, second.id, cell), "a person's cell on the listing, own fields").toEqual(
      {
        made: kinds,
        on: [NAMES[0]],
        note: false,
      },
    );
  });
});

describe("a column of people the guess takes for yes and no (AC-11)", () => {
  it.each([
    ["names after «Cô»", ["Cô Mẫu", "Cô Thử", "Cô Mẫu Hai"]],
    [
      "a phone among bare words",
      ["co sổ", "chua có sổ", "co sổ đỏ", "chua có sổ", "co sổ", "chị Mẫu 0900 000 001"],
    ],
  ])(
    "%s, kept: the field is of yes and no, and no listing carries a person's cell",
    async (_, cells) => {
      const e = await importWorld(`co_mau_${cells.length}`);
      await addField(e, "ghi_chu", "Ghi chú");
      const t: Table = {
        headers: ["Mã căn", "Người giữ chìa"],
        rows: cells.map((cell, i) => [`M-12.0${i + 1}`, cell]),
      };
      const choices = keepHeld((await preview(e, "LA", t, NO_CHOICES)).m.columns);
      const asked = (await preview(e, "LA", t, choices)).m.cells.map((row) => row[1]!);
      const done = await apply(e, "LA", t, choices);
      const field = (await fieldsOf(e)).find((f) => f.name === "Người giữ chìa")!;
      expect(field.kind).toBe("boolean");
      expect(
        JSON.stringify(await customOf(e, done.id)),
        "a person's cell on the listing",
      ).not.toMatch(/mẫu|thử|0900/i);
      expect(
        asked.map((c) => c.mark),
        "a person is asked about each cell",
      ).toEqual(cells.map(() => "ask"));
    },
  );
});

describe("a name the machine does not know, written after a yes or a no (SP-4)", () => {
  // The name goes into the note of the listing, where the company reads it. It must never go on to a customer.
  it.each([
    ["the company's own note field", false],
    ["the note column of the file", true],
  ])("in %s: neither the copy for a customer nor the Zalo card carries it", async (_, isInFile) => {
    const e = await importWorld(isInFile ? "khach_tep" : "khach_san");
    if (!isInFile) await addField(e, "ghi_chu", "Ghi chú");
    const met = ["có", "có, Trịnh Văn Mẫu", "có, nguyễn văn mẫu", "không, Đinh Thị Mẫu"];
    const codes = await catalogCodes(e, met.length);
    const t: Table = {
      headers: ["Mã căn", "Đã gặp", "Giá bán", ...(isInFile ? ["Ghi chú"] : [])],
      rows: codes.map((code, i) => [code, met[i]!, "3 tỷ", ...(isInFile ? [`dặn ${i}`] : [])]),
    };
    const done = await apply(
      e,
      "LA",
      t,
      keepHeld((await preview(e, "LA", t, NO_CHOICES)).m.columns),
    );
    const ids = (
      await e.w.db.owner.query<{ id: string }>(
        `update listings set standard_status = 'Active', furnished = 'Furnished', legal_status = 'Sổ hồng',
                occupant_type = 'Vacant', list_price = 3000000000
          where import_run_id::text = $1 returning id::text`,
        [done.id],
      )
    ).rows.map((row) => row.id);
    const shown = await withCompany(e.w.pool, { companyId: e.w.A, userId: e.w.id.LA }, (c) =>
      readAsShown(c, e.w.id.LA, ids),
    );
    const theirs = /mẫu|trịnh|đinh|dặn/i;
    const units = ids.map((id) => shown.get(id)!);
    // Control: the same words are found where the company reads them.
    expect(
      units.filter((u) => /mẫu/i.test(JSON.stringify(u.listing.customFields))).length,
      "the names stand in the notes",
    ).toBe(3);
    for (const unit of units) {
      const card = unitCard(unit, PUBLIC_UNIT_WORDS);
      const copies = customerCopies(
        [unit.listing],
        PUBLIC_UNIT_WORDS,
        unit.catalog ? { [unit.listing.id]: unit.catalog } : {},
      );
      expect(card, "a card is made").toHaveProperty("text");
      expect(copies, "a copy is made").toHaveLength(1);
      expect(JSON.stringify([card, copies]), "a name goes out to a customer").not.toMatch(theirs);
    }
  });
});

describe("another company (SP-1)", () => {
  it("what company A keeps opens nothing for company B, whose same file still waits", async () => {
    const e = await importWorld("cach_ly");
    await e.w.db.owner.query(
      "update company_members set roles = '{TeamLead,ListAgent}' where company_id = $1 and user_id = $2",
      [e.w.B, e.w.id.Y],
    );
    const t = file(await catalogCodes(e, 3), "Lời dặn", ["dặn một", "dặn hai", "dặn ba"]);
    const waits = await preview(e, "LA", t, NO_CHOICES);
    await apply(e, "LA", t, keepHeld(waits.m.columns));
    const b = await open(e, "Y", t, NO_CHOICES);
    expect([b.status, isHeld(b.m.columns[1]!), b.m.customFields]).toEqual([
      400,
      true,
      { room: FIELD_LIMIT, names: {} },
    ]);
    expect([await fieldsOf(e, e.w.B), (await fieldsOf(e)).length]).toEqual([[], 1]);
  });
});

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

import { FIELD_LIMIT } from "@/modules/company-config";
import { isHeld, NO_CHOICES } from "@/modules/imports";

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

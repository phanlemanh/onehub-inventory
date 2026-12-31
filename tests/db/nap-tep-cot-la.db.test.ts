// Row nap-tep-cot-la-cho-bam-giu on this lane's Postgres: the three doors of /api/v1/imports through the real handlers, the
// identity door and withCompany, under the API role that does not own the tables. A column nobody answered makes no field
// and leaves no cell anywhere; what a person kept goes where they were told. Every case has its control beside it.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { FIELD_LIMIT } from "@/modules/company-config";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import { openDoor } from "@/modules/identity/action-door";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import {
  isHeld,
  NO_CHOICES,
  type Choices,
  type ColumnMatch,
  type MarkedTable,
  type Target,
} from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";

import { keepHeld } from "../cot-cho";
import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

beforeEach(() => {
  gate.isShut = false;
});

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3495";
const URL_ = `${ORIGIN}/api/v1/imports`;

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function importWorld(suffix: string) {
  const w = await world(`cot_la_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-cot-la", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createImportsHandlers({ door, withCompany });
  const cookies = new Map<string, string>();
  const cookie = async (who: Person, company = who === "Y" ? w.B : w.A): Promise<string> => {
    const key = `${who}:${company}`;
    const have = cookies.get(key);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
      );
    cookies.set(key, c);
    return c;
  };
  return { w, h, cookie };
}
type Env = Awaited<ReturnType<typeof importWorld>>;
interface Table {
  headers: string[];
  rows: string[][];
}

/** Codes of the sample catalog, so the rows become listings of catalog units. */
const catalogCodes = async (e: Env, n: number) =>
  (
    await e.w.db.owner.query<{ value: string }>(
      `select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_'
        order by value limit $1`,
      [n],
    )
  ).rows.map((r) => r.value);

async function preview(e: Env, who: Person, t: Table, choices: Choices) {
  const res = await e.h.preview(
    req(
      `${URL_}/preview`,
      "POST",
      { headers: t.headers, rows: t.rows, choices },
      await e.cookie(who),
    ),
  );
  return { status: res.status, m: (await res.json()) as MarkedTable };
}

/** The first door after the preview: opens the import with the counts the person saw. */
async function open(e: Env, who: Person, t: Table, choices: Choices) {
  const p = await preview(e, who, t, choices);
  const expected = { ...p.m.counts, createCount: p.m.createCount };
  const file = { fileName: "cot-la.xlsx", sheetName: null, expected };
  const res = await e.h.open(req(URL_, "POST", { ...t, choices, ...file }, await e.cookie(who)));
  const said = (await res.json()) as { id?: string; error?: string };
  return { status: res.status, id: said.id ?? "", error: said.error, m: p.m };
}

/** The writing door: the one batch of a small file, with every cell of the new fields as the screen sends them. */
async function write(e: Env, who: Person, id: string, t: Table, choices: Choices, m: MarkedTable) {
  const fresh = m.columns.filter((c) => c.target && "newField" in c.target).map((c) => c.index);
  const allNewFieldCells = Object.fromEntries(
    t.rows.flatMap((r, i) => fresh.map((j) => [`${i}:${j}`, r[j] ?? ""])),
  );
  const batch = { ...t, choices, batchNo: 0, rowOffset: 0, last: true, allNewFieldCells };
  const res = await e.h.batch(req(`${URL_}/${id}/batches`, "POST", batch, await e.cookie(who)), id);
  const said = (await res.json()) as { created?: number; error?: string };
  return { status: res.status, created: said.created, error: said.error };
}

/** Opens and writes a file once its choices are complete. */
async function apply(e: Env, who: Person, t: Table, choices: Choices) {
  const o = await open(e, who, t, choices);
  expect([o.status, o.error]).toEqual([201, undefined]);
  expect(await write(e, who, o.id, t, choices, o.m)).toMatchObject({ status: 200 });
  return o;
}

const fieldsOf = async (e: Env, company = e.w.A) =>
  (
    await e.w.db.owner.query<{ code: string; name: string; kind: string; options: string[] }>(
      "select code, name, kind, options from company_fields where company_id = $1 and retired_at is null order by position",
      [company],
    )
  ).rows;
const runsOf = async (e: Env) =>
  (
    await e.w.db.owner.query<{ id: string; columns: ColumnMatch[]; kept: { raw: string }[] }>(
      "select id::text, columns, kept from import_runs where company_id = $1 order by created_at",
      [e.w.A],
    )
  ).rows;
const customOf = async (e: Env, runId: string) =>
  (
    await e.w.db.owner.query<{ custom_fields: Record<string, unknown> }>(
      "select custom_fields from listings where import_run_id::text = $1",
      [runId],
    )
  ).rows.map((r) => r.custom_fields);
const addField = (e: Env, code: string, name: string, position = 0) =>
  e.w.db.owner.query(
    "insert into company_fields (company_id, code, name, kind, position) values ($1, $2, $3, 'text', $4)",
    [e.w.A, code, name, position],
  );
/** Every table of the import that holds a text of a file, as one string. */
async function everythingWritten(e: Env): Promise<string> {
  const parts = await Promise.all(
    ["listings", "import_runs", "company_fields", "company_import_templates"].map((table) =>
      e.w.db.owner.query(`select to_jsonb(t) as row from ${table} t where company_id = $1`, [
        e.w.A,
      ]),
    ),
  );
  return JSON.stringify(parts.map((p) => p.rows));
}

const answer = (choices: Choices, index: number, target: Target): Choices => ({
  ...choices,
  columns: { ...choices.columns, [index]: { target } },
});
const DROP = { skip: true } as const;
const file = (codes: string[], header: string, cells: string[]): Table => ({
  headers: ["Mã căn", header],
  rows: codes.map((c, i) => [c, cells[i]!]),
});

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
      // Control: the same file, kept, makes the field and writes the cells.
      const kept = await apply(e, "LA", t, keepHeld(o.m.columns));
      expect((await fieldsOf(e)).map((f) => f.name)).toEqual(["Người bán"]);
      expect(await customOf(e, kept.id)).toHaveLength(3);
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
    for (const old of [unpressed, overflow]) {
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
      rows: codes.slice(from, from + 3).map((c, i) => [c, `[Tên] ${from + i}`, `dặn ${from + i}`]),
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
    expect(await everythingWritten(e)).not.toContain("[Tên] ");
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

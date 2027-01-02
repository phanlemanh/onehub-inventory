// E3 of row NT-H (nap-tep-loi-excel-moi) on this lane's Postgres: files with the new Excel errors through the real
// handlers of /api/v1/imports, the identity door and withCompany under a role that owns no table. What was written is
// read back as the owner, never from the answer of the door. Red on main aa56d4bd: (1) #SPILL! in the unit code is a
// listing.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { cellKey, NO_CHOICES, readTable, type Choices, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { asImporter, listingIdOf, rereadImportValues } from "@/modules/imports/server";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3495";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });

async function setUp(suffix: string) {
  const w = await world(`nhap_tep_loi_moi_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const sent = captureSender();
  const auth = createAuthHandlers(() => ({
    pool: w.pool,
    secret: "test-secret-loi-moi",
    sender: sent.sender,
  }));
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = keepingAll(createImportsHandlers({ door, withCompany }));
  const email = w.email.LA;
  await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const code = sent.sent.find((m) => m.email === email)?.text.match(/\b\d{6}\b/)?.[0];
  const session = await auth.verifyCode(
    req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code }),
  );
  const cookie = (session.headers.get("set-cookie") ?? "").split(";")[0]!;
  return { w, h, cookie };
}
type Env = Awaited<ReturnType<typeof setUp>>;

interface Kept {
  row: number;
  header: string;
  raw: string;
  why: string;
}

/** Reads the file as the screen does, applies it in one batch, and gives back what the database holds of it. */
async function applyCsv(e: Env, table: string[][], choices: Choices = NO_CHOICES) {
  const text = table.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
  const t = await readTable(new Blob([text]), "loi.csv");
  if (!t.ok) throw new Error(t.problem);
  const sheet = { headers: t.headers, rows: t.rows, choices };
  const seen = await e.h.preview(req(`${URL_}/preview`, "POST", sheet, e.cookie));
  expect(seen.status).toBe(200);
  const m = (await seen.json()) as MarkedTable;
  const opened = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...sheet,
        fileName: "loi.csv",
        sheetName: null,
        expected: { ...m.counts, createCount: m.createCount },
      },
      e.cookie,
    ),
  );
  const { id, error } = (await opened.json()) as { id: string; error?: string };
  expect(opened.status, error).toBe(201);
  const wrote = await e.h.batch(
    req(
      `${URL_}/${id}/batches`,
      "POST",
      { ...sheet, batchNo: 0, rowOffset: 0, last: true },
      e.cookie,
    ),
    id,
  );
  expect(wrote.status, await wrote.clone().text()).toBe(200);
  const ids = t.rows.map((_, i) => listingIdOf(id, i));
  const listings = (
    await e.w.db.owner.query<{ id: string; price: string | null; area: string | null }>(
      "select id::text, list_price::text as price, living_area::text as area from listings where import_run_id = $1",
      [id],
    )
  ).rows;
  const { kept } = (
    await e.w.db.owner.query<{ kept: Kept[] }>("select kept from import_runs where id = $1", [id])
  ).rows[0]!;
  return { id, kept, listings: new Map(listings.map((l) => [ids.indexOf(l.id) + 2, l])) };
}

/** Rows of every table but the import's own record whose text holds an error; and those of the record, as a control. */
async function rowsWithAnError(e: Env) {
  const tables = (
    await e.w.db.owner.query<{ name: string }>(
      `select format('%I.%I', table_schema, table_name) as name from information_schema.tables
        where table_type = 'BASE TABLE' and table_schema not in ('pg_catalog', 'information_schema')`,
    )
  ).rows.map((r) => r.name);
  const found: Record<string, number> = {};
  for (const name of tables) {
    const { rows } = await e.w.db.owner.query<{ n: number }>(
      `select count(*)::int as n from ${name} t where t::text ~ '#(SPILL|CALC)!'`,
    );
    if (rows[0]!.n > 0) found[name] = rows[0]!.n;
  }
  return { tables: tables.length, found };
}

const HEAD = ["Mã căn", "Giá chào", "Diện tích"];

describe("nap-tep-loi-excel-moi (E3)", () => {
  it("(1), (3) an error in the price, the area and the code: two listings lose one value, one row is none", async () => {
    const e = await setUp("gia_tri");
    const r = await applyCsv(e, [
      HEAD,
      ["ZZ-01", "4650000000", "70,5"],
      ["ZZ-02", "#SPILL!", "71,5"],
      ["ZZ-03", "4750000000", "#CALC!"],
      ["#SPILL!", "4850000000", "72,5"],
    ]);
    expect([...r.listings.keys()].sort(), "a row with an error for a code is a listing").toEqual([
      2, 3, 4,
    ]);
    const values = (row: number) => {
      const { price, area } = r.listings.get(row)!;
      return [price, area].map((v) => (v === null ? null : Number(v)));
    };
    expect([2, 3, 4].map(values)).toEqual([
      [4650000000, 70.5],
      [null, 71.5],
      [4750000000, null],
    ]);
    expect(
      r.kept.filter((k) => k.raw.startsWith("#")).map((k) => [k.row, k.header, k.raw, k.why]),
    ).toEqual([
      [1, "Giá chào", "#SPILL!", "formula-error"],
      [2, "Diện tích", "#CALC!", "formula-error"],
      [3, "Mã căn", "#SPILL!", "formula-error"],
    ]);
    const { tables, found } = await rowsWithAnError(e);
    expect(tables).toBeGreaterThan(20);
    expect(found, "an error is written past the import's record").toEqual({
      "public.import_runs": 1,
    });
  });

  it("(2), (3) a composed code with an error in its floor: those rows are none, the others are listings", async () => {
    const e = await setUp("ghep");
    const rows = Array.from({ length: 12 }, (_, i) => [
      `Z${(i % 3) + 1}`,
      String(i + 2),
      `0${(i % 8) + 1}`,
      "4650000000",
    ]);
    // File rows 2 and 11.
    rows[0]![1] = "#SPILL!";
    rows[9]![1] = "#SPILL!";
    const r = await applyCsv(e, [["Toà", "Tầng", "Căn", "Giá chào"], ...rows]);
    expect([...r.listings.keys()].sort((a, b) => a - b)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 12, 13]);
    expect([...r.listings.values()].every((l) => Number(l.price) === 4650000000)).toBe(true);
    expect(r.kept.filter((k) => k.why === "formula-error").map((k) => [k.row, k.raw])).toEqual([
      [0, "#SPILL!"],
      [9, "#SPILL!"],
    ]);
    expect((await rowsWithAnError(e)).found).toEqual({ "public.import_runs": 1 });
  });

  it("(5) an error in the tower beside a unit code of its own: the waiting unit has no tower, the record keeps the error", async () => {
    const e = await setUp("toa");
    const r = await applyCsv(e, [
      ["Mã căn", "Toà", "Giá chào"],
      ["ZZ-01", "Z1", "4650000000"],
      ["ZZ-02", "#SPILL!", "4650000000"],
    ]);
    expect([...r.listings.keys()].sort()).toEqual([2, 3]);
    const units = await e.w.db.owner.query<{ code: string; tower: string | null }>(
      "select raw_code as code, building_text as tower from company_pending_units order by raw_code",
    );
    expect(
      units.rows.map((u) => [u.code, u.tower]),
      "a formula's error is the name of a tower",
    ).toEqual([
      ["ZZ-01", "Z1"],
      ["ZZ-02", null],
    ]);
    expect(r.kept.filter((k) => k.why === "formula-error").map((k) => [k.row, k.raw])).toEqual([
      [1, "#SPILL!"],
    ]);
    expect((await rowsWithAnError(e)).found).toEqual({ "public.import_runs": 1 });
  });

  it("(6) an error in the status of a row that says «đã bán», the sale accepted: withdrawn, and the record keeps the error", async () => {
    const e = await setUp("trang_thai");
    const file = (a: string, b: string) => [
      ["Mã căn", "Pháp lý", "Trạng thái"],
      [a, "Sổ hồng, đã bán", "#SPILL!"],
      [b, "Sổ hồng", "Đang bán"],
    ];
    const yes: Choices = { ...NO_CHOICES, proposals: { sold: true } };
    // The second import also carries an answer for that row, as a person asked about the error would have given it.
    const answered: Choices = { ...yes, cells: { [cellKey(0, 2)]: { value: "Withdrawn" } } };
    for (const [codes, choices] of [
      [["ZZ-01", "ZZ-02"], yes],
      [["ZZ-03", "ZZ-04"], answered],
    ] as const) {
      const r = await applyCsv(e, file(codes[0], codes[1]), choices);
      expect(
        r.kept.filter((k) => k.header === "Trạng thái").map((k) => [k.row, k.raw, k.why]),
        "the record of the import lost the error",
      ).toEqual([[0, "#SPILL!", "formula-error"]]);
      const { rows } = await e.w.db.owner.query<{ status: string; reason: string | null }>(
        `select standard_status as status, withdrawn_reason as reason from listings
          where id::text = any($1) order by array_position($1, id::text)`,
        [[listingIdOf(r.id, 0), listingIdOf(r.id, 1)]],
      );
      expect(rows).toEqual([
        { status: "Withdrawn", reason: "sold_elsewhere" },
        { status: "Active", reason: null },
      ]);
    }
    expect((await rowsWithAnError(e)).found, "an error is written past the record").toEqual({
      "public.import_runs": 2,
    });
  });

  it("(7) an error in the status, «đã bán», another reason in the file: the sale accepted is not taken, the reason stands, and the record keeps the error", async () => {
    const e = await setUp("ly_do");
    const r = await applyCsv(
      e,
      [
        ["Mã căn", "Pháp lý", "Trạng thái", "Lý do ngừng"],
        ["ZZ-01", "Sổ hồng / đã bán", "#SPILL!", "Chủ đổi ý"],
        ["ZZ-02", "Sổ hồng", "Đang bán", ""],
      ],
      { ...NO_CHOICES, proposals: { sold: true }, cells: { [cellKey(0, 2)]: { value: "Hold" } } },
    );
    expect(
      r.kept.filter((k) => k.header === "Trạng thái").map((k) => [k.row, k.raw, k.why]),
      "the record of the import lost the error",
    ).toEqual([[0, "#SPILL!", "formula-error"]]);
    const { rows } = await e.w.db.owner.query<{ status: string; reason: string | null }>(
      `select standard_status as status, withdrawn_reason as reason from listings
        where id::text = any($1) order by array_position($1, id::text)`,
      [[listingIdOf(r.id, 0), listingIdOf(r.id, 1)]],
    );
    expect(rows).toEqual([
      { status: "Incomplete", reason: "owner_changed_mind" },
      { status: "Active", reason: null },
    ]);
    expect((await rowsWithAnError(e)).found, "an error is written past the record").toEqual({
      "public.import_runs": 1,
    });
  });

  it("(8) an error on a row whose unit has an open listing: no listing, and the record says it is an error", async () => {
    const e = await setUp("da_co_tin");
    await applyCsv(e, [HEAD, ["ZZ-01", "4650000000", "70,5"]]);
    const r = await applyCsv(e, [
      HEAD,
      ["ZZ-01", "#SPILL!", "71,5"],
      ["ZZ-02", "4750000000", "72,5"],
    ]);
    expect([...r.listings.keys()]).toEqual([3]);
    expect(
      r.kept.filter((k) => k.row === 0 && k.raw.startsWith("#")).map((k) => [k.header, k.why]),
      "the record of the import calls the error something else",
    ).toEqual([["Giá chào", "formula-error"]]);
    expect((await rowsWithAnError(e)).found).toEqual({ "public.import_runs": 1 });
  });

  it("(4) control, green before this row too: an old import that kept #SPILL! as text gives no value when read again", async () => {
    const e = await setUp("doc_lai");
    const r = await applyCsv(e, [
      HEAD,
      ["ZZ-01", "4650000000", "70,5"],
      ["ZZ-02", "4650000000", "71,5"],
    ]);
    // As an import stood before its values were read: the area kept as written, none on the listings.
    await e.w.db.owner.query(
      "update listings set living_area = null, living_area_source = null where import_run_id = $1",
      [r.id],
    );
    await e.w.db.owner.query(
      "update import_runs set kept = $2::jsonb, file_values_read_at = null where id = $1",
      [
        r.id,
        JSON.stringify([
          { row: 0, header: "Diện tích", raw: "70,5", why: "unit-attribute" },
          { row: 1, header: "Diện tích", raw: "#SPILL!", why: "unit-attribute" },
        ]),
      ],
    );
    const done = await rereadImportValues(e.w.db.owner, asImporter(e.w.pool));
    expect(done).toMatchObject({ imports: 1, listingsSet: 1, cellsRead: 1, cellsUnread: 1 });
    const areas = await e.w.db.owner.query<{ area: string | null }>(
      "select living_area::text as area from listings where id::text = any($1) order by living_area nulls last",
      [[listingIdOf(r.id, 0), listingIdOf(r.id, 1)]],
    );
    expect(areas.rows.map((a) => (a.area === null ? null : Number(a.area)))).toEqual([70.5, null]);
  });
});

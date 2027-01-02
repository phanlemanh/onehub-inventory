// Row NT-B (nap-tep-ghep-cot-theo-chuan), evals E4 and E6 on this lane's Postgres, plus the company isolation case
// (SP-1): the routes of /api/v1/imports through the real handlers, the identity door and withCompany under the API role
// that does not own the tables. Every block ends with its break or its control, pinned.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { sampleCatalog } from "@/modules/catalog";
import { fold } from "@/modules/company-config";
import { readLayer } from "@/modules/company-config/server";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import {
  isHeld,
  keptCellsOf,
  NO_CHOICES,
  readTable,
  type Choices,
  type ColumnMatch,
  type MarkedTable,
} from "@/modules/imports";
import { listingIdOf } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

import { xlsxOf } from "../fixtures/nhap-excel/xlsx-sinh";
import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3495";
const URL_ = `${ORIGIN}/api/v1/imports`;
const GHEP = join(import.meta.dirname, "..", "fixtures", "nhap-excel", "ghep-cot");

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function importWorld(suffix: string) {
  const w = await world(`ghep_cot_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-ghep-cot", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const doors = createImportsHandlers({ door, withCompany });
  const h = keepingAll(doors);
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
  return { w, h, doors, cookie };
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

async function preview(e: Pick<Env, "h" | "cookie">, who: Person, t: Table, choices: Choices) {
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

/** Preview, open and send the one batch, as the screen does; the open's refusal is returned as it came. */
async function apply(e: Env, who: Person, t: Table, choices: Choices, fileName = "ghep-cot.xlsx") {
  const p = await preview(e, who, t, choices);
  const body = { headers: t.headers, rows: t.rows, choices };
  const open = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...body,
        fileName,
        sheetName: "Trang tính1",
        expected: { ...p.m.counts, createCount: p.m.createCount },
      },
      await e.cookie(who),
    ),
  );
  if (open.status !== 201)
    return {
      status: open.status,
      error: ((await open.json()) as { error: string }).error,
      id: null,
      p,
    };
  const { id } = (await open.json()) as { id: string };
  // The last batch carries every cell of the columns that become new fields, as the screen sends them.
  const fresh = p.m.columns.filter((c) => c.target && "newField" in c.target).map((c) => c.index);
  const allNewFieldCells = Object.fromEntries(
    t.rows.flatMap((r, i) => fresh.map((j) => [`${i}:${j}`, r[j] ?? ""])),
  );
  const res = await e.h.batch(
    req(
      `${URL_}/${id}/batches`,
      "POST",
      { ...body, batchNo: 0, rowOffset: 0, last: true, allNewFieldCells },
      await e.cookie(who),
    ),
    id,
  );
  return { status: res.status, error: null, id, p };
}

/**
 * Preview, open and send every 200-row batch in order, exactly as the screen's writer does (import-wizard.tsx): each
 * batch carries only its own slice of the rows; the last carries every cell of the new-field columns.
 */
async function applyInBatches(e: Env, who: Person, t: Table, choices: Choices) {
  const p = await preview(e, who, t, choices);
  const body = { headers: t.headers, choices };
  const open = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...body,
        rows: t.rows,
        fileName: "ba-lo.xlsx",
        sheetName: "Trang tính1",
        expected: { ...p.m.counts, createCount: p.m.createCount },
      },
      await e.cookie(who),
    ),
  );
  expect(open.status).toBe(201);
  const { id } = (await open.json()) as { id: string };
  const fresh = p.m.columns.filter((c) => c.target && "newField" in c.target).map((c) => c.index);
  const statuses: number[] = [];
  for (let b = 0; b * 200 < t.rows.length; b += 1) {
    const last = (b + 1) * 200 >= t.rows.length;
    const allNewFieldCells = last
      ? Object.fromEntries(t.rows.flatMap((r, i) => fresh.map((j) => [`${i}:${j}`, r[j] ?? ""])))
      : undefined;
    const res = await e.h.batch(
      req(
        `${URL_}/${id}/batches`,
        "POST",
        {
          ...body,
          rows: t.rows.slice(b * 200, (b + 1) * 200),
          batchNo: b,
          rowOffset: b * 200,
          last,
          ...(allNewFieldCells ? { allNewFieldCells } : {}),
        },
        await e.cookie(who),
      ),
      id,
    );
    statuses.push(res.status);
  }
  return { id, p, statuses };
}

const fieldsOf = async (e: Env, company: string) =>
  (
    await e.w.db.owner.query<{ code: string; name: string; kind: string; options: string[] }>(
      "select code, name, kind, options from company_fields where company_id = $1 and retired_at is null order by position",
      [company],
    )
  ).rows;

/** The 18 custom fields a company already has: 2 left under the cap of 20 (ADR-0018). */
async function eighteenFields(e: Env) {
  for (let i = 0; i < 18; i += 1)
    await e.w.db.owner.query(
      "insert into company_fields (company_id, code, name, kind, position) values ($1, $2, $3, 'text', $4)",
      [e.w.A, `co_san_${i}`, `Có sẵn ${i + 1}`, i],
    );
}

const unitAt = (columns: readonly ColumnMatch[]) =>
  columns.findIndex((c) => c.target && "standard" in c.target && c.target.standard === "unitCode");

describe("truong rieng ma ghep mau mot phan chu nha (E4)", () => {
  it("(a) 18 fields and 4 unknown columns: no import opens while all 4 are kept; 2 kept make 2 new fields of their kinds, and no cell of the 2 dropped past the cap is on the record", async () => {
    const e = await importWorld("tran");
    await eighteenFields(e);
    const codes = await catalogCodes(e, 8);
    const t: Table = {
      headers: ["Mã căn", "Giá bán", "Mốc bàn giao", "Hạng 1-4", "Lời nhắn A", "Lời nhắn B"],
      rows: codes.map((code, k) => [
        code,
        `${4 + k},5 tỷ`,
        `${10 + k}/11/2026`,
        String((k % 4) + 1),
        `nhắn A số ${k}`,
        `nhắn B số ${k}`,
      ]),
    };
    // Row nap-tep-cot-la-cho-bam-giu (AC-1, AC-2) took back «kept as written» for the columns past the cap: a person
    // drops them, and nothing of them stays.
    const all = await apply(e, "LA", t, NO_CHOICES);
    expect(all.status, "an import opened with more new fields than the company has room for").toBe(
      400,
    );
    expect(await fieldsOf(e, e.w.A)).toHaveLength(18);
    const r = await apply(e, "LA", t, {
      ...NO_CHOICES,
      columns: { 4: { target: { skip: true } }, 5: { target: { skip: true } } },
    });
    expect(r.status).toBe(200);
    const fields = await fieldsOf(e, e.w.A);
    expect(fields).toHaveLength(20);
    const fresh = fields.slice(18);
    expect(fresh.map((f) => [f.name, f.kind])).toEqual([
      ["Mốc bàn giao", "date"],
      ["Hạng 1-4", "single_select"],
    ]);
    expect([...fresh[1]!.options].sort()).toEqual(["1", "2", "3", "4"]);
    for (let k = 0; k < codes.length; k += 1) {
      const custom = (
        await e.w.db.owner.query<{ custom_fields: Record<string, unknown> }>(
          "select custom_fields from listings where id = $1",
          [listingIdOf(r.id!, k)],
        )
      ).rows[0]!.custom_fields;
      expect(custom[fresh[0]!.code], `row ${k}: the date of another row`).toBe(`2026-11-${10 + k}`);
      expect(custom[fresh[1]!.code]).toBe(String((k % 4) + 1));
    }
    const runs = (
      await e.w.db.owner.query<{ run: string }>(
        "select to_jsonb(r)::text as run from import_runs r where company_id = $1",
        [e.w.A],
      )
    ).rows;
    expect(runs, "the refused import left a record").toHaveLength(1);
    expect(runs[0]!.run, "a cell of a dropped column is on the record").not.toMatch(/nhắn [AB] số/);
  });

  it("control: a file with no unknown column creates no field", async () => {
    const e = await importWorld("tran_doi_chung");
    const codes = await catalogCodes(e, 4);
    const r = await apply(
      e,
      "LA",
      { headers: ["Mã căn", "Giá bán"], rows: codes.map((c) => [c, "4,5 tỷ"]) },
      NO_CHOICES,
    );
    expect(r.status).toBe(200);
    expect(await fieldsOf(e, e.w.A)).toEqual([]);
  });

  it("(a2) a file of three batches: the new field is made from the whole file and every row's value lands, not the last batch's", async () => {
    const e = await importWorld("ba_lo");
    // 450 rows: «Hạng» is A on rows 0–299 and B or C after, so the last batch alone (rows 400–449) has only B and C.
    const t: Table = {
      headers: ["Mã căn", "Giá bán", "Hạng"],
      rows: Array.from({ length: 450 }, (_, k) => [
        `TS-${String(k).padStart(3, "0")}`,
        "4,5 tỷ",
        k < 300 ? "A" : k % 2 ? "B" : "C",
      ]),
    };
    const units = Object.fromEntries(t.rows.map((r) => [fold(r[0]!), { pending: true } as const]));
    const r = await applyInBatches(e, "LA", t, { ...NO_CHOICES, units });
    expect(r.statuses).toEqual([200, 200, 200]);
    const [field] = await fieldsOf(e, e.w.A);
    expect(
      [field!.kind, [...field!.options].sort()],
      "field made from the last batch only",
    ).toEqual(["single_select", ["A", "B", "C"]]);
    const values = (
      await e.w.db.owner.query<{ id: string; v: string | null }>(
        "select id::text, custom_fields ->> $2 as v from listings where import_run_id::text = $1",
        [r.id, field!.code],
      )
    ).rows;
    const byId = new Map(values.map((x) => [x.id, x.v]));
    expect(
      t.rows.map((_, k) => byId.get(listingIdOf(r.id, k))),
      "values of earlier batches dropped",
    ).toEqual(t.rows.map((row) => row[2]));
  });

  it("(a3) an import opened before migration 036 has no columns pinned: its batch is refused, nothing written", async () => {
    const e = await importWorld("chua_ghim");
    const codes = await catalogCodes(e, 3);
    const t: Table = { headers: ["Mã căn", "Giá bán"], rows: codes.map((c) => [c, "4,5 tỷ"]) };
    const p = await preview(e, "LA", t, NO_CHOICES);
    const body = { headers: t.headers, rows: t.rows, choices: NO_CHOICES };
    const open = await e.h.open(
      req(
        URL_,
        "POST",
        {
          ...body,
          fileName: "mo-truoc.xlsx",
          sheetName: "Trang tính1",
          expected: { ...p.m.counts, createCount: p.m.createCount },
        },
        await e.cookie("LA"),
      ),
    );
    expect(open.status).toBe(201);
    const { id } = (await open.json()) as { id: string };
    const pinned = (
      await e.w.db.owner.query<{ columns: unknown[] | null }>(
        "select columns from import_runs where id = $1",
        [id],
      )
    ).rows[0]!.columns;
    expect(pinned, "columns not pinned at open").toHaveLength(2);
    // As an import opened before the column existed: no columns pinned.
    await e.w.db.owner.query("update import_runs set columns = null where id = $1", [id]);
    const send = async () => {
      const res = await e.h.batch(
        req(
          `${URL_}/${id}/batches`,
          "POST",
          { ...body, batchNo: 0, rowOffset: 0, last: true },
          await e.cookie("LA"),
        ),
        id,
      );
      return { status: res.status, ...((await res.json()) as { error?: string }) };
    };
    expect(await send(), "unpinned import guessed per batch").toMatchObject({
      status: 409,
      error: "table-changed",
    });
    const listings = async () =>
      (
        await e.w.db.owner.query<{ n: string }>(
          "select count(*) as n from listings where import_run_id = $1",
          [id],
        )
      ).rows[0]!.n;
    expect(await listings()).toBe("0");
    // Control: the same import with its columns pinned again writes its batch.
    await e.w.db.owner.query("update import_runs set columns = $2::jsonb where id = $1", [
      id,
      JSON.stringify(pinned),
    ]);
    expect(await send()).toMatchObject({ status: 200 });
    expect(await listings()).toBe("3");
  });

  it("(b) tower, floor and stack columns: each listing is tied to the pending unit of its composed code", async () => {
    const e = await importWorld("ghep_ma");
    const t: Table = {
      headers: ["Toà", "Tầng", "Căn", "Giá bán"],
      rows: Array.from({ length: 12 }, (_, k) => [
        `A0${(k % 3) + 1}`,
        String((k % 6) + 2).padStart(2, "0"),
        String((k % 4) + 1).padStart(2, "0"),
        "4,5 tỷ",
      ]),
    };
    const composed = t.rows.map((r) => `${r[0]}-${r[1]}-${r[2]}`);
    const p = await preview(e, "LA", t, NO_CHOICES);
    expect(p.m.columns[2]!.why).toBe("composed");
    const units = Object.fromEntries(composed.map((c) => [fold(c), { pending: true } as const]));
    const r = await apply(e, "LA", t, { ...NO_CHOICES, units });
    expect(r.status).toBe(200);
    const tied = (
      await e.w.db.owner.query<{ id: string; raw_code: string }>(
        `select l.listing_id as id, u.raw_code from listing_pending_units l
           join company_pending_units u on u.id = l.pending_unit_id where l.company_id = $1`,
        [e.w.A],
      )
    ).rows;
    const byListing = new Map(tied.map((x) => [x.id, x.raw_code]));
    expect(composed.map((_, k) => byListing.get(listingIdOf(r.id!, k)))).toEqual(composed);
  });

  it("(c) the same file again with two columns renamed and one added: 0 questions on the shared names, a new template kept", async () => {
    const e = await importWorld("mau");
    // Sixteen units: the second file lists eight others, so none of its rows is already listed by the first.
    const codes = await catalogCodes(e, 16);
    const first: Table = {
      headers: ["Mã căn", "Giá bán", "Diện tích", "Phân khu", "Lời nhắn"],
      rows: codes
        .slice(0, 8)
        .map((c, k) => [c, "4,5 tỷ", String(60 + k), ["PK1", "PK2"][k % 2]!, `nhắn ${k}`]),
    };
    expect((await apply(e, "LA", first, NO_CHOICES)).status).toBe(200);
    const second: Table = {
      headers: ["Mã căn", "Giá bán", "DT (m2)", "Khu vực", "Lời nhắn", "Hướng"],
      rows: first.rows.map((r, k) => [codes[8 + k]!, ...r.slice(1), "Đông"]),
    };
    const p = await preview(e, "LA", second, NO_CHOICES);
    expect(p.status).toBe(200);
    const shared = [0, 1, 4];
    expect(shared.map((i) => p.m.columns[i]!.why)).toEqual(["template", "template", "template"]);
    expect(
      p.m.questions.filter((q) => q.kind === "column" && shared.includes(q.column)),
      "template not partial",
    ).toEqual([]);
    expect((await apply(e, "LA", second, NO_CHOICES, "lan-hai.xlsx")).status).toBe(200);
    const signatures = (
      await e.w.db.owner.query<{ signature: string[] }>(
        "select signature from company_import_templates where company_id = $1 and retired_at is null",
        [e.w.A],
      )
    ).rows.map((x) => x.signature.join("|"));
    expect(signatures).toContain(second.headers.map(fold).join("|"));
  });

  it("(d) an Apply that sends the phone column into a field is 422 owner-column, standard or custom; nothing written", async () => {
    const e = await importWorld("chu_nha");
    const codes = await catalogCodes(e, 3);
    const t: Table = {
      headers: ["Mã căn", "Giá bán", "SĐT"],
      rows: codes.map((c, k) => [c, "4,5 tỷ", `0900 000 00${k}`]),
    };
    for (const target of [
      { newField: { name: "Số liên hệ", kind: "text", options: [] } },
      { standard: "Listing.listPrice" },
    ] as const) {
      const r = await apply(e, "LA", t, { ...NO_CHOICES, columns: { 2: { target } } } as Choices);
      expect([r.status, r.error], "owner column reached the import").toEqual([422, "owner-column"]);
    }
    const carried = await e.w.db.owner.query(
      "select 1 from listings where company_id = $1 and custom_fields::text like '%0900 000%'",
      [e.w.A],
    );
    expect(carried.rows).toEqual([]);
    expect(await fieldsOf(e, e.w.A)).toEqual([]);
    // Control: the step's own choice, dropping it, goes through.
    expect((await apply(e, "LA", t, NO_CHOICES)).status).toBe(200);
  });

  it("(e) a header «11.5» borrows «Giá bán» from the other sheet of the same shape; a sheet of another shape lends nothing", async () => {
    const book = (other: string[][]) =>
      new Blob([
        Uint8Array.from(
          xlsxOf([
            {
              name: "Trang tính1",
              rows: [["Mã căn", "Diện tích", "11.5"], ...codesRows],
            },
            { name: "Trang tính2", rows: other },
          ]),
        ),
      ]);
    const e = await importWorld("muon_ten");
    const codes = await catalogCodes(e, 3);
    // «4,2 tỷ»: a bare «4,2» is not a price by the product's rule (readPrice), whatever the header says.
    const codesRows = codes.map((c, k) => [c, String(60 + k), `4,${2 + k} tỷ`]);
    const same = await readTable(
      book([
        ["Mã căn", "Diện tích", "Giá bán"],
        ["X-1", "60", "4,5"],
      ]),
      "hai-trang.xlsx",
    );
    if (!same.ok) throw new Error("not read");
    expect(same.headers).toEqual(["Mã căn", "Diện tích", "Giá bán"]);
    const r = await apply(e, "LA", { headers: same.headers, rows: same.rows }, NO_CHOICES);
    expect(r.status).toBe(200);
    expect(r.p.m.columns[2]!.why, "read by the borrowed name, not guessed from the values").toBe(
      "header-dictionary",
    );
    const price = (
      await e.w.db.owner.query<{ list_price: string }>(
        "select list_price from listings where id = $1",
        [listingIdOf(r.id!, 0)],
      )
    ).rows[0]!.list_price;
    expect(Number(price)).toBe(4.2e9);
    expect((await fieldsOf(e, e.w.A)).map((f) => f.name)).not.toContain("11.5");

    // Control: the other sheet has another number of columns, so «11.5» stays and nothing is borrowed.
    const e2 = await importWorld("muon_ten_doi_chung");
    const codes2 = await catalogCodes(e2, 3);
    codesRows.splice(
      0,
      codesRows.length,
      ...codes2.map((c, k) => [c, String(60 + k), `4,${2 + k}`]),
    );
    const other = await readTable(
      book([
        ["Mã căn", "Giá bán"],
        ["X-1", "4,5"],
      ]),
      "hai-trang.xlsx",
    );
    if (!other.ok) throw new Error("not read");
    expect(other.headers).toEqual(["Mã căn", "Diện tích", "11.5"]);
    // Nothing borrowed: the column keeps «11.5» and is decided by its values (matrix case 2), not by a name.
    const q = await preview(e2, "LA", { headers: other.headers, rows: other.rows }, NO_CHOICES);
    expect(q.m.columns[2]!.why, "a sheet of another shape lent its name").toBe("value-guess");
  });
});

describe("san khac khong thay (SP-1)", () => {
  it("company A's new field and template are not seen by company B, whose own import makes its own field", async () => {
    const e = await importWorld("cach_ly");
    await e.w.db.owner.query(
      "update company_members set roles = '{TeamLead,ListAgent}' where company_id = $1 and user_id = $2",
      [e.w.B, e.w.id.Y],
    );
    const codes = await catalogCodes(e, 4);
    const t: Table = {
      headers: ["Mã căn", "Lời nhắn"],
      rows: codes.map((c, k) => [c, `nhắn ${k}`]),
    };
    expect((await apply(e, "LA", t, NO_CHOICES)).status).toBe(200);
    const layerOf = (who: Person, company: string) =>
      asPerson(e.w, who, company, (c) => readLayer((fn) => fn(c as never)));
    const a = await layerOf("LA", e.w.A);
    expect(a.fields.map((f) => f.name)).toEqual(["Lời nhắn"]);
    expect(a.templates).toHaveLength(1);
    const b = await layerOf("Y", e.w.B);
    expect([b.fields, b.templates], "company B sees company A's layer").toEqual([[], []]);
    // The red side: the owner's connection, without withCompany, does see A's rows — the case looks at real rows.
    const owner = await e.w.db.owner.query<{ n: string }>(
      "select count(*) as n from company_fields where name = 'Lời nhắn'",
    );
    expect(Number(owner.rows[0]!.n)).toBe(1);
    // B imports a column of the same name: B gets its own field; A's stays A's.
    expect((await apply(e, "Y", t, NO_CHOICES)).status).toBe(200);
    expect((await fieldsOf(e, e.w.B)).map((f) => f.name)).toEqual(["Lời nhắn"]);
    expect((await fieldsOf(e, e.w.A)).map((f) => f.name)).toEqual(["Lời nhắn"]);
  });
});

describe("bo tep thu qua cua (E6)", () => {
  interface FileKey {
    columns: Record<string, string>;
    allowedQuestions: number[];
  }
  const KEY = JSON.parse(readFileSync(join(GHEP, "dap-an.json"), "utf8")) as Record<
    string,
    FileKey
  >;
  const FILES = Object.keys(KEY).filter((k) => k.endsWith(".xlsx"));
  /** The one file with more unknown columns than a company with no field has room for: the key says «skip» for them. */
  const PAST_CAP: Record<string, number[]> = { "vuot-tran.xlsx": [22, 23, 24, 25] };

  /** The table, the machine's choices with the key's answers to its allowed questions, every code a pending unit. */
  async function sent(e: Env, file: string) {
    const t = await readTable(new Blob([readFileSync(join(GHEP, file))]), file);
    if (!t.ok) throw new Error(`${file}: not read`);
    const key = KEY[file]!;
    // What waits is read before anyone presses, and answered below (row nap-tep-cot-la-cho-bam-giu).
    const asked = { h: e.doors, cookie: e.cookie };
    const first = await preview(asked, "LA", t, NO_CHOICES);
    const columns: Choices["columns"] = {};
    for (const c of first.m.columns)
      if (
        !isHeld(c) &&
        (c.mark === "ask" || c.mark === "block") &&
        key.allowedQuestions.includes(c.index)
      ) {
        const word = key.columns[String(c.index)]!;
        columns[c.index] = word.startsWith("new:")
          ? {
              target: {
                newField: {
                  name: c.header.trim() || `Cột ${c.index + 1}`,
                  kind: word.slice(4) as "text",
                  options:
                    word === "new:single_select"
                      ? [
                          // One option per folded spelling, the first as written: the guesser's rule (guess.ts).
                          ...new Map(
                            t.rows
                              .map((r) => (r[c.index] ?? "").trim())
                              .filter(Boolean)
                              .reverse()
                              .map((v) => [fold(v), v]),
                          ).values(),
                        ]
                      : [],
                },
              },
            }
          : { target: { standard: word as never } };
      }
    const withAnswers = await preview(asked, "LA", t, { ...NO_CHOICES, columns });
    // «Giữ» on every waiting column the company has room for, «Bỏ cột» on the others: what a person can do with them.
    const { room } = withAnswers.m.customFields!;
    withAnswers.m.columns.filter(isHeld).forEach((c, i) => {
      columns[c.index] = { target: i < room ? c.proposed! : { skip: true } };
    });
    const at = unitAt(withAnswers.m.columns);
    const stack = withAnswers.m.columns.find((c) => (c as { composed?: unknown }).composed) as
      (ColumnMatch & { composed: { tower: number; floor: number } }) | undefined;
    const codeOf = (r: string[]) =>
      stack
        ? `${r[stack.composed.tower]!.trim()}-${r[stack.composed.floor]!.trim()}-${r[stack.index]!.trim()}`
        : (r[at] ?? "");
    const units = Object.fromEntries(
      t.rows
        .map((r) => fold(codeOf(r)))
        .filter((k) => k !== "")
        .map((k) => [k, { pending: true } as const]),
    );
    const p = await preview(e, "LA", t, { ...NO_CHOICES, columns, units });
    expect(p.status).toBe(200);
    const byPerson = p.m.columns.filter(
      (c) => c.why === "chosen" && !!c.target && "skip" in c.target,
    );
    return { t, m: p.m, at, byPerson: byPerson.map((c) => c.index) };
  }

  /**
   * Every cell with text: a value of its listing, or kept as written; owner and sequence columns are dropped, and so are
   * the columns the person dropped (`byPerson`).
   */
  function lostCells(
    t: Table,
    m: MarkedTable,
    at: number,
    kept: Set<string>,
    byPerson: readonly number[] = [],
  ) {
    const dropped = new Set([
      ...m.columns
        .filter((c) => c.why === "owner-column" || c.why === "sequence")
        .map((c) => c.index),
      ...byPerson,
    ]);
    return t.rows.flatMap((row, r) =>
      row.flatMap((text, j) => {
        if (text.trim() === "" || dropped.has(j)) return [];
        const used = m.rows[r]!.fate === "create" && (j === at || m.cells[r]![j]!.value !== null);
        return used || kept.has(`${r}:${j}`) ? [] : [`${r + 1}:${t.headers[j]}=${text}`];
      }),
    );
  }

  it("bo tep thu qua cua: every cell with text of every file is a value or kept, through the preview door", async () => {
    const e = await importWorld("bo_tep");
    for (const file of FILES) {
      const { t, m, at, byPerson } = await sent(e, file);
      expect(byPerson, `${file}: columns the person had to drop`).toEqual(PAST_CAP[file] ?? []);
      expect(byPerson.filter((c) => KEY[file]!.columns[String(c)] !== "skip")).toEqual([]);
      expect(at, `${file}: no unit code column`).toBeGreaterThanOrEqual(0);
      const kept = new Set(keptCellsOf(m, t.rows).map((k) => `${k.row}:${k.col}`));
      expect(
        lostCells(t, m, at, kept, byPerson),
        `cells neither a value nor kept on the server: ${file}`,
      ).toEqual([]);
    }
  });

  it("break: the cells of the columns dropped past the 20 custom fields are named as lost when nobody says they were dropped", async () => {
    const e = await importWorld("bo_tep_vo");
    const { t, m, at } = await sent(e, "vuot-tran.xlsx");
    const kept = new Set(keptCellsOf(m, t.rows).map((k) => `${k.row}:${k.col}`));
    expect(
      lostCells(t, m, at, kept).length,
      "cells neither a value nor kept on the server",
    ).toBeGreaterThan(0);
  });
});

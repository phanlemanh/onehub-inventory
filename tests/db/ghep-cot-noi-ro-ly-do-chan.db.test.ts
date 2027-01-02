// E3, E10, E11 of ghep-cot-noi-ro-ly-do-chan (AC-1, AC-2, AC-8) on this lane's Postgres, through the real handlers of
// /api/v1/imports, the identity door and withCompany under the API role that does not own the tables. A column kept
// under the free name the preview gave lands in its own custom field on every row; a field the company layer refuses
// (the 21st, or a taken name a caller sends) is refused at the open — the import's blocked-cells answer — and nothing
// is written. The harness is the one of tests/db/nhap-tep-ghep-cot.db.test.ts.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { sampleCatalog } from "@/modules/catalog";
import { FIELD_LIMIT, label } from "@/modules/company-config";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { NO_CHOICES, type Choices, type ColumnMatch, type MarkedTable } from "@/modules/imports";
import { listingIdOf } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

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
  const w = await world(`ghep_cot_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-ghep-cot", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = keepingAll(createImportsHandlers({ door, withCompany }));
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

const fieldsOf = async (e: Env, company: string) =>
  (
    await e.w.db.owner.query<{ code: string; name: string; kind: string; options: string[] }>(
      "select code, name, kind, options from company_fields where company_id = $1 and retired_at is null order by position",
      [company],
    )
  ).rows;

const PRICE = label("ListPrice");
type Kept = ColumnMatch & { freeName?: string };
const newField = (name: string) => ({ newField: { name, kind: "text" as const, options: [] } });
const choose = (
  choices: Choices,
  at: number,
  target: Choices["columns"][number]["target"],
): Choices => ({
  ...choices,
  columns: { ...choices.columns, [at]: { target } },
});
/** The name the screen sends for a column it keeps: the preview's free name, or the header. */
const nameOf = (c: Kept) => c.freeName ?? c.header;

async function addFields(e: Env, n: number, names: string[] = []) {
  const all = [...names, ...Array.from({ length: n - names.length }, (_, i) => `Có sẵn ${i + 1}`)];
  for (const [i, name] of all.entries())
    await e.w.db.owner.query(
      "insert into company_fields (company_id, code, name, kind, position) values ($1, $2, $3, 'text', $4)",
      [e.w.A, `co_san_${i}`, name, i],
    );
}
const countOf = async (e: Env, sql: string) =>
  Number((await e.w.db.owner.query<{ n: string }>(sql, [e.w.A])).rows[0]!.n);
const listings = (e: Env) => countOf(e, "select count(*) as n from listings where company_id = $1");
const fieldCount = (e: Env) =>
  countOf(
    e,
    "select count(*) as n from company_fields where company_id = $1 and retired_at is null",
  );
const customOf = async (e: Env, id: string, k: number) =>
  (
    await e.w.db.owner.query<{ custom_fields: Record<string, unknown>; list_price: string | null }>(
      "select custom_fields, list_price from listings where id = $1",
      [listingIdOf(id, k)],
    )
  ).rows[0]!;

function priceFile(codes: string[]) {
  return {
    headers: ["Mã căn", PRICE, "Giá gốc"],
    rows: codes.map((c, k) => [c, `${5 + k} tỷ chào`, `${4 + k},5 tỷ`]),
  };
}

describe("ghep cot noi ro ly do chan (E3)", () => {
  it("(a) the price moved to «Giá gốc»: «Giá chào» kept under its free name lands on every row", async () => {
    const e = await importWorld("gc2_gia");
    const codes = await catalogCodes(e, 4);
    const t = priceFile(codes);
    let choices = choose(NO_CHOICES, 2, { standard: "Listing.listPrice" });
    const first = await preview(e, "LA", t, choices);
    choices = choose(choices, 1, newField(nameOf(first.m.columns[1] as Kept)));
    const r = await apply(e, "LA", t, choices);
    expect([r.status, r.error], "the kept column was refused at apply").toEqual([200, null]);
    const field = (await fieldsOf(e, e.w.A)).find((f) => f.name === `${PRICE} (tệp)`);
    expect(field, "no field under the free name").toBeDefined();
    for (const [k, row] of t.rows.entries()) {
      const got = await customOf(e, r.id!, k);
      expect(Number(got.list_price), `row ${k}: price not from «Giá gốc»`).toBe((4.5 + k) * 1e9);
      expect(got.custom_fields[field!.code], `row ${k}: «Giá chào» not in its field`).toBe(row[1]);
    }
  });

  it("(b) three columns «Lưu ý»: three new fields of distinct names, each cell in its column's field", async () => {
    const e = await importWorld("gc2_luu_y");
    const codes = await catalogCodes(e, 4);
    const t = {
      headers: ["Mã căn", "Giá bán", "Lưu ý", "Lưu ý", "Lưu ý"],
      rows: codes.map((c, k) => [c, "4,5 tỷ", `ghi ${k}`, `dặn ${k}`, `xem lúc ${k} giờ`]),
    };
    let choices = NO_CHOICES;
    for (let i = 0; i < 3; i += 1) {
      const m = (await preview(e, "LA", t, choices)).m;
      const open = m.columns.find((c) => c.mark === "ask" || c.mark === "block") as
        Kept | undefined;
      if (!open) break;
      choices = choose(choices, open.index, newField(nameOf(open)));
    }
    const r = await apply(e, "LA", t, choices);
    expect([r.status, r.error], "the kept column was refused at apply").toEqual([200, null]);
    const sent = r.p.m.columns.filter((c) => c.header === "Lưu ý");
    const names = sent.map((c) =>
      c.target && "newField" in c.target ? c.target.newField.name : "",
    );
    expect(new Set(names).size, "two columns got one name").toBe(3);
    const fields = await fieldsOf(e, e.w.A);
    for (const [j, c] of sent.entries()) {
      const f = fields.find((x) => x.name === names[j]);
      expect(f, `no field «${names[j]}»`).toBeDefined();
      for (const [k, row] of t.rows.entries())
        expect(
          String((await customOf(e, r.id!, k)).custom_fields[f!.code]),
          `row ${k}, column ${c.index}`,
        ).toBe(row[c.index]);
    }
  });

  it("(c) a company at 20 fields: an Apply that still sends a 21st is refused, nothing written; 19 fields: written", async () => {
    const e = await importWorld("gc2_tran");
    await addFields(e, FIELD_LIMIT);
    const codes = await catalogCodes(e, 3);
    const t = {
      headers: ["Mã căn", "Giá bán", "Hướng nhìn"],
      rows: codes.map((c) => [c, "4,5 tỷ", "hồ"]),
    };
    const choices = choose(NO_CHOICES, 2, newField("Hướng nhìn"));
    const before = [await listings(e), await fieldCount(e)];
    const r = await apply(e, "LA", t, choices);
    expect([r.status, r.error], "the server let a refused field in").toEqual([
      400,
      "blocked-cells",
    ]);
    const c = r.p.m.columns[2] as Kept & { problems?: string[] };
    expect([c.why, c.problems], "refusal without its reason").toEqual([
      "field-refused",
      ["field-limit"],
    ]);
    expect([await listings(e), await fieldCount(e)], "something was written").toEqual(before);
    // Control: the same body when the company has room is written, so the refusal is not a malformed body.
    await e.w.db.owner.query(
      "delete from company_fields where company_id = $1 and code = 'co_san_0'",
      [e.w.A],
    );
    const ok = await apply(e, "LA", t, choices);
    expect([ok.status, ok.error]).toEqual([200, null]);
  });

  it("(d) an Apply that sends a taken name is refused, nothing written; a free name: written", async () => {
    const e = await importWorld("gc2_trung");
    const codes = await catalogCodes(e, 3);
    const t = priceFile(codes);
    const moved = choose(NO_CHOICES, 2, { standard: "Listing.listPrice" });
    const r = await apply(e, "LA", t, choose(moved, 1, newField(PRICE)));
    expect([r.status, r.error], "the server let a refused field in").toEqual([
      400,
      "blocked-cells",
    ]);
    const c = r.p.m.columns[1] as Kept & { problems?: string[] };
    expect([c.why, c.problems], "refusal without its reason").toEqual([
      "field-refused",
      ["name-taken"],
    ]);
    expect([await listings(e), await fieldCount(e)], "something was written").toEqual([0, 0]);
    const ok = await apply(e, "LA", t, choose(moved, 1, newField(`${PRICE} (tệp)`)));
    expect([ok.status, ok.error]).toEqual([200, null]);
  });

  it("control: the same file with no column moved is written and no field name carries «(tệp)»", async () => {
    const e = await importWorld("gc2_doi_chung");
    const t = priceFile(await catalogCodes(e, 3));
    const r = await apply(e, "LA", t, NO_CHOICES);
    expect(r.status).toBe(200);
    expect((await fieldsOf(e, e.w.A)).filter((f) => f.name.includes("(tệp)"))).toEqual([]);
  });
});

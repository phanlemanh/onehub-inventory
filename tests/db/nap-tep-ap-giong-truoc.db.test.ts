// Áp reads the pending units of a batch's codes in one query (lookupManyInCompany) where it read them one code at a time
// (lookupInCompany). The import's outcome must not change: same marks on every row, same listings written with the same
// units and values, same pending units made, in the same order. The outcome of a 225-row file — two batches, a code
// written twice in a batch and across batches, in another case and with spaces, the company's own code, a pending unit
// matched to the catalog and one not, codes nobody has, an empty code, a price that does not read — was recorded on the
// code before the change (tests/fixtures/nhap-excel/ap-giong-truoc.json, written with AP_GHI_MAU=1 on main 9f331403);
// this test replays the file on the code of the tree and compares. A second case gives two companies the same codes:
// the batch lookup, run through withCompany under the API role, answers each company with its own units only.
// Through the real handlers of /api/v1/imports, the identity door and withCompany, on this lane's Postgres.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { sampleCatalog } from "@/modules/catalog";
import * as config from "@/modules/company-config/server";
import { lookupInCompany } from "@/modules/company-config/server";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { NO_CHOICES, type MarkedTable } from "@/modules/imports";
import { BATCH_ROWS, listingIdOf } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

import { asBeforeTheWait } from "../cot-cho";
import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const MAU = join(process.cwd(), "tests/fixtures/nhap-excel/ap-giong-truoc.json");

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3497";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

async function setUp(suffix: string) {
  const w = await world(suffix);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-ap-giong", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = keepingAll(createImportsHandlers({ door, withCompany }));
  const cookieOf = async (who: Person, company: string) => {
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const me = (await res.json()) as { company: { id: string } | null };
    if (me.company?.id !== company)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
      );
    return cookie;
  };
  const catalog = (
    await w.db.owner.query<{ value: string; unit_key: string }>(
      `select value, object_key as unit_key from catalog_aliases
        where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by value limit 260`,
    )
  ).rows;
  return { w, h, cookieOf, catalog };
}

/** Every uuid by order of first appearance, and today's date, so two runs of the same outcome read the same. A catalog unit
 * key reads as the catalog's original code of that unit: the reference stays exact and carries no key-shaped strings. */
function normal(value: unknown, codeOfUnit: ReadonlyMap<string, string>): unknown {
  const seen = new Map<string, string>();
  const today = new Date().toISOString().slice(0, 10);
  const text = JSON.stringify(value)
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, (u) => {
      if (!seen.has(u)) seen.set(u, `<id-${seen.size + 1}>`);
      return seen.get(u)!;
    })
    .replace(/unt_[0-9A-Z]{26}/g, (k) => `<can ${codeOfUnit.get(k) ?? "?"}>`)
    .replaceAll(today, "<hom-nay>")
    .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:?\d{2})?/g, "<luc>");
  return JSON.parse(text);
}

type Handlers = ReturnType<typeof createImportsHandlers>;

/** Preview a whole file, then open and apply the rows the preview does not block, a batch at a time, as the screen does.
 * A blocked cell refuses the whole import, so the file applied is the same file without the rows the preview blocks. */
async function applyFile(
  h: Handlers,
  cookie: string,
  headers: string[],
  rows: string[][],
  fileName: string,
) {
  const choices = NO_CHOICES;
  const preview = async (t: string[][]) =>
    (await (
      await h.preview(req(`${URL_}/preview`, "POST", { headers, rows: t, choices }, cookie))
    ).json()) as MarkedTable;
  const marked = await preview(rows);
  const blocked = (i: number) =>
    marked.rows[i]!.fate === "blocked" || marked.cells[i]!.some((c) => c.mark === "block");
  const applied = rows.filter((_, i) => !blocked(i));
  const m = await preview(applied);
  const open = await h.open(
    req(
      URL_,
      "POST",
      {
        headers,
        rows: applied,
        choices,
        fileName,
        sheetName: "Trang tính1",
        expected: { ...m.counts, createCount: m.createCount },
      },
      cookie,
    ),
  );
  const opened = (await open.json()) as { id?: string; error?: string };
  expect(open.status, JSON.stringify(opened)).toBe(201);
  const id = opened.id!;
  const fresh = m.columns.filter((c) => c.target && "newField" in c.target).map((c) => c.index);
  const allNewFieldCells = Object.fromEntries(
    applied.flatMap((r, i) => fresh.map((j) => [`${i}:${j}`, r[j] ?? ""])),
  );
  const batches: { status: number; body: unknown }[] = [];
  for (let b = 0; b * BATCH_ROWS < applied.length; b += 1) {
    const last = (b + 1) * BATCH_ROWS >= applied.length;
    const res = await h.batch(
      req(
        `${URL_}/${id}/batches`,
        "POST",
        {
          headers,
          rows: applied.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
          choices,
          batchNo: b,
          rowOffset: b * BATCH_ROWS,
          last,
          ...(last ? { allNewFieldCells } : {}),
        },
        cookie,
      ),
      id,
    );
    batches.push({ status: res.status, body: await res.json() });
  }
  return { marked, m, opened, batches, id, applied, fresh };
}

/** Each listing of an import, in row order: its status, price, custom fields, and the unit or pending unit it is on. */
async function listingsOf(w: World, id: string, n: number) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const l = (
      await w.db.owner.query(
        `select l.company_id::text, l.standard_status, l.list_price::text, l.custom_fields,
                (select u.unit_key from listing_units lu join catalog_units u on u.upi = lu.upi
                  where lu.listing_id = l.id) as unit_key,
                (select p.raw_code from listing_pending_units lp join company_pending_units p on p.id = lp.pending_unit_id
                  where lp.listing_id = l.id) as pending_code,
                (select p.id::text from listing_pending_units lp join company_pending_units p on p.id = lp.pending_unit_id
                  where lp.listing_id = l.id) as pending_id,
                (select p.company_id::text from listing_pending_units lp join company_pending_units p on p.id = lp.pending_unit_id
                  where lp.listing_id = l.id) as pending_company
           from listings l where l.id = $1`,
        [listingIdOf(id, i)],
      )
    ).rows[0] as Record<string, unknown> | undefined;
    out.push(l ? { row: i, ...l } : { row: i, none: true });
  }
  return out;
}

describe("Áp gives the same outcome when it looks codes up a batch at a time", () => {
  it("a 225-row file in two batches: same marks, same listings, same pending units as the code before", async () => {
    const { w, h, cookieOf, catalog } = await setUp("ap_giong_truoc");
    const o = w.db.owner;
    // The company's own code, a pending unit matched to the catalog, one not matched.
    await o.query(
      "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'RIENG-01')",
      [w.A, catalog[250]!.unit_key],
    );
    await o.query("insert into company_pending_units (company_id, raw_code) values ($1, 'CHO-A')", [
      w.A,
    ]);
    await o.query(
      `insert into company_pending_units (company_id, raw_code, unit_key, matched_at)
       values ($1, 'CHO-B', $2, now())`,
      [w.A, catalog[251]!.unit_key],
    );
    const cookie = await cookieOf("X", w.A);
    const code = (i: number) => catalog[i]!.value;
    // A first, small file makes the custom field «Hạng riêng»: in the big file it is a field the company already has,
    // so its values are written with each listing, before the two new fields' values are merged in at the end.
    const first = await applyFile(
      h,
      cookie,
      ["Mã căn", "Giá bán", "Hạng riêng"],
      [240, 241, 242].map((i, k) => [code(i), "5 tỷ", "ABC"[k]!]),
      "hang-rieng.xlsx",
    );
    expect(first.fresh, "the first file makes «Hạng riêng»").toEqual([2]);

    // Every spelling of a code against every place a code lives, within a batch and across the two batches.
    const special: Record<number, [string, string]> = {
      0: [code(0), "4,5 tỷ"],
      1: [code(0), "4,6 tỷ"], // the same catalog code twice in one batch
      2: [" riENG-01 ", "3 tỷ"], // the company's own code, another case, spaces
      3: ["CHO-A", "2 tỷ"],
      4: ["cho-a", "2,1 tỷ"], // the same pending unit in another case
      5: ["CHO-B", "2,2 tỷ"], // a pending unit matched to the catalog
      6: ["KHONG-CO-1", "1 tỷ"], // a code nobody has
      7: ["KHONG-CO-1", "1,1 tỷ"], // the same, again
      8: ["", "1 tỷ"], // no code
      9: [code(1), "không rõ"], // a price that does not read
      10: [code(0).toLowerCase(), "4,7 tỷ"], // the catalog code of row 0 in another case, same batch
      11: ["RIENG-01", "3,1 tỷ"], // the company's own code of row 2, written plainly, same batch
      12: ["Cho-B", "2,3 tỷ"], // the matched pending unit of row 5 in another case, same batch
      13: ["A/12-05", "1 tỷ"], // a code with a slash that nobody has
      14: [" khong-co-1", "1,3 tỷ"], // the code nobody has, another case and a space
      215: ["Cho-A", "2,3 tỷ"], // a pending unit again in the second batch
      216: ["KHONG-CO-1", "1,2 tỷ"], // the code nobody had, again in the second batch
      217: [code(0), "4,8 tỷ"], // the catalog code again in the second batch
      218: ["rieng-01", "3,2 tỷ"], // the company's own code again, in the second batch
      219: ["CHO-B", "2,4 tỷ"], // the matched pending unit again, in the second batch
    };
    const headers = ["Mã căn", "Giá bán", "Ghi chú riêng", "Ghi chú thêm", "Hạng riêng"];
    const rows = Array.from({ length: 225 }, (_, i) => {
      const [c, p] = special[i] ?? [code(i), `${4 + (i % 7)} tỷ`];
      return [c, p, `ghi chú ${i}`, `thêm ${i}`, "ABC"[i % 3]!];
    });

    // The batch lookup answers every code of the file as the per-code lookup does. (Absent on the code before, where
    // the outcome below was recorded.)
    const asX = <T>(fn: (c: never) => Promise<T>) =>
      withCompany(w.pool, { userId: w.id.X, companyId: w.A }, fn as never) as Promise<T>;
    const lookupMany = (config as Partial<typeof config>).lookupManyInCompany;
    const allCodes = [...new Set(rows.map((r) => r[0]!.trim()).filter(Boolean))];
    if (lookupMany) {
      const many = await lookupMany(asX, allCodes);
      for (const c of allCodes)
        expect(many.get(c) ?? null, `lookup of «${c}»`).toEqual(await lookupInCompany(asX, c));
    }

    const r = await applyFile(h, cookie, headers, rows, "ap-giong-truoc.xlsx");
    expect(r.applied.length, "rows left to apply").toBeGreaterThan(BATCH_ROWS);
    expect(r.fresh, "two new fields, «Hạng riêng» already the company's").toEqual([2, 3]);
    const listings = await listingsOf(w, r.id, r.applied.length);
    const pending = (
      await o.query(
        `select raw_code, unit_key, retired_at is not null as retired from company_pending_units
          where company_id = $1 order by raw_code, created_at`,
        [w.A],
      )
    ).rows;
    const run = (
      await o.query(
        "select status, batches_done, created_count, learned, kept from import_runs where id = $1",
        [r.id],
      )
    ).rows;
    const { marked, m, opened, batches } = r;
    const codeOfUnit = new Map(
      (
        await o.query<{ value: string; unit_key: string }>(
          "select value, object_key as unit_key from catalog_aliases where kind = 'ma_goc' order by value",
        )
      ).rows.map((x) => [x.unit_key, x.value]),
    );
    const outcome = normal(
      {
        marked: asBeforeTheWait(marked),
        preview: asBeforeTheWait(m),
        open: opened,
        batches,
        listings,
        pending,
        run,
      },
      codeOfUnit,
    );

    // AP_GHI_MAU=<file> records the outcome there instead of comparing: how the reference was made on the code before.
    const out = process.env["AP_GHI_MAU"];
    if (out) {
      writeFileSync(out, `${JSON.stringify(outcome, null, 1)}\n`);
      return;
    }
    expect(outcome).toEqual(JSON.parse(readFileSync(MAU, "utf8")));
  }, 300_000);

  it("two companies with the same codes: the batch lookup answers each company with its own units only", async () => {
    const { w, h, cookieOf, catalog } = await setUp("ap_hai_san");
    const o = w.db.owner;
    const pendingOf = async (company: string, raw: string) =>
      (
        await o.query<{ id: string }>(
          "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text",
          [company, raw],
        )
      ).rows[0]!.id;
    const pendA = await pendingOf(w.A, "ZZ-CHUNG");
    const pendB = await pendingOf(w.B, "ZZ-CHUNG");
    const onlyB = await pendingOf(w.B, "CHI-B");
    // A pending unit A no longer uses: neither lookup finds it.
    await o.query(
      "insert into company_pending_units (company_id, raw_code, retired_at) values ($1, $2, now())",
      [w.A, "DA-NGUNG"],
    );
    const [uA, uB] = [catalog[0]!.unit_key, catalog[1]!.unit_key];
    await o.query(
      `insert into company_catalog_aliases (company_id, unit_key, kind, value)
       values ($1, $2, 'ma', 'MA-CHUNG'), ($3, $4, 'ma', 'MA-CHUNG')`,
      [w.A, uA, w.B, uB],
    );
    const as =
      (who: Person, company: string) =>
      <T>(fn: (c: never) => Promise<T>) =>
        withCompany(w.pool, { userId: w.id[who], companyId: company }, fn as never) as Promise<T>;
    const codes = ["ZZ-CHUNG", "zz-chung ", "MA-CHUNG", "CHI-B", "DA-NGUNG"];

    const inA = await config.lookupManyInCompany(as("X", w.A), codes);
    expect(inA.get("ZZ-CHUNG")).toEqual({ source: "pending", pendingId: pendA, unitKey: null });
    expect(inA.get("zz-chung ")).toEqual({ source: "pending", pendingId: pendA, unitKey: null });
    expect(inA.get("MA-CHUNG")).toEqual({ source: "company", unitKeys: [uA] });
    expect(inA.get("CHI-B"), "B's pending unit is not seen from A").toBeNull();
    expect(inA.get("DA-NGUNG"), "a retired pending unit").toBeNull();
    expect(
      await lookupInCompany(as("X", w.A), "DA-NGUNG"),
      "a retired pending unit, per code",
    ).toBeNull();

    const inB = await config.lookupManyInCompany(as("Y", w.B), codes);
    expect(inB.get("ZZ-CHUNG")).toEqual({ source: "pending", pendingId: pendB, unitKey: null });
    expect(inB.get("MA-CHUNG")).toEqual({ source: "company", unitKeys: [uB] });
    expect(inB.get("CHI-B")).toEqual({ source: "pending", pendingId: onlyB, unitKey: null });

    // The per-code lookup, the code before, answers the same in both companies.
    for (const [who, company, many] of [
      ["X", w.A, inA],
      ["Y", w.B, inB],
    ] as const)
      for (const c of codes)
        expect(many.get(c) ?? null, `${who} «${c}»`).toEqual(
          await lookupInCompany(as(who, company), c),
        );

    // The real Áp of company A, through /api/v1/imports: its listings stand on A's units only, and B's code «CHI-B»
    // becomes a new pending unit of A, not B's.
    const cookie = await cookieOf("X", w.A);
    const r = await applyFile(
      h,
      cookie,
      ["Mã căn", "Giá bán"],
      [
        ["ZZ-CHUNG", "1 tỷ"],
        ["MA-CHUNG", "2 tỷ"],
        ["CHI-B", "3 tỷ"],
      ],
      "hai-san.xlsx",
    );
    expect(r.batches.map((b) => b.status)).toEqual([200]);
    const [l0, l1, l2] = await listingsOf(w, r.id, 3);
    expect(l0, "ZZ-CHUNG").toMatchObject({
      company_id: w.A,
      pending_id: pendA,
      pending_company: w.A,
    });
    expect(l1, "MA-CHUNG").toMatchObject({ company_id: w.A, unit_key: uA, pending_id: null });
    expect(l2, "CHI-B").toMatchObject({
      company_id: w.A,
      pending_code: "CHI-B",
      pending_company: w.A,
    });
    expect(
      (l2 as unknown as { pending_id: string }).pending_id,
      "B's pending unit used by A",
    ).not.toBe(onlyB);
    const bPending = await o.query<{ n: string }>(
      `select count(*) as n from listing_pending_units lp join company_pending_units p on p.id = lp.pending_unit_id
        where p.company_id = $1`,
      [w.B],
    );
    expect(Number(bPending.rows[0]!.n), "listings on B's pending units").toBe(0);
  }, 120_000);
});

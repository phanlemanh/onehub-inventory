// Áp of an import reads the company's pending units by code once a 200-row batch, and writes the values of the custom
// fields it creates once at the last batch. One read a code made the read grow with the pending units already there, so
// a file's Áp grew with the square of its rows: dang-that.xlsx (1,515 rows) took Áp past the three minutes
// tests/e2e-db/nhap-excel.spec.ts:1293 waits for on a CI runner. Through the real handlers of /api/v1/imports, the
// identity door and withCompany under the API role, on this lane's Postgres.
import pg from "pg";
import { writeFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { sampleCatalog } from "@/modules/catalog";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { NO_CHOICES, type MarkedTable } from "@/modules/imports";
import { BATCH_ROWS } from "@/modules/imports/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3496";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

/**
 * The queries of a few kinds that any pg client sends while fn runs, by kind, and all of them; the time of the whole
 * call, and the time spent waiting on the queries of each kind.
 */
const KINDS = {
  // A pending unit read by a typed code (lookupInCompany and lookupManyInCompany).
  pendingByCode: (t: string) => /company_pending_units/.test(t) && /btrim/.test(t),
  // A custom field value written onto the import's listings at the last batch.
  customFields: (t: string) => /^\s*update listings\b/.test(t) && /custom_fields/.test(t),
};
type Kind = keyof typeof KINDS;
async function counted<T>(
  fn: () => Promise<T>,
): Promise<
  { value: T; all: number; ms: number; msOf: Record<Kind, number> } & Record<Kind, number>
> {
  const proto = pg.Client.prototype as unknown as { query: (...a: unknown[]) => unknown };
  const real = proto.query;
  const n = { all: 0, pendingByCode: 0, customFields: 0 };
  const msOf = { pendingByCode: 0, customFields: 0 };
  proto.query = function (this: unknown, ...a: unknown[]) {
    const text =
      typeof a[0] === "string" ? a[0] : String((a[0] as { text?: unknown } | null)?.text ?? "");
    n.all += 1;
    const kinds = (Object.keys(KINDS) as Kind[]).filter((k) => KINDS[k](text));
    for (const k of kinds) n[k] += 1;
    const t0 = performance.now();
    const out = real.apply(this, a);
    if (kinds.length && out instanceof Promise)
      void out.then(
        () => kinds.forEach((k) => (msOf[k] += performance.now() - t0)),
        () => {},
      );
    return out;
  };
  const t0 = performance.now();
  try {
    const value = await fn();
    return { value, ...n, ms: performance.now() - t0, msOf };
  } finally {
    proto.query = real;
  }
}

describe("Áp writes a batch per batch, not per row", () => {
  it("a 1,000-row file: pending units are looked up and custom field values written once a batch, not once a row", async () => {
    const w = await world("ap_theo_lo");
    worlds.push(w);
    for (const s of catalogLoadStatements(sampleCatalog()))
      await w.db.owner.query(s.text, s.values);
    const sent = captureSender();
    const deps: LoginDeps = { pool: w.pool, secret: "test-secret-ap-theo-lo", sender: sent.sender };
    const auth = createAuthHandlers(() => deps);
    const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
    const h = keepingAll(createImportsHandlers({ door, withCompany }));
    const email = w.email.X;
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
    if (me.company?.id !== w.A)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, cookie),
      );

    const codes = (
      await w.db.owner.query<{ value: string }>(
        `select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_'
          order by value limit 500`,
      )
    ).rows.map((r) => r.value);
    const ROWS = 1000;
    const headers = ["Mã căn", "Giá bán", "Ghi chú riêng", "Ghi chú thêm"];
    const rows = Array.from({ length: ROWS }, (_, i) => [
      i < codes.length ? codes[i]! : `CHO-${String(i).padStart(4, "0")}`,
      String(4_000_000_000 + i * 1_000_000),
      `ghi chú ${i}`,
      `thêm ${i}`,
    ]);
    const choices = NO_CHOICES;
    const pv = await h.preview(req(`${URL_}/preview`, "POST", { headers, rows, choices }, cookie));
    const m = (await pv.json()) as MarkedTable;
    expect(m.createCount, "every row becomes a listing").toBe(ROWS);
    const open = await h.open(
      req(
        URL_,
        "POST",
        {
          headers,
          rows,
          choices,
          fileName: "ap-theo-lo.xlsx",
          sheetName: "Trang tính1",
          expected: { ...m.counts, createCount: m.createCount },
        },
        cookie,
      ),
    );
    expect(open.status).toBe(201);
    const { id } = (await open.json()) as { id: string };
    const fresh = m.columns.filter((c) => c.target && "newField" in c.target).map((c) => c.index);
    const allNewFieldCells = Object.fromEntries(
      rows.flatMap((r, i) => fresh.map((j) => [`${i}:${j}`, r[j] ?? ""])),
    );
    const batches = Math.ceil(ROWS / BATCH_ROWS);
    const per: { pendingByCode: number; customFields: number; ms: number; pendingMs: number }[] =
      [];
    for (let b = 0; b < batches; b += 1) {
      const last = b === batches - 1;
      const slice = rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS);
      const r = await counted(() =>
        h.batch(
          req(
            `${URL_}/${id}/batches`,
            "POST",
            {
              headers,
              rows: slice,
              choices,
              batchNo: b,
              rowOffset: b * BATCH_ROWS,
              last,
              ...(last ? { allNewFieldCells } : {}),
            },
            cookie,
          ),
          id,
        ),
      );
      expect(r.value.status, `batch ${b}`).toBe(200);
      per.push({
        pendingByCode: r.pendingByCode,
        customFields: r.customFields,
        ms: r.ms,
        pendingMs: r.msOf.pendingByCode,
      });
    }
    const written = await w.db.owner.query<{ n: string }>(
      "select count(*) as n from listings where import_run_id = $1",
      [id],
    );
    expect(Number(written.rows[0]!.n)).toBe(ROWS);
    // AP_SO_DO=<file> keeps the per-batch numbers there, for the record's evidence.
    const soDo = process.env["AP_SO_DO"];
    if (soDo) writeFileSync(soDo, `${JSON.stringify(per)}\n`);
    // Half the codes are not in the catalog: each batch looks its pending units up in one read, not one per code.
    for (const [b, p] of per.entries())
      expect(p.pendingByCode, `batch ${b}: pending units read by code`).toBeLessThanOrEqual(1);
    // And that one read does not run once per code inside the database either (a subquery for each code): its time stays
    // under half of the whole of batch 1, a batch of catalog codes only that reads no pending unit, run after batch 0 has
    // warmed the connection; batches 2–4 read up to 500 pending units of the company.
    for (const [b, p] of per.entries())
      expect(
        p.pendingMs,
        `batch ${b}: ms reading pending units by code, against ${Math.round(per[1]!.ms)} ms for batch 1`,
      ).toBeLessThan(per[1]!.ms / 2);
    // The two new fields' 2,000 values reach the listings in one write at the last batch, not one per cell.
    expect(per.at(-1)!.customFields, "custom field writes of the last batch").toBe(1);
    const note = await w.db.owner.query<{ n: string }>(
      `select count(*) as n from listings
        where import_run_id = $1 and (select count(*) from jsonb_object_keys(custom_fields)) = 2`,
      [id],
    );
    expect(Number(note.rows[0]!.n), "listings carrying both new fields").toBe(ROWS);
  }, 600_000);
});

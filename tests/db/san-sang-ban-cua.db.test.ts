// Row 15 (anh-va-san-sang-ban), eval E11 (AC-9) in the database: the one readiness rule at every write door into Đang bán,
// read from and written to this lane's Postgres.
//   - The matrix is written before the code and drawn from the moves table of edit-rules: every status that may move
//     into Active × the three doors (PATCH /api/v1/listings/[id] with the API's body; the same route with the body the
//     grid's status editor builds; a file import) × lacking the legal status or ready. A file import only creates
//     listings, so its source is always a new row (Chưa đủ để rao): the import door has one source, and the count is
//     2 × (2 × sources + 1) (decision d-20261130T025116Z-70: the eval's 2 × 3 × sources assumed an import onto an
//     existing listing, which the import does not do).
//   - Lacking → 422 not-ready, missing ['legalStatus'], the listing as it was; the import keeps the row Chưa đủ để rao
//     and asks a person on its status cell (status-not-ready). Ready → Active.
//   - An Active listing that loses its legal status or occupant type is refused 422 and keeps its values.
//   - Every route file under src/app/api/v1 that writes (PATCH, POST, PUT) and uses the listings or imports module is in
//     a list written here: a new one turns this red until it is sorted as a door into Active or not.
//   - Break: an import door that skipped readyToList would create the row Active — «import door skipped readyToList».
//   DB_LANE=n DB_PORT=5563 npx vitest run -c vitest.db.config.ts tests/db/san-sang-ban-cua.db.test.ts
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { label } from "@/modules/company-config";
import { NO_CHOICES, type Choices } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { canMove, READY_PARTS, type ReadyPart } from "@/modules/listings";
import { STANDARD_STATUSES } from "@/modules/listings/sample";
import { createListingsHandlers } from "@/modules/listings/server";

import { dropWorld, world, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";
let w: World;
let units: string[] = [];
let codes: string[] = [];
let next = 0;
let nextCode = 0;
let cookie = "";

const COLUMN: Record<ReadyPart, [string, unknown]> = {
  ListPrice: ["list_price", 4_650_000_000],
  FeeInclusion: ["fee_inclusion", "Included"],
  LegalStatus: ["legal_status", "Sổ hồng"],
  OccupantType: ["occupant_type", "Vacant"],
};

/** Every status the moves table lets into Active (edit-rules STATUS_NEXT), read from the table, not written here. */
const SOURCES = STANDARD_STATUSES.filter((s) => s !== "Active" && canMove(s, "Active"));

async function listing(status: string, lacking: ReadyPart | null) {
  const id = crypto.randomUUID();
  const parts = READY_PARTS.filter((p) => p !== lacking);
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, ${parts.map((p) => COLUMN[p][0]).join(", ")})
     values ($1, $2, $3, ${parts.map((_, i) => `$${i + 4}`).join(", ")})`,
    [id, w.A, status, ...parts.map((p) => COLUMN[p][1])],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [id, w.A, units[next++]!],
  );
  return id;
}

const handlers = () =>
  createListingsHandlers({ door: (r, a) => openDoor(() => w.pool, tokenFrom(r), a), withCompany });

const req = (url: string, method: string, body: unknown, c?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(c ? { cookie: c } : {}) },
    body: JSON.stringify(body),
  });

async function patch(id: string, change: unknown) {
  const version = (
    await w.db.owner.query<{ v: number }>("select version as v from listings where id = $1", [id])
  ).rows[0]!.v;
  const res = await handlers().change(
    req(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", { version, change }, cookie),
    id,
  );
  return {
    status: res.status,
    body: (await res.json()) as { error?: string; missing?: string[] },
  };
}

const read = async (id: string) =>
  (
    await w.db.owner.query<{ s: string; legal: string | null; occupant: string | null }>(
      "select standard_status as s, legal_status as legal, occupant_type as occupant from listings where id = $1",
      [id],
    )
  ).rows[0]!;

/** The change the grid's status editor sends (use-listing-cell-edit.tsx toChange: the needs fields ride along empty). */
const editorBody = {
  field: "standardStatus",
  standardStatus: "Active",
  closePrice: undefined,
  closeDate: undefined,
  withdrawnReason: undefined,
};
const apiBody = { field: "standardStatus", standardStatus: "Active" };

// The file import: a table of one row asking Đang bán, with or without its legal status.
const imports = () =>
  createImportsHandlers({ door: (r, a) => openDoor(() => w.pool, tokenFrom(r), a), withCompany });
const HEADERS = ["Mã căn", "Giá chào", "Trạng thái", "Điều kiện phí", "Pháp lý", "Hiện trạng"];
const CHOICES: Choices = {
  ...NO_CHOICES,
  columns: {
    3: { target: { standard: "Listing.feeInclusion" } },
    4: { target: { standard: "Listing.legalStatus" } },
    5: { target: { standard: "Listing.occupantType" } },
  },
};
const importRow = (lacking: boolean) => [
  codes[nextCode++]!,
  "4,65 tỷ",
  label("StatusActive"),
  label("FeeIncluded"),
  lacking ? "" : "Sổ hồng",
  label("OccupantVacant"),
];

/** Previews and applies one row through the import door; returns its status cell and the listing it made. */
async function importOne(row: string[]) {
  const h = imports();
  const p = await h.preview(
    req(
      `${ORIGIN}/api/v1/imports/preview`,
      "POST",
      { headers: HEADERS, rows: [row], choices: CHOICES },
      cookie,
    ),
  );
  const pb = (await p.json()) as {
    counts: Record<string, number>;
    createCount: number;
    cells: { mark: string; why?: string; value?: unknown }[][];
  };
  const statusCell = pb.cells[0]![2]!;
  const open = await h.open(
    req(
      `${ORIGIN}/api/v1/imports`,
      "POST",
      {
        headers: HEADERS,
        rows: [row],
        choices: CHOICES,
        fileName: "bang-hang.xlsx",
        sheetName: "Sheet1",
        expected: { ...pb.counts, createCount: pb.createCount },
        // The team lead imports for a list agent of the company.
        listAgentUserId: w.id.LA,
      },
      cookie,
    ),
  );
  if (open.status !== 201) throw new Error(`open import ${open.status}: ${await open.text()}`);
  const { id } = (await open.json()) as { id: string };
  const res = await h.batch(
    req(
      `${ORIGIN}/api/v1/imports/${id}/batches`,
      "POST",
      { headers: HEADERS, rows: [row], choices: CHOICES, batchNo: 0, rowOffset: 0, last: true },
      cookie,
    ),
    id,
  );
  expect(res.status, "san-sang-ban-cua: gửi lô nhập").toBe(200);
  const made = await w.db.owner.query<{ s: string }>(
    `select l.standard_status as s from listings l
       join listing_units u on u.listing_id = l.id
       join catalog_units c on c.upi = u.upi
       join catalog_aliases a on a.object_key = c.unit_key and a.kind = 'ma_goc'
      where l.company_id = $1 and a.value = $2`,
    [w.A, row[0]],
  );
  return { cell: statusCell, status: made.rows[0]?.s ?? null };
}

/** The pinned message when an import of a row lacking a part would make it Đang bán. */
const importSkipped = (out: { cell: { mark: string; why?: string }; status: string | null }) =>
  out.status === "Active" || out.cell.mark !== "ask" ? ["import door skipped readyToList"] : [];

beforeAll(async () => {
  // One database per run: a grading round runs the same file side by side, and a shared name drops the other run's.
  w = await world(`san_sang_ban_cua_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  units = (
    await w.db.owner.query<{ upi: string }>("select upi from catalog_units order by upi")
  ).rows.map((r) => r.upi);
  // Codes of units no listing of this test uses (from the far end of the catalog).
  codes = (
    await w.db.owner.query<{ value: string }>(
      "select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by value desc limit 10",
    )
  ).rows.map((r) => r.value);
  const mail = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-san-sang-ban", sender: mail.sender };
  const auth = createAuthHandlers(() => deps);
  await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email: w.email.TL }));
  const otp = mail.sent.at(-1)!.text.match(/\b\d{6}\b/)![0];
  const res = await auth.verifyCode(
    req(`${ORIGIN}/api/v1/auth/session`, "POST", { email: w.email.TL, code: otp }),
  );
  cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

describe("san-sang-ban-cua (E11)", () => {
  it("every source × every door × lacking or ready: refused not-ready and kept, or let into Đang bán", async () => {
    expect(SOURCES, "san-sang-ban-cua: nấc nguồn của bảng nấc").toEqual([
      "Incomplete",
      "Pending",
      "Hold",
    ]);
    const cases: string[] = [];
    for (const [door, body] of [
      ["api", apiBody],
      ["editor", editorBody],
    ] as const)
      for (const from of SOURCES) {
        const lacking = await listing(from, "LegalStatus");
        const r = await patch(lacking, body);
        expect(
          [r.status, r.body.error, r.body.missing],
          `san-sang-ban-cua: ${door} ${from} thiếu Pháp lý vẫn vào Đang bán`,
        ).toEqual([422, "not-ready", ["legalStatus"]]);
        expect((await read(lacking)).s).toBe(from);
        cases.push(`${door} ${from} lacking`);
        const ready = await listing(from, null);
        expect((await patch(ready, body)).status).toBe(200);
        expect((await read(ready)).s, `san-sang-ban-cua: ${door} ${from} đủ mà không vào`).toBe(
          "Active",
        );
        cases.push(`${door} ${from} ready`);
      }
    const lackingImport = await importOne(importRow(true));
    expect(lackingImport.cell, "san-sang-ban-cua: nhập tệp").toMatchObject({
      mark: "ask",
      why: "status-not-ready",
    });
    expect(lackingImport.status).toBe("Incomplete");
    expect(importSkipped(lackingImport)).toEqual([]);
    cases.push("import new lacking");
    const readyImport = await importOne(importRow(false));
    expect(readyImport.status, "san-sang-ban-cua: nhập tệp đủ mà không vào").toBe("Active");
    cases.push("import new ready");
    expect(cases, "san-sang-ban-cua: số ca").toHaveLength(2 * (2 * SOURCES.length + 1));
  });

  it("break: an import door that skipped readyToList makes the lacking row Đang bán", () => {
    expect(importSkipped({ cell: { mark: "keep" }, status: "Active" })).toContain(
      "import door skipped readyToList",
    );
  });

  it("refuses taking the legal status or the occupant type from an Active listing; it keeps both", async () => {
    for (const change of [
      { field: "details", legalStatus: null },
      { field: "details", occupantType: null },
    ]) {
      const id = await listing("Active", null);
      const r = await patch(id, change);
      expect([r.status, r.body.error], `san-sang-ban-cua: ${JSON.stringify(change)}`).toEqual([
        422,
        "not-ready",
      ]);
      expect(await read(id)).toEqual({ s: "Active", legal: "Sổ hồng", occupant: "Vacant" });
    }
  });

  it("does not move back an Active listing that lacked a part before row 15, and lets it change its price", async () => {
    const id = await listing("Active", "LegalStatus");
    expect((await patch(id, { field: "listPrice", listPrice: 4_700_000_000 })).status).toBe(200);
    expect((await read(id)).s).toBe("Active");
  });
});

describe("the write routes (E11)", () => {
  // Every route file under src/app/api/v1 that writes and uses the listings or imports module, and whether it is a door
  // into Đang bán. Written before the scan: a new route turns this red until it is sorted here.
  const ROUTES: Record<string, "into-active" | string> = {
    "listings/[id]/route.ts": "into-active",
    "imports/[id]/batches/route.ts": "into-active",
    "imports/route.ts": "opens an import, writes no listing",
    "imports/preview/route.ts": "reads a table, writes nothing",
    "imports/[id]/undo/route.ts": "retires what an import made, never into Active",
    "listings/[id]/photos/route.ts": "photos only",
    "listings/[id]/photos/[photoId]/route.ts": "photos only",
    "saved-views/[id]/route.ts": "a saved view, not a listing",
  };
  const ROOT = join(__dirname, "../../src/app/api/v1");
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? files(p) : n === "route.ts" ? [p] : [];
    });

  it("finds exactly the written list of write routes that use listings or imports", () => {
    const found = files(ROOT)
      .filter((f) => {
        const text = readFileSync(f, "utf8");
        return (
          /export (const|async function) (PATCH|POST|PUT)\b/.test(text) &&
          /@\/modules\/(listings|imports)/.test(text)
        );
      })
      .map((f) => f.slice(ROOT.length + 1))
      .sort();
    expect(found, "san-sang-ban-cua: route ghi mới chưa xếp").toEqual(Object.keys(ROUTES).sort());
  });

  it("the routes into Đang bán are the two the matrix above calls with a record that lacks a part", () => {
    expect(
      Object.entries(ROUTES)
        .filter(([, kind]) => kind === "into-active")
        .map(([f]) => f)
        .sort(),
    ).toEqual(["imports/[id]/batches/route.ts", "listings/[id]/route.ts"]);
  });
});

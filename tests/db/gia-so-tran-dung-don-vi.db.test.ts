// E4 of gia-so-tran-dung-don-vi (AC-8): the price a batch writes is the price the preview showed, in the first batch, the
// last one and a file of one batch. Whole files through the real handlers of /api/v1/imports, the identity door and
// withCompany under a role that owns no table; read back as the table owner. The setup follows the repository's habit:
// each DB test file keeps its own.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { NO_CHOICES, type Choices, type FileAbout, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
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

const ORIGIN = "http://127.0.0.1:3489";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

async function setUp(suffix: string) {
  const w = await world(`gia_so_tran_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-gia-so-tran", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = keepingAll(createImportsHandlers({ door, withCompany }));
  const email = w.email.LA;
  await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const otp = [...sent.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const res = await auth.verifyCode(
    req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
  );
  const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  const chosen = await auth.chooseCompany(
    req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, cookie),
  );
  expect(chosen.status).toBe(200);
  return { w, h, cookie };
}
type Env = Awaited<ReturnType<typeof setUp>>;

const HEADERS = ["Mã căn", "Giá (nghìn đồng)", "Giá chốt (triệu)"];
/** The person confirms each price column: neither header is taken for a price by itself. */
const CHOICES: Choices = {
  ...NO_CHOICES,
  columns: {
    1: { target: { standard: "Listing.listPrice" } },
    2: { target: { standard: "Listing.closePrice" } },
  },
};
const codeOf = (row: number) => `TRAN-${row + 1}`;

/** Previews, opens and sends every batch as the screen does. */
async function applyFile(e: Env, rows: string[][]) {
  const about: FileAbout = { origin: { fileName: "gia-so-tran.xlsx", sheets: [] } };
  const file = { headers: HEADERS, choices: CHOICES };
  const p = await e.h.preview(req(`${URL_}/preview`, "POST", { ...file, rows, about }, e.cookie));
  const m = (await p.json()) as MarkedTable;
  expect(p.status, JSON.stringify(m).slice(0, 300)).toBe(200);
  // What the file is about goes with the opening and with every batch, the same: the server ties them together.
  const said = { ...about, contexts: m.about?.contexts ?? [] };
  const opened = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...file,
        rows,
        about: said,
        fileName: "gia-so-tran.xlsx",
        sheetName: "Bảng hàng",
        expected: { ...m.counts, createCount: m.createCount },
      },
      e.cookie,
    ),
  );
  const o = (await opened.json()) as { id?: string; error?: string };
  expect(opened.status, o.error).toBe(201);
  let batches = 0;
  for (; batches * BATCH_ROWS < rows.length; batches += 1) {
    const last = (batches + 1) * BATCH_ROWS >= rows.length;
    const res = await e.h.batch(
      req(
        `${URL_}/${o.id}/batches`,
        "POST",
        {
          ...file,
          rows: rows.slice(batches * BATCH_ROWS, (batches + 1) * BATCH_ROWS),
          about: said,
          batchNo: batches,
          rowOffset: batches * BATCH_ROWS,
          last,
          ...(last ? { allNewFieldCells: {} } : {}),
        },
        e.cookie,
      ),
      o.id!,
    );
    expect(res.status, ((await res.clone().json()) as { error?: string }).error).toBe(200);
  }
  return { m, id: o.id!, batches };
}

/** The asking price on each listing by its unit code, and the closing price kept on the import by its row. */
async function written(e: Env, id: string) {
  const listed = await e.w.db.owner.query<{ code: string; price: string | null }>(
    `select u.raw_code as code, l.list_price::text as price from listings l
       join listing_pending_units p on p.listing_id = l.id
       join company_pending_units u on u.id = p.pending_unit_id
      where l.company_id = $1`,
    [e.w.A],
  );
  const run = await e.w.db.owner.query<{
    kept: { row: number; header: string; value?: number }[];
  }>("select kept from import_runs where id::text = $1", [id]);
  return {
    asking: new Map(listed.rows.map((r) => [r.code, r.price === null ? null : Number(r.price)])),
    closing: new Map(
      run.rows[0]!.kept.filter((k) => k.header === HEADERS[2]).map((k) => [k.row, k.value ?? null]),
    ),
  };
}

const valueAt = (m: MarkedTable, row: number, col: number) => {
  const cell = m.cells[row]![col]!;
  return cell.mark === "ask" ? null : (cell.value as number | null);
};

/** Every row as the preview showed it, and the prices the file must give, written by hand. */
async function checkFile(
  suffix: string,
  rows: string[][],
  want: { asking: Record<number, number | null>; closing: Record<number, number | null> },
  message: (batch: number) => string,
) {
  const e = await setUp(suffix);
  const { m, id, batches } = await applyFile(e, rows);
  const now = await written(e, id);
  expect(now.asking.size, "a row made no listing").toBe(rows.length);
  rows.forEach((_, r) => {
    const says = message(Math.floor(r / BATCH_ROWS) + 1);
    expect.soft(now.asking.get(codeOf(r)), `${says}: row ${r + 1}`).toBe(valueAt(m, r, 1));
    expect.soft(now.closing.get(r), `${says}: closing price, row ${r + 1}`).toBe(valueAt(m, r, 2));
  });
  for (const [r, v] of Object.entries(want.asking))
    expect.soft(now.asking.get(codeOf(Number(r))), `asking price of row ${Number(r) + 1}`).toBe(v);
  for (const [r, v] of Object.entries(want.closing))
    expect.soft(now.closing.get(Number(r)), `closing price of row ${Number(r) + 1}`).toBe(v);
  return batches;
}

/**
 * Asking prices around 4.65 billion counted in thousands. The closing prices stand under «triệu»: one written in full
 * reads as đồng, and 4.500.000, a number the first column would multiply, is asked.
 */
const rowsOf = (n: number, last?: string) =>
  Array.from({ length: n }, (_, r) => [
    codeOf(r),
    r === n - 1 && last ? last : r % 2 === 0 ? "4.650.000" : "4.700.000",
    r % 2 === 0 ? "4.600.000.000" : "4.500.000",
  ]);
const inBatch = (n: number) => `price differs from preview in batch ${n}`;

describe("the price written is the price previewed (E4)", () => {
  it("a file counted in thousands, one row longer than a batch", async () => {
    const batches = await checkFile(
      "nghin",
      rowsOf(BATCH_ROWS + 1),
      {
        asking: { 0: 4_650_000_000, 1: 4_700_000_000, [BATCH_ROWS]: 4_650_000_000 },
        // Each column by its own header, its own numbers in full too: they take nothing from the asking prices.
        closing: { 0: 4_600_000_000, 1: null, [BATCH_ROWS]: 4_600_000_000 },
      },
      inBatch,
    );
    expect(batches).toBe(2);
  });

  it("one price in full on the last row leaves every row of the first batch without a price", async () => {
    await checkFile(
      "tron",
      rowsOf(BATCH_ROWS + 1, "4.650.000.000"),
      // The price in full is asked too, as before the row: it is a thousand times the others (AC-7).
      { asking: { 0: null, 1: null, [BATCH_ROWS]: null }, closing: { 0: 4_600_000_000 } },
      inBatch,
    );
  });

  it("a file of exactly one batch", async () => {
    const batches = await checkFile(
      "mot-lo",
      rowsOf(BATCH_ROWS),
      { asking: { 0: 4_650_000_000, [BATCH_ROWS - 1]: 4_700_000_000 }, closing: { 1: null } },
      () => "price differs from preview in a one-batch file",
    );
    expect(batches).toBe(1);
  });
});

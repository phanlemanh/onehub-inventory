// E5 of gia-chua-ro-don-vi (AC-4, AC-5, AC-6): a price nobody answered never reaches the inventory, on a real Postgres. One
// file through the real handlers of /api/v1/imports, the identity door and withCompany under a role that owns no table; read
// back as the table owner. The setup follows the repository's habit: each DB test file keeps its own.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  answered,
  NO_CHOICES,
  settledOf,
  valueKey,
  type Choices,
  type FileAbout,
  type MarkedTable,
  type PriceUnit,
} from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { answerAll, priceQuestionsOf } from "@/modules/imports/price-question";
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

const ORIGIN = "http://127.0.0.1:3488";
const URL_ = `${ORIGIN}/api/v1/imports`;
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const errorOf = async (res: Response) =>
  ((await res.clone().json()) as { error?: string }).error ?? "";

async function setUp() {
  const w = await world("chua_ro");
  worlds.push(w);
  await w.db.owner.query(
    `insert into catalog_nodes (slug, name, node_type, subdivision_slug) values
       ('mau-song', 'Khu đô thị Sông Mẫu', 'project', null)`,
  );
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-chua-ro", sender: sent.sender };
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
  /** What the server answered: the preview, and the two calls that write. */
  const told = { preview: [] as string[], writing: [] as string[] };
  return { w, h, cookie, told };
}
type Env = Awaited<ReturnType<typeof setUp>>;

/** The file says its project by its name, as a brokerage's file does. */
const FILE = "Khu đô thị Sông Mẫu.xlsx";
const about = (contexts?: FileAbout["contexts"]): FileAbout => ({
  origin: { fileName: FILE, sheets: [] },
  ...(contexts ? { contexts } : {}),
});

/**
 * One whole import as the screen sends it, every answered text in the choices. `shared` presses that button of the one
 * question of the price column; `unit` is what the person says of the price unit of the file, null to leave it empty.
 */
async function applyFile(
  e: Env,
  rows: string[][],
  answers: Record<string, string> = {},
  priceHeader = "Giá",
  say: { shared?: "Million" | "Billion"; unit?: PriceUnit | null } = {},
) {
  const HEADERS = ["Mã căn", priceHeader];
  let choices: Choices = {
    ...NO_CHOICES,
    columns: { 1: { target: { standard: "Listing.listPrice" } } },
    values: Object.fromEntries(
      Object.entries(answers).map(([raw, value]) => [
        valueKey(1, raw),
        { value, remember: false, raw },
      ]),
    ),
  };
  const preview = async (said: FileAbout) => {
    const res = await e.h.preview(
      req(`${URL_}/preview`, "POST", { headers: HEADERS, choices, rows, about: said }, e.cookie),
    );
    expect(res.status, await errorOf(res)).toBe(200);
    e.told.preview.push(await res.clone().text());
    return (await res.json()) as MarkedTable;
  };
  const lines = (await preview(about())).about!.lines!;
  const isProjectAsked = lines.some((l) => l.id === "project" && l.mark === "ask");
  const said = about(
    settledOf(
      answered(lines, {
        ...(isProjectAsked ? { project: "yes" as const } : {}),
        ...(say.unit === undefined ? {} : { priceUnit: { priceUnit: say.unit } }),
      }),
    ),
  );
  let m = await preview(said);
  if (say.shared) {
    const [question] = priceQuestionsOf(m, rows, choices);
    choices = { ...choices, values: { ...choices.values, ...answerAll(question!, say.shared) } };
    m = await preview(said);
  }
  const file = { headers: HEADERS, choices, about: said };
  const expected = { ...m.counts, createCount: m.createCount };
  const opened = await e.h.open(
    req(
      URL_,
      "POST",
      { ...file, rows, fileName: FILE, sheetName: "Bảng hàng", expected },
      e.cookie,
    ),
  );
  expect(opened.status, await errorOf(opened)).toBe(201);
  e.told.writing.push(await opened.clone().text());
  const { id } = (await opened.json()) as { id: string };
  const res = await e.h.batch(
    req(
      `${URL_}/${id}/batches`,
      "POST",
      { ...file, rows, batchNo: 0, rowOffset: 0, last: true, allNewFieldCells: {} },
      e.cookie,
    ),
    id,
  );
  expect(res.status, await errorOf(res)).toBe(200);
  e.told.writing.push(await res.clone().text());
  const listed = await e.w.db.owner.query<{ code: string; price: string | null }>(
    `select u.raw_code as code, l.list_price::text as price from listings l
       join listing_pending_units p on p.listing_id = l.id
       join company_pending_units u on u.id = p.pending_unit_id
      where l.import_run_id::text = $1`,
    [id],
  );
  const prices = new Map(
    listed.rows.map((r) => [r.code, r.price === null ? null : Number(r.price)]),
  );
  expect(prices.size, "a row made no listing").toBe(rows.length);
  return rows.map(([code]) => prices.get(code!));
}

/** Four small numbers in commas, one with both marks, one lone price in full, and one that says its unit. */
const CELLS = ["8,000", "9,000", "12,000", "10,500", "4.650.000,500", "4.650.000", "9,5 tỷ"];
const rowsOf = (prefix: string) => CELLS.map((price, r) => [`${prefix}-${r + 1}`, price]);

describe("a price nobody answered (E5)", () => {
  it("is left empty on the inventory, and the answered one is written as answered", async () => {
    const e = await setUp();
    expect(
      await applyFile(e, rowsOf("CR")),
      "a price nobody answered reached the inventory",
    ).toEqual([null, null, null, null, null, null, 9_500_000_000]);
    expect(
      await applyFile(e, rowsOf("TL"), {
        "8,000": "8 tỷ",
        "9,000": "9 tỷ",
        "12,000": "12 tỷ",
        "10,500": "10,5 tỷ",
        "4.650.000,500": "4,65 tỷ",
        "4.650.000": "46,5 tỷ",
      }),
      "an answered price was not written as answered",
    ).toEqual([8e9, 9e9, 12e9, 10.5e9, 4.65e9, 46.5e9, 9.5e9]);
  });

  it("a column answered at once leaves the next file its own question (AC-10)", async () => {
    const e = await setUp();
    const file = (prefix: string) =>
      ["8,000", "9,000", "12,000"].map((c, i) => [`${prefix}-${i + 1}`, c]);
    expect(await applyFile(e, file("MOT"), {}, "Giá", { shared: "Billion" })).toEqual([
      8e9, 9e9, 12e9,
    ]);
    expect(await applyFile(e, file("HAI")), "the next file was not asked").toEqual([
      null,
      null,
      null,
    ]);
  });

  it("why an answered price had asked is told to the screen, and written nowhere (AC-10)", async () => {
    const e = await setUp();
    const rows = ["8,000", "9,000", "12,000", "80,000"].map((c, i) => [`LY-${i + 1}`, c]);
    await applyFile(e, rows, { "80,000": "80 tỷ" }, "Giá", { shared: "Billion" });
    // The screen builds the column's question from it: a reason of a fixed list, never words of the file.
    const last = JSON.parse(e.told.preview.at(-1)!) as MarkedTable;
    expect(last.cells.map((row) => row.map((cell) => cell.asked ?? null))).toEqual(
      rows.map(() => [null, "price-unread"]),
    );
    expect(e.told.writing.join("\n"), "the reason left with the answer of a write").not.toMatch(
      /asked|price-unread|price-far/,
    );
    const { rows: tables } = await e.w.db.owner.query<{ name: string }>(
      `select quote_ident(table_schema) || '.' || quote_ident(table_name) as name
         from information_schema.tables
        where table_type = 'BASE TABLE' and table_schema not in ('pg_catalog', 'information_schema')`,
    );
    const stored: string[] = [];
    for (const { name } of tables) {
      const all = await e.w.db.owner.query<{ text: string }>(
        `select to_jsonb(t)::text as text from ${name} t`,
      );
      stored.push(...all.rows.map((r) => `${name} ${r.text}`));
    }
    // The import is among what was read, or the search below would find nothing anywhere.
    expect(stored.some((r) => r.includes("import_runs") && r.includes(FILE))).toBe(true);
    expect(stored.some((r) => r.includes("listings") && r.includes("80000000000"))).toBe(true);
    expect(
      stored.filter((r) => /"asked"|price-unread|price-far/.test(r)),
      "why a price had asked was written down",
    ).toEqual([]);
  });

  it("a unit left empty for one file is forgotten for it alone (AC-6)", async () => {
    const e = await setUp();
    const file = (prefix: string, cells: string[]) =>
      cells.map((c, i) => [`${prefix}-${i + 1}`, c]);
    const COMMAS = ["8,000", "9,000", "12,000"];
    expect(await applyFile(e, file("MOT", COMMAS), {}, "Giá", { unit: "Billion" })).toEqual([
      8e9, 9e9, 12e9,
    ]);
    expect(
      await applyFile(e, file("HAI", COMMAS)),
      "the unit picked once was not remembered",
    ).toEqual([8e9, 9e9, 12e9]);
    expect(
      await applyFile(e, file("BA", COMMAS), {}, "Giá", { unit: null }),
      "a price was written under a unit left empty",
    ).toEqual([null, null, null]);
    // The same file again, as a person reopens an old one: the company still remembers the unit of its project.
    expect(
      await applyFile(e, file("BON", COMMAS)),
      "one file changed what the next one knows",
    ).toEqual([8e9, 9e9, 12e9]);
  });

  it("the đồng of an earlier file is still known after a file that says no unit (AC-6)", async () => {
    const e = await setUp();
    const file = (prefix: string, cells: string[]) =>
      cells.map((c, i) => [`${prefix}-${i + 1}`, c]);
    expect(
      await applyFile(e, file("MOT", ["4.650.000.000", "4.700.000.000"]), {}, "Giá (đồng)"),
    ).toEqual([4.65e9, 4.7e9]);
    // No price in it: the screen sends back the remembered đồng, and nothing may take its place.
    expect(await applyFile(e, file("HAI", ["liên hệ", "liên hệ"]))).toEqual([null, null]);
    expect(
      await applyFile(e, file("BA", ["4.650", "4.700", "4.800", "4.650.000"])),
      "the third file was read as the first import of its project",
    ).toEqual([null, null, null, 4_650_000]);
  });
});

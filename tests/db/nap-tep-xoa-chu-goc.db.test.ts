// Row nap-tep-xoa-chu-goc (migration 093, decision 0116) on this lane's Postgres: the original text an import keeps of its
// file goes at an undo, at an erasure of personal data and past its 30 days, and nothing else of the import changes. Files
// go through the real handlers of /api/v1/imports and the identity door; what is left is read back as the owner. Runs with a
// chosen age or state are planted as the owner. Every measure has its broken copy in «broken copies»: the same check, red
// with its pinned message. Sample data only: [Tên], 0900 000 0xx.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { NO_CHOICES, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { dropOriginalText, originalTextDue } from "@/modules/imports/original-text";
import { asImporter, rereadImportValues } from "@/modules/imports/reread";
import { BATCH_ROWS } from "@/modules/imports/store";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";

// @ts-expect-error — plain .mjs module of the deploy tools, no type declarations
import { donChuGoc } from "../../tools/deploy/don-chu-goc.mjs";

import { asPerson, dropWorld, joinB, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const MIGRATION = join(process.cwd(), "db/migrations/093_bo_chu_goc_cua_lan_nap.sql");
const ORIGIN = "http://127.0.0.1:3485";
const URL_ = `${ORIGIN}/api/v1/imports`;
/** The words of a person a file may carry in a cell with no place on its listing. */
const NAME = "[Tên] Chủ 77";
const PHONE = "0900 000 077";
const WORDS = `${NAME} ${PHONE}`;

const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

interface Env {
  w: World;
  h: ReturnType<typeof createImportsHandlers>;
  cookie: Record<"LA" | "TL", string>;
}

let e: Env;
beforeAll(async () => {
  const w = await world(`xoa_chu_goc_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  await joinB(w, "TL");
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-chu-goc", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const signIn = async (who: "LA" | "TL") => {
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
    const chosen = await auth.chooseCompany(
      req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, cookie),
    );
    expect(chosen.status).toBe(200);
    return cookie;
  };
  e = {
    w,
    h: keepingAll(createImportsHandlers({ door, withCompany })),
    cookie: { LA: await signIn("LA"), TL: await signIn("TL") },
  };
}, 180_000);
afterAll(async () => {
  if (e) await dropWorld(e.w);
});

const one = async <T>(sql: string, params: unknown[] = []): Promise<T> =>
  (await e.w.db.owner.query(sql, params)).rows[0] as T;

// ---------- a real file ----------

interface Sheet {
  headers: string[];
  rows: string[][];
  /** What the browser says of the file; the server then reads what it is about, and keeps that on the import. */
  about?: { origin: object };
}
let codes = 0;
/** `n` units of their own, the first with the words of a person in a cell that has no place on a listing. */
function sheet(n: number): Sheet {
  codes += 1;
  return {
    headers: ["Mã căn", "Giá chào", "Giá chốt"],
    rows: Array.from({ length: n }, (_, i) => [
      `XC${codes}-${String(i + 1).padStart(4, "0")}`,
      "5200000000",
      i === 0 ? WORDS : "",
    ]),
  };
}

async function openFile(t: Sheet): Promise<string> {
  const read = await e.h.preview(
    req(`${URL_}/preview`, "POST", { ...t, choices: NO_CHOICES }, e.cookie.LA),
  );
  expect(read.status).toBe(200);
  const m = (await read.json()) as MarkedTable;
  const res = await e.h.open(
    req(
      URL_,
      "POST",
      {
        ...t,
        choices: NO_CHOICES,
        fileName: "xoa-chu-goc.xlsx",
        sheetName: "Bảng hàng",
        expected: { ...m.counts, createCount: m.createCount },
      },
      e.cookie.LA,
    ),
  );
  const body = (await res.json()) as { id: string; error?: string };
  expect(res.status, body.error).toBe(201);
  return body.id;
}

async function sendBatch(t: Sheet, id: string, b: number, promised?: number[]) {
  const last = (b + 1) * BATCH_ROWS >= t.rows.length;
  const res = await e.h.batch(
    req(
      `${URL_}/${id}/batches`,
      "POST",
      {
        headers: t.headers,
        rows: t.rows.slice(b * BATCH_ROWS, (b + 1) * BATCH_ROWS),
        ...(t.about ? { about: t.about } : {}),
        choices: NO_CHOICES,
        batchNo: b,
        rowOffset: b * BATCH_ROWS,
        last,
        ...(last ? { allNewFieldCells: {} } : {}),
        ...(promised ? { promised } : {}),
      },
      e.cookie.LA,
    ),
    id,
  );
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}

async function importFile(t: Sheet): Promise<string> {
  const id = await openFile(t);
  for (let b = 0; b * BATCH_ROWS < t.rows.length; b += 1)
    expect((await sendBatch(t, id, b)).status).toBe(200);
  return id;
}

const undo = async (id: string) =>
  (await e.h.undo(req(`${URL_}/${id}/undo`, "POST", undefined, e.cookie.LA), id)).status;

// ---------- a run planted as the owner ----------

const KEPT = [
  { row: 0, header: "Giá chốt", raw: WORDS, value: PHONE, why: "close-field" },
  { row: 4, header: "Ngày chốt", raw: "01/11/2026", why: "close-field" },
];
const COLUMNS = [
  { index: 0, header: "Mã căn", facts: { leftRows: [7] } },
  { index: 1, header: "Pháp lý", facts: { spellingOf: { "so hong": WORDS }, partKeys: [WORDS] } },
  // A column kept as a field of its own holds the values of its cells; and a later row may add a key nobody listed.
  {
    index: 2,
    header: "Người dẫn",
    target: { newField: { name: "Người dẫn", kind: "single_select", options: [WORDS] } },
    mark: "keep",
    facts: { priceMedian: 5, chuaKe: WORDS },
    chuaKe: WORDS,
  },
];
const COLUMNS_LEFT = [
  { index: 0, header: "Mã căn", facts: { leftRows: [7] } },
  { index: 1, header: "Pháp lý" },
  {
    index: 2,
    header: "Người dẫn",
    target: { newField: { name: "Người dẫn", kind: "single_select", options: [] } },
    mark: "keep",
    facts: { priceMedian: 5 },
  },
];
/** A cell of a column of projects no row was written into, and one of phân khu: each keeps the words of its cell. */
const CONTEXTS = [
  {
    scope: "column",
    column: 2,
    text: WORDS,
    project: { choice: { newSubdivisionName: WORDS }, name: WORDS },
    source: "column",
  },
  { scope: "column", column: 3, text: "s9", complexName: WORDS, source: "column" },
  {
    scope: "column",
    column: 2,
    text: "mau",
    project: { choice: { subdivisionKey: "mau" }, name: "Mẫu" },
    source: "column",
  },
];
interface Plant {
  company?: string;
  by?: string;
  status?: "open" | "done";
  days?: number;
  /** Older than row 3h and not read by `make tin-rao-doc-lai` yet. */
  unread?: boolean;
  /** As old, with no cell that reading would look for: 093 takes it as read. */
  nothingToRead?: boolean;
}
/** Planted with the triggers off: that of an insert would clear the old runs planted before this one, ahead of the check. */
async function plant(p: Plant = {}): Promise<string> {
  const id = crypto.randomUUID();
  const by = p.by ?? e.w.id.LA;
  const kept = p.unread
    ? [...KEPT, { row: 5, header: "PN", raw: "2", why: "unit-attribute" }]
    : KEPT;
  await e.w.db.owner.query("set session_replication_role = replica");
  try {
    await e.w.db.owner.query(
      `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count, status,
                                kept, columns, contexts, created_at, file_values_read_at)
       values ($1, $2, $3, $3, 'cu.xlsx', '{ma can}', 8, $4, $5::jsonb, $6::jsonb, $7::jsonb,
               now() - make_interval(days => $8), case when $9 then null else now() end)`,
      [
        id,
        p.company ?? e.w.A,
        by,
        p.status ?? "done",
        JSON.stringify(kept),
        JSON.stringify(COLUMNS),
        JSON.stringify(CONTEXTS),
        p.days ?? 0,
        (p.unread || p.nothingToRead) ?? false,
      ],
    );
  } finally {
    await e.w.db.owner.query("set session_replication_role = default");
  }
  return id;
}

interface Run {
  whole: string;
  kept: Record<string, unknown>[];
  columns: { facts?: Record<string, unknown> }[] | null;
  contexts: Record<string, unknown>[];
  read: boolean;
}
const runOf = (id: string) =>
  one<Run>(
    `select to_jsonb(r)::text as whole, kept, columns, contexts, file_values_read_at is not null as read
       from import_runs r where id = $1`,
    [id],
  );

const holdsText = async (id: string) => (await runOf(id)).whole.includes("000 077");

/** The rows, headers and reasons are there, in their order, with nothing of the cells. */
function expectOnlyCounts(run: Run, kept: Record<string, unknown>[]): void {
  expect(run.whole, "the words of the file are still there").not.toContain(NAME);
  expect(run.whole, "the words of the file are still there").not.toContain("000 077");
  expect(run.kept, "the count of the kept cells changed").toEqual(
    kept.map(({ row, header, why }) => ({ row, header, why })),
  );
}

// ---------- a person who asks to be forgotten ----------

let owners = 0;
async function contact(company: string): Promise<string> {
  owners += 1;
  const phone = `09000009${String(owners).padStart(2, "0")}`;
  const row = await one<{ id: string }>(
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
     values ($1, $2, '{Seller}', $3, $3, $4, 'Referral') returning id`,
    [company, `[Tên] Chủ ${owners}`, phone, company === e.w.A ? e.w.id.LA : e.w.id.TL],
  );
  return row.id;
}
const erase = (id: string, company = e.w.A, who: Person = "TL") =>
  withCompany(e.w.pool, { userId: e.w.id[who], companyId: company }, async (c) => {
    const { rows } = await c.query(
      "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
      [id],
    );
    return (rows[0] as { code: string }).code;
  });

// ---------- the checks ----------

async function checkUndoDropsText(): Promise<void> {
  const t = sheet(3);
  const id = await importFile(t);
  const before = await runOf(id);
  expect(JSON.stringify(before.kept), "the file left no words to drop").toContain("000 077");
  expect(await undo(id)).toBe(200);
  const after = await runOf(id);
  expectOnlyCounts(after, before.kept);
  expect(after.columns).toBeNull();
}

async function checkUndoFailsWhole(): Promise<void> {
  const id = await plant();
  const before = await runOf(id);
  await asPerson(e.w, "TL", e.w.A, async (c) => {
    await c.query("update import_runs set status = 'undone', undone_at = now() where id = $1", [
      id,
    ]);
    const { rows } = await c.query("select kept::text as k from import_runs where id = $1", [id]);
    expect((rows[0] as { k: string }).k).not.toContain("000 077");
  });
  expect((await runOf(id)).whole, "a failed undo lost the words").toBe(before.whole);
}

async function checkEraseDropsAll(): Promise<void> {
  const mine = await plant();
  const others = await plant({ by: e.w.id.TL, days: 3 });
  const half = await plant({ status: "open" });
  const other = await plant({ company: e.w.B, by: e.w.id.TL });
  const before = await runOf(other);
  expect(await erase(await contact(e.w.A))).toBe("ok");
  for (const id of [mine, others, half]) expectOnlyCounts(await runOf(id), KEPT);
  expect((await runOf(mine)).columns).toEqual(COLUMNS_LEFT);
  expect((await runOf(mine)).contexts).toEqual([]);
  expect((await runOf(half)).columns, "a half-written import can still be written").toBeNull();
  expect((await runOf(other)).whole, "another company lost its words").toBe(before.whole);
}

/** Every table of the database that belongs to a company, searched for the words as text. */
async function placesOf(words: readonly string[]): Promise<string[]> {
  const { rows } = await e.w.db.owner.query<{ t: string }>(
    `select c.table_name as t from information_schema.columns c
       join information_schema.tables x on x.table_schema = c.table_schema and x.table_name = c.table_name
      where c.table_schema = 'public' and c.column_name = 'company_id' and x.table_type = 'BASE TABLE' order by 1`,
  );
  expect(rows.length, "the search is blind").toBeGreaterThan(20);
  const found: string[] = [];
  for (const { t } of rows) {
    const { n } = await one<{ n: number }>(
      `select count(*)::int as n from "${t}" x where x.company_id = $1
         and exists (select from unnest($2::text[]) w where to_jsonb(x)::text like '%' || w || '%')`,
      [e.w.A, words],
    );
    if (n > 0) found.push(t);
  }
  return found;
}
async function checkNoPlaceLeft(): Promise<void> {
  await importFile(sheet(2));
  expect(await placesOf([NAME, PHONE])).toEqual(["import_runs"]);
  expect(await erase(await contact(e.w.A))).toBe("ok");
  expect(await placesOf([NAME, PHONE]), "the words are still in the company").toEqual([]);
}

/** An undo reads what the import taught, of this one and of those undone before it, by keys a later row may add. */
async function checkLearnedStays(): Promise<void> {
  const id = await plant();
  const taught = {
    templateId: "m-1",
    khoaHangSau: "m-0",
    workAreas: [{ complexName: "Khu [MAU]" }],
  };
  await e.w.db.owner.query("update import_runs set learned = $2::jsonb where id = $1", [
    id,
    JSON.stringify(taught),
  ]);
  const learned = () => one("select learned from import_runs where id = $1", [id]);
  expect(await erase(await contact(e.w.A))).toBe("ok");
  expect(await learned(), "what the import taught is gone").toEqual({ learned: taught });
  await e.w.db.owner.query(
    "update import_runs set status = 'undone', undone_at = now() where id = $1",
    [id],
  );
  expect(await learned(), "what the import taught is gone").toEqual({ learned: taught });
}

const PROJECT = sampleCatalog().subdivisions[0]!.name;
/** A file with every kind of column whose words an import keeps somewhere of its own. */
function richSheet(): Sheet {
  codes += 1;
  const names = ["Zq Một", "Zq Hai", "Zq Ba"];
  // Words and a field of its own: what an earlier file taught the company is read from there, not kept on the import.
  const n = `Zq${codes}`;
  const legal = [
    `Sổ hồng ${n}`,
    `sổ hồng ${n.toLowerCase()}`,
    `SỔ HỒNG ${n.toUpperCase()}`,
    `Sổ hồng ${n} / Vay ${n}`,
  ];
  return {
    headers: [
      "Mã căn",
      "Giá chào",
      "Giá chốt",
      `Người dẫn ${codes}`,
      "Pháp lý",
      "Dự án",
      "Phân khu",
    ],
    rows: Array.from({ length: 12 }, (_, i) => [
      `XD${codes}-${String(i + 1).padStart(4, "0")}`,
      "5200000000",
      i === 0 ? "Zq chốt" : "",
      names[i % 3]!,
      legal[i % 4]!,
      PROJECT,
      `${n} khu`,
    ]),
    about: {
      origin: {
        fileName: "xoa-chu-goc.xlsx",
        sheets: [{ name: "Bảng hàng", from: 0, to: 12, titleRows: [] }],
      },
    },
  };
}
/** Every place of the import's record, by its path, where some text or key holds the words of a cell. */
async function placesInRun(id: string): Promise<string[]> {
  const found = new Set<string>();
  const holds = (s: string) => s.toLowerCase().includes("zq");
  const walk = (v: unknown, path: string): void => {
    if (typeof v === "string") {
      if (holds(v)) found.add(path);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, `${path}[]`));
    else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v)) {
        if (holds(k)) found.add(`${path}{}`);
        walk(x, holds(k) ? `${path}{}` : `${path}.${k}`);
      }
  };
  walk(JSON.parse((await runOf(id)).whole), "");
  return [...found].toSorted();
}
/** Left on purpose (the contract, out of scope 1): the names of phân khu the company learned, which an undo has to find again. */
const PLACES_LEFT = [".learned.places[].place.complex.name", ".learned.workAreas[].complexName"];
const PLACES_BEFORE = [
  ".columns[].facts.partKeys[]",
  ".columns[].facts.spellingOf{}",
  ".columns[].target.newField.options[]",
  ".contexts[].complexName",
  ".contexts[].text",
  ".kept[].raw",
  ...PLACES_LEFT,
];
async function checkEveryPlace(): Promise<void> {
  const id = await importFile(richSheet());
  const before = await placesInRun(id);
  expect(before, "the file does not fill every place").toEqual(PLACES_BEFORE);
  expect(await erase(await contact(e.w.A))).toBe("ok");
  expect(await placesInRun(id), "a place nobody listed still holds words of the file").toEqual(
    PLACES_LEFT,
  );
}

/** Opening an import, by a list agent who may only change imports of their own, clears what is past its days. */
async function checkExpiry(): Promise<void> {
  const old = await plant({ days: 31, by: e.w.id.TL });
  const oldOpen = await plant({ days: 31, status: "open" });
  const young = await plant({ days: 29 });
  const other = await plant({ days: 40, company: e.w.B, by: e.w.id.TL });
  // Nothing was cleared before the opening: it is the opening that clears them.
  for (const id of [old, oldOpen, young, other]) expect(await holdsText(id)).toBe(true);
  await openFile(sheet(1));
  expect(await holdsText(old), "31 days and still there").toBe(false);
  expect((await runOf(oldOpen)).columns).toBeNull();
  expect(await holdsText(oldOpen)).toBe(false);
  expect(await holdsText(young), "29 days and already gone").toBe(true);
  expect(await holdsText(other), "another company was cleared").toBe(true);
}

async function checkUnreadWaits(): Promise<void> {
  const unread = await plant({ days: 45, unread: true });
  await openFile(sheet(1));
  expect(await holdsText(unread), "the words went before they were read").toBe(true);
}

/** A half-written import whose words are gone takes no more rows: its next ones would lose their project unseen. */
async function checkHalfWrittenIsRefused(): Promise<void> {
  const t = sheet(BATCH_ROWS + 5);
  const id = await openFile(t);
  expect((await sendBatch(t, id, 0)).status).toBe(200);
  expect(await erase(await contact(e.w.A))).toBe("ok");
  const listed = () =>
    one<{ n: number }>("select count(*)::int as n from listings where import_run_id = $1", [id]);
  const before = [await runOf(id), await listed()];
  // The person presses «Thử lại» as well: every answer is the same, and nothing is written by any of them.
  for (let press = 0; press < 3; press += 1) {
    const next = await sendBatch(t, id, 1);
    expect([next.status, next.body["error"]], "rows were written without their words").toEqual([
      409,
      "table-changed",
    ]);
    expect([await runOf(id), await listed()]).toEqual(before);
  }
  expect((await listed()).n).toBe(BATCH_ROWS);
  expect(await undo(id)).toBe(200);
}

const PERSON = {
  LA: "a list agent",
  BA: "a buyer agent",
  CA: "a company admin",
  TL: "a team lead",
};
/** The way of make don-chu-goc: that person marks those imports by the session's own right. Answers how many, or the refusal. */
const mark = (who: keyof typeof PERSON, ids: string[], company = e.w.A) =>
  dropOriginalText(asImporter(e.w.pool), company, e.w.id[who], ids).catch(
    (err: unknown) => (err as { code?: string }).code ?? "no code",
  );
async function checkOtherCompanyIsOut(): Promise<void> {
  const mine = await plant({ days: 60 });
  const other = await plant({ days: 60, company: e.w.B, by: e.w.id.TL });
  // The team lead works in both companies: in A's session the import of B is out of reach, even named.
  const marked = await mark("TL", [mine, other]);
  expect(await holdsText(other), "a session of A reached the imports of B").toBe(true);
  expect(marked).toBe(1);
  expect(await holdsText(mine)).toBe(false);
}
/** Only who may undo every import of the company: a list agent may undo their own, and is refused that one as well. */
async function checkOnlyWhoMayDrop(): Promise<void> {
  const own = await plant({ days: 60, by: e.w.id.LA });
  const others = await plant({ days: 60, by: e.w.id.TL });
  expect(await mark("LA", [own]), "a list agent dropped the text of their own import").toBe(
    "42501",
  );
  for (const who of ["LA", "BA", "CA"] as const)
    for (const id of [own, others]) {
      const got = await mark(who, [id]);
      expect([0, "42501"], `${PERSON[who]} dropped old text: ${got}`).toContain(got);
    }
  expect(await Promise.all([own, others].map(holdsText)), "somebody dropped old text").toEqual([
    true,
    true,
  ]);
  // Somebody of another company alone, in their own session.
  expect(await mark("TL", [own, others], e.w.B)).toBe(0);
  expect(await Promise.all([own, others].map(holdsText))).toEqual([true, true]);
  expect(await mark("TL", [own, others])).toBe(2);
  expect(await Promise.all([own, others].map(holdsText))).toEqual([false, false]);
}
/** The days are the database's to say: the trigger has them written out, and they are the ones the clean-up goes by. */
async function checkMarkNeedsDays(): Promise<void> {
  const young = await plant({ days: 29 });
  const unread = await plant({ days: 60, unread: true });
  const old = await plant({ days: 31 });
  expect(await mark("TL", [young]), "29 days and marked").toBe("42501");
  expect(await mark("TL", [unread]), "marked before it was read").toBe("42501");
  expect(await Promise.all([young, unread].map(holdsText))).toEqual([true, true]);
  expect(await mark("TL", [old]), "31 days and refused").toBe(1);
}
/** What the API role may call of 093, what is privileged in it, and what the role behind the privileged ones may touch. */
async function checkDoors(): Promise<void> {
  const o = e.w.db.owner;
  const { rows } = await o.query<{ f: string; app: boolean; high: boolean; path: boolean }>(
    `select p.proname as f, has_function_privilege('quy_hang_app', p.oid, 'EXECUTE') as app, p.prosecdef as high,
            coalesce(p.proconfig::text like '%search_path=pg_catalog, pg_temp%', false) as path
       from pg_proc p where p.pronamespace = 'app'::regnamespace
        and (p.proname like 'import\\_%text%' or p.proname like 'import\\_runs\\_%' or p.proname like 'forget\\_%import%') order by 1`,
  );
  expect(
    rows.filter((r) => r.app).map((r) => r.f),
    "the API role may call a function of 093",
  ).toEqual([]);
  expect(rows.filter((r) => r.high).map((r) => r.f)).toEqual(["import_text_expires"]);
  expect(rows).toHaveLength(6);
  expect(rows.every((r) => r.path)).toBe(true);
  // No wall between companies holds that role, so it reads no column with text and changes nothing but the mark.
  const touch = async (what: "SELECT" | "UPDATE") =>
    (
      await o.query<{ c: string }>(
        `select attname as c from pg_attribute where attrelid = 'import_runs'::regclass and attnum > 0 and not attisdropped
            and has_column_privilege('quy_hang_identity', attrelid, attnum, $1) order by 1`,
        [what],
      )
    ).rows.map((r) => r.c);
  expect(await touch("SELECT"), "the identity role reads the text of the files").toEqual([
    "company_id",
    "created_at",
    "file_values_read_at",
    "id",
    "text_dropped_at",
  ]);
  expect(await touch("UPDATE")).toEqual(["text_dropped_at"]);
}

/** A person's session has the right to change the table, and is refused this column, but for what make don-chu-goc does. */
async function checkOnlyTheDatabaseMarks(): Promise<void> {
  const mine = await plant();
  const gone = await plant();
  await e.w.db.owner.query("update import_runs set text_dropped_at = now() where id = $1", [gone]);
  const before = await Promise.all([mine, gone].map(runOf));
  const tries: [string, unknown[]][] = [
    ["update import_runs set text_dropped_at = now() where id = $1", [mine]],
    ["update import_runs set text_dropped_at = null where id = $1", [gone]],
    [
      `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count, text_dropped_at)
       values (gen_random_uuid(), app.current_company_id(), $1, $1, 'x.xlsx', '{ma can}', 1, now())`,
      [e.w.id.LA],
    ],
  ];
  for (const who of ["LA", "TL"] as const)
    for (const [sql, params] of who === "LA" ? tries : tries.slice(0, 2)) {
      const code = await withCompany(
        e.w.pool,
        { userId: e.w.id[who], companyId: e.w.A },
        async (c) => c.query(sql, params),
      ).then(
        () => "done",
        (err: unknown) => (err as { code?: string }).code,
      );
      expect(code, `${who} wrote the mark by hand`).toBe("42501");
    }
  expect(await Promise.all([mine, gone].map(runOf))).toEqual(before);
}

/** The mark goes along with a change the person may make to their own import: the whole write is refused, not the mark alone. */
async function checkMarkInsideAChange(): Promise<void> {
  const own = await plant({ days: 60, by: e.w.id.LA });
  const change = (more: string) =>
    withCompany(e.w.pool, { userId: e.w.id.LA, companyId: e.w.A }, async (c) =>
      c.query(`update import_runs set file_name = 'doi-ten.xlsx'${more} where id = $1`, [own]),
    ).then(
      (r) => r.rowCount,
      (err: unknown) => (err as { code?: string }).code,
    );
  const before = await runOf(own);
  expect(await change(", text_dropped_at = now()"), "the mark went in with a change").toBe("42501");
  expect(await runOf(own)).toEqual(before);
  // Without the mark the very same change is theirs to make, and the words stay.
  expect(await change("")).toBe(1);
  expect((await runOf(own)).whole).toContain("doi-ten.xlsx");
  expect(await holdsText(own)).toBe(true);
}
/** Once dropped, dropped: who may mark an import takes no mark off and writes no word back. */
async function checkMarkStays(): Promise<void> {
  const gone = await plant({ days: 60, by: e.w.id.LA });
  expect(await mark("TL", [gone])).toBe(1);
  const marked = await runOf(gone);
  for (const who of ["TL", "LA"] as const) {
    const write = (sql: string, params: unknown[]) =>
      withCompany(e.w.pool, { userId: e.w.id[who], companyId: e.w.A }, async (c) =>
        c.query(sql, params),
      ).then(
        (r) => r.rowCount,
        (err: unknown) => (err as { code?: string }).code,
      );
    for (const value of ["null", "now() + interval '1 day'"])
      expect(
        await write(`update import_runs set text_dropped_at = ${value} where id = $1`, [gone]),
        `${PERSON[who]} changed the mark`,
      ).toBe("42501");
    expect(
      await write(
        "update import_runs set kept = $2::jsonb, columns = $3::jsonb, contexts = $4::jsonb where id = $1",
        [gone, JSON.stringify(KEPT), JSON.stringify(COLUMNS), JSON.stringify(CONTEXTS)],
      ),
    ).toBe(1);
    expect(await holdsText(gone), "the words were written back").toBe(false);
  }
  expect(await runOf(gone)).toEqual(marked);
}

/**
 * The session puts a schema of its own ahead of everything: a table of imports, and the functions and clock 093 leans on,
 * each answering something else. The functions of 093 fix their search path, so none of it is looked at.
 */
async function checkForeignPath(): Promise<void> {
  const o = e.w.db.owner;
  await o.query(`create schema la;
    create table la.import_runs (like public.import_runs);
    create function la.now() returns timestamptz language sql as $$ select 'epoch'::timestamptz $$;
    create function la.jsonb_typeof(jsonb) returns text language sql as $$ select 'null'::text $$;
    grant usage on schema la to quy_hang_app, quy_hang_identity;
    grant select, insert, update on la.import_runs to quy_hang_app, quy_hang_identity`);
  try {
    const old = await plant({ days: 60 });
    const undone = await plant();
    const got = await withCompany(e.w.pool, { userId: e.w.id.TL, companyId: e.w.A }, async (c) => {
      await c.query("set local search_path = la, pg_catalog, public");
      // The shadow works: without a fixed path this is the clock the functions would read.
      const { rows } = await c.query("select extract(epoch from now())::int as at");
      expect(rows[0]).toEqual({ at: 0 });
      await c.query(
        "update public.import_runs set text_dropped_at = pg_catalog.now() where id = $1",
        [old],
      );
      await c.query(
        "update public.import_runs set status = 'undone', undone_at = clock_timestamp() where id = $1",
        [undone],
      );
      return "done";
    }).catch((err: Error) => err.message);
    expect(got, "a foreign search path changed what is dropped").toBe("done");
    expect(await holdsText(old), "a foreign search path changed what is dropped").toBe(false);
    expect(await holdsText(undone), "a foreign search path changed what is dropped").toBe(false);
  } finally {
    await o.query("drop schema la cascade");
  }
}

/** A session with no company, or no person, drops nothing; it never means «every company». */
async function checkNoSession(): Promise<void> {
  const a = await plant({ days: 60 });
  const b = await plant({ days: 60, company: e.w.B, by: e.w.id.TL });
  const o = e.w.db.owner;
  for (const [user, company] of [
    ["", ""],
    [e.w.id.TL, ""],
    ["", e.w.A],
  ]) {
    await o.query("begin");
    let code: string;
    try {
      await o.query(
        "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
        [user, company],
      );
      await o.query("set local role quy_hang_app");
      // Naming both: the row rules leave a session without a company nothing to change.
      const { rowCount } = await o.query(
        "update import_runs set text_dropped_at = now() where id = any ($1::uuid[])",
        [[a, b]],
      );
      code = rowCount === 0 ? "nothing" : "done";
    } catch (err) {
      code = (err as { code?: string }).code ?? "no code";
    } finally {
      await o.query("rollback");
    }
    expect(["nothing", "42501"], `a session without a company or a person got: ${code}`).toContain(
      code,
    );
  }
  expect(await Promise.all([a, b].map(holdsText))).toEqual([true, true]);
}

describe("undo (AC-1, AC-2, AC-3)", () => {
  it("drops the words and keeps every count, row, header and reason", checkUndoDropsText);
  it("a failed undo loses nothing", checkUndoFailsWhole);
  it("an import undone after another one was undone and cleared takes back all it made", async () => {
    const [a, b] = [await importFile(sheet(4)), await importFile(sheet(4))];
    expect(await undo(b)).toBe(200);
    expect(await undo(a)).toBe(200);
    const left = await one<{ listings: number; units: number }>(
      `select (select count(*)::int from listings where import_run_id = any($1::uuid[])) as listings,
              (select count(*)::int from company_pending_units p where p.retired_at is null and p.id::text in
                 (select u ->> 'id' from import_runs r cross join lateral jsonb_array_elements(r.learned -> 'pendingUnits') u
                   where r.id = any($1::uuid[]))) as units`,
      [[a, b]],
    );
    expect(left).toEqual({ listings: 0, units: 0 });
  });
  it("no later write brings the words back to an undone import", async () => {
    const id = await importFile(sheet(1));
    expect(await undo(id)).toBe(200);
    await e.w.db.owner.query("update import_runs set kept = $2::jsonb where id = $1", [
      id,
      JSON.stringify(KEPT),
    ]);
    expectOnlyCounts(await runOf(id), KEPT);
  });
});

describe("erasure of a person (AC-4, AC-5)", () => {
  it(
    "drops every word the company's imports kept, in the same transaction, and none of another's",
    checkEraseDropsAll,
  );
  it("leaves the words in no table of the company", checkNoPlaceLeft);
  it("leaves words of the file in no place of the import but the ones named here", checkEveryPlace);
  it("two people who erase at once both succeed, and a second time changes nothing", async () => {
    const id = await plant();
    const people = [await contact(e.w.A), await contact(e.w.A)];
    expect(await Promise.all(people.map((p) => erase(p)))).toEqual(["ok", "ok"]);
    const after = await runOf(id);
    expectOnlyCounts(after, KEPT);
    expect(await erase(await contact(e.w.A))).toBe("ok");
    expect((await runOf(id)).whole, "a second time changed the import").toBe(after.whole);
  });
  it("an import whose words are gone is undone whole", async () => {
    const t = richSheet();
    const id = await importFile(t);
    const left = () =>
      one<{ listings: number; units: number; fields: number }>(
        `select (select count(*)::int from listings where import_run_id = r.id) as listings,
                (select count(*)::int from company_pending_units p where p.retired_at is null and p.id::text in
                   (select u ->> 'id' from jsonb_array_elements(r.learned -> 'pendingUnits') u)) as units,
                (select count(*)::int from company_fields f where f.company_id = r.company_id and f.retired_at is null
                    and r.learned -> 'fieldCodes' ? f.code) as fields
           from import_runs r where r.id = $1`,
        [id],
      );
    expect(await left()).toEqual({ listings: 12, units: 12, fields: 1 });
    expect(await erase(await contact(e.w.A))).toBe("ok");
    expect(await undo(id)).toBe(200);
    expect(await left()).toEqual({ listings: 0, units: 0, fields: 0 });
  });
  it("what the import taught stays as it was, at the erasure and at the undo", checkLearnedStays);
  it("an erasure that goes back leaves the words", async () => {
    const id = await plant();
    const person = await contact(e.w.A);
    await asPerson(e.w, "TL", e.w.A, async (c) => {
      const { rows } = await c.query(
        "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
        [person],
      );
      expect(rows[0]).toEqual({ code: "ok" });
    });
    expect(await holdsText(id)).toBe(true);
  });
  it(
    "a half-written import takes no more rows, and can still be undone",
    checkHalfWrittenIsRefused,
  );
  it("the reading of old values goes past an import whose words are gone", async () => {
    const id = await plant({ unread: true });
    expect(await erase(await contact(e.w.A))).toBe("ok");
    expect((await runOf(id)).read).toBe(true);
    const summary = await rereadImportValues(e.w.db.owner, asImporter(e.w.pool));
    expect(summary).toMatchObject({ refused: 0, cellsRead: 0 });
  });
});

describe("30 days (AC-6)", () => {
  it("the days are 30", async () => {
    expect(await one("select app.import_text_keep() = interval '30 days' as ok")).toEqual({
      ok: true,
    });
  });
  it("opening an import clears the company's older ones, of anybody", checkExpiry);
  it("two people who open at once both succeed", async () => {
    const old = await plant({ days: 31 });
    const ids = await Promise.all([openFile(sheet(1)), openFile(sheet(1))]);
    expect(new Set(ids).size).toBe(2);
    expect(await holdsText(old)).toBe(false);
  });
  it("an old import not read yet keeps its words until it is", checkUnreadWaits);
  it("an import somebody is working on is left for the next time, and nobody waits", async () => {
    const held = await plant({ days: 50 });
    await asPerson(e.w, "TL", e.w.A, async (c) => {
      await c.query("select id from import_runs where id = $1 for update", [held]);
      await openFile(sheet(1));
      expect(await holdsText(held)).toBe(true);
    });
    await openFile(sheet(1));
    expect(await holdsText(held)).toBe(false);
  });
});

describe("the last batch sent again (AC-9)", () => {
  it("answers as before once the words are gone", async () => {
    const t = sheet(3);
    // The second row names the unit of the first: it is left out, and the answer says why.
    t.rows[2]![0] = t.rows[1]![0]!;
    const id = await importFile(t);
    const before = await sendBatch(t, id, 0, [0, 1, 2]);
    expect(before.status).toBe(200);
    expect(before.body["leftOut"]).toMatchObject([{ row: 2 }]);
    await e.w.db.owner.query("select app.forget_import_text($1, null)", [e.w.A]);
    expect(await holdsText(id)).toBe(false);
    expect(await sendBatch(t, id, 0, [0, 1, 2])).toEqual(before);
  });
});

describe("the last batch of a file with every kind of column, sent again (AC-9)", () => {
  it("answers as before once the words are gone", async () => {
    const t = richSheet();
    // One row names the unit of another, and one a unit that is listed already.
    const listed = sheet(1);
    await importFile(listed);
    t.rows[5]![0] = t.rows[4]![0]!;
    t.rows[7]![0] = listed.rows[0]![0]!;
    const id = await importFile(t);
    const all = t.rows.map((_, i) => i);
    const before = await sendBatch(t, id, 0, all);
    expect(before.status).toBe(200);
    expect(before.body["leftOut"]).toHaveLength(2);
    await e.w.db.owner.query("select app.forget_import_text($1, null)", [e.w.A]);
    expect(await placesInRun(id)).toEqual(PLACES_LEFT);
    expect(await sendBatch(t, id, 0, all)).toEqual(before);
  });
});

describe("make don-chu-goc (AC-7)", () => {
  it("counts every company, drops one, and a second run changes nothing", async () => {
    const a = await plant({ days: 60 });
    const waiting = await plant({ days: 60, unread: true });
    const b = await plant({ days: 60, company: e.w.B, by: e.w.id.TL });
    const dueOf = async (company: string) =>
      (await originalTextDue(e.w.db.owner)).find((c) => c.companyId === company);
    const due = (await dueOf(e.w.A))!;
    expect(due.due).toContain(a);
    expect(due.due).not.toContain(waiting);
    expect(due.unread).toBeGreaterThan(0);
    expect(due.person).toBe(e.w.id.TL);
    // Counting changes nothing.
    expect(await holdsText(a)).toBe(true);
    const runAs = asImporter(e.w.pool);
    expect(await dropOriginalText(runAs, e.w.A, due.person!, due.due)).toBe(due.due.length);
    expect(await holdsText(a)).toBe(false);
    expect(await holdsText(waiting)).toBe(true);
    expect(await holdsText(b), "another company was cleared").toBe(true);
    expect((await dueOf(e.w.A))!.due).toEqual([]);
    const still = await runOf(a);
    expect(await dropOriginalText(runAs, e.w.A, due.person!, due.due)).toBe(0);
    expect((await runOf(a)).whole).toBe(still.whole);
  });
});

describe("make don-chu-goc, the script itself (AC-7)", () => {
  const run = async (vars: Record<string, string>) => {
    const lines: string[] = [];
    // The counting reads as the owner, the dropping goes through the app's login, as on a real environment.
    const ownerUrl = e.w.db.url;
    const code = await donChuGoc("staging", {
      env: { MIGRATE_DATABASE_URL: ownerUrl, DATABASE_URL: e.w.db.appUrl, ...vars },
      out: (l: string) => lines.push(l),
    });
    return { code, last: lines.at(-1) };
  };
  it("over its two real connections: counts, drops one company, and says so when nothing is left", async () => {
    const a = await plant({ days: 60 });
    const b = await plant({ days: 60, company: e.w.B, by: e.w.id.TL });
    expect((await run({})).code).toBe(0);
    expect((await run({ SAN: "[Sàn A]" })).code).toBe(0);
    expect(await Promise.all([a, b].map(holdsText))).toEqual([true, true]);
    expect((await run({ SAN: "[Sàn", XOA: "1" })).code).toBe(1);
    expect(await holdsText(a)).toBe(true);
    const done = await run({ SAN: "[Sàn A]", XOA: "1" });
    expect(done.last).toMatch(
      /^don-chu-goc staging: XONG — đã xoá chữ gốc của \d+ lần nạp ở sàn \[Sàn A\]$/,
    );
    expect(done.code).toBe(0);
    expect(await Promise.all([a, b].map(holdsText))).toEqual([false, true]);
    // One that waits to be read still holds its words, and the answer says so; then nothing is left at all.
    await plant({ days: 60, unread: true });
    const waits = await run({ SAN: "[Sàn A]", XOA: "1" });
    expect(waits.code).toBe(0);
    expect(waits.last).toMatch(/không còn lần nạp nào bỏ được chữ; \d+ lần vẫn giữ chữ/);
    await e.w.db.owner.query("select app.forget_import_text($1, null)", [e.w.A]);
    expect(await run({ SAN: "[Sàn A]", XOA: "1" })).toEqual({
      code: 0,
      last: "don-chu-goc staging: XONG — sàn [Sàn A] không có chữ gốc quá hạn",
    });
  });
});

describe("who drops for the company (AC-7)", () => {
  it("never somebody locked out of it: their session would see no import and drop none", async () => {
    await plant({ days: 60 });
    const personOf = async () =>
      (await originalTextDue(e.w.db.owner)).find((c) => c.companyId === e.w.A)?.person;
    expect(await personOf()).toBe(e.w.id.TL);
    const lock = (locked: boolean) =>
      e.w.db.owner.query(
        `update company_members set locked_at = case when $3 then now() end, locked_by = case when $3 then $2::uuid end
          where company_id = $1 and user_id = $2`,
        [e.w.A, e.w.id.TL, locked],
      );
    await lock(true);
    try {
      expect(await personOf()).not.toBe(e.w.id.TL);
    } finally {
      await lock(false);
    }
  });
});

describe("who can drop what (AC-10)", () => {
  it("a session of A reaches nothing of B", checkOtherCompanyIsOut);
  it(
    "only who may undo every import: a list agent is refused, for their own import too",
    checkOnlyWhoMayDrop,
  );
  it("a session without a company or a person drops nothing", checkNoSession);
  it(
    "an import inside its days, or not read yet, is refused to a team lead as well",
    checkMarkNeedsDays,
  );
  it("a session whose search path points elsewhere changes nothing", checkForeignPath);
  it(
    "a list agent's change to their own import with the mark in it is refused whole",
    checkMarkInsideAChange,
  );
  it("nobody takes the mark off or writes the words back, a team lead neither", checkMarkStays);
  it(
    "nobody writes the mark on an import inside its days, takes it off, or opens an import with it",
    checkOnlyTheDatabaseMarks,
  );
  it(
    "the API role may call none of the six functions; one is privileged, and the role behind it reads no text",
    checkDoors,
  );
});

describe("the imports that were there before (AC-8)", () => {
  it("093 clears the undone and the old, and leaves the young and the unread", async () => {
    const kept = e;
    const w = await world(`xoa_chu_goc_cu_${process.pid}`, undefined, 92);
    e = { ...kept, w };
    try {
      const undone = await plant({ days: 2 });
      await w.db.owner.query(
        "update import_runs set status = 'undone', undone_at = now() where id = $1",
        [undone],
      );
      const old = await plant({ days: 31 });
      const young = await plant({ days: 29 });
      const unread = await plant({ days: 45, unread: true });
      const nothingToRead = await plant({ days: 45, nothingToRead: true });
      const all = [undone, old, young, unread, nothingToRead];
      for (const id of all) expect(await holdsText(id)).toBe(true);
      await w.db.owner.query(readFileSync(MIGRATION, "utf8"));
      const left = await Promise.all(all.map(holdsText));
      const RULE = [false, false, true, true, false];
      expect(left, "the old imports are not as the rule says").toEqual(RULE);
      expectOnlyCounts(await runOf(old), KEPT);
    } finally {
      e = kept;
      await dropWorld(w);
    }
  }, 180_000);
});

describe("time (AC-1)", () => {
  it("an undo of an import with 20,000 kept cells stays under a second for the words", async () => {
    const id = await plant();
    await e.w.db.owner.query(
      `update import_runs set kept = (select jsonb_agg(jsonb_build_object('row', i, 'header', 'Giá chốt', 'raw', $2::text, 'why',
         'close-field')) from generate_series(1, 20000) i) where id = $1`,
      [id, WORDS],
    );
    const at = performance.now();
    await e.w.db.owner.query(
      "update import_runs set status = 'undone', undone_at = now() where id = $1",
      [id],
    );
    const ms = performance.now() - at;
    console.log(`20,000 kept cells: ${ms.toFixed(0)} ms`);
    expect(ms).toBeLessThan(1000);
    expect((await runOf(id)).kept).toHaveLength(20_000);
  });
});

// ---------- broken copies: each measure above goes red with its pinned message ----------

async function red(pinned: string, breaking: string, mend: string, check: () => Promise<void>) {
  const o = e.w.db.owner;
  let message = "";
  await o.query(breaking);
  try {
    await check();
  } catch (err) {
    message = (err as Error).message;
  } finally {
    await o.query(mend);
  }
  console.log(`broken copy → ${message.split("\n")[0]}`);
  expect(message, "the broken copy stayed green").toContain(pinned);
}
/** `from` becomes `to` in the body of a function; its owner and rights stay, as `create or replace` keeps them. */
async function redIn(
  signature: string,
  from: string,
  to: string,
  pinned: string,
  check: () => Promise<void>,
) {
  const { d } = await one<{ d: string }>("select pg_get_functiondef($1::regprocedure) as d", [
    signature,
  ]);
  expect(d, `the break of ${signature} does not apply`).toContain(from);
  await red(pinned, d.replace(from, to), d, check);
}

describe("broken copies", () => {
  it("no trigger at the undo", () =>
    red(
      "the words of the file are still there",
      "alter table import_runs disable trigger import_runs_drops_text",
      "alter table import_runs enable trigger import_runs_drops_text",
      checkUndoDropsText,
    ));
  it("no trigger at the erasure", () =>
    red(
      "the words are still in the company",
      "alter table contacts disable trigger import_text_follows_erase",
      "alter table contacts enable trigger import_text_follows_erase",
      checkNoPlaceLeft,
    ));
  it("no trigger at the opening", () =>
    red(
      "31 days and still there",
      "alter table import_runs disable trigger import_text_expires",
      "alter table import_runs enable trigger import_text_expires",
      checkExpiry,
    ));
  // Without its rights the trigger may call none of the functions below, and nobody opens an import at all. Given those too, it
  // may not write the mark: a session that clears less than it should is told so, never quietly.
  it("the opening clears with the rights of who opens", async () => {
    const own = "alter function app.import_text_expires() security invoker";
    const privileged = "alter function app.import_text_expires() security definer";
    const below = `function app.import_text_keep(), app.import_text_due(uuid, timestamptz),
      app.forget_import_text(uuid, timestamptz)`;
    await red("server-error", own, privileged, checkExpiry);
    await red(
      "server-error",
      `${own}; grant execute on ${below} to quy_hang_app`,
      `${privileged}; revoke execute on ${below} from quy_hang_app`,
      checkExpiry,
    );
  });
  const DROP = "app.import_runs_drop_text()";
  it("what the file is about stays", () =>
    redIn(
      DROP,
      "new.contexts := '[]'::jsonb;",
      "",
      "the words of the file are still there",
      checkEraseDropsAll,
    ));
  it("the read value stays", () =>
    redIn(
      DROP,
      "'why', e -> 'why') order by i)",
      "'why', e -> 'why', 'value', e -> 'value') order by i)",
      "the words of the file are still there",
      checkEraseDropsAll,
    ));
  it("the whole cell goes instead of its words", () =>
    redIn(
      DROP,
      "jsonb_build_object('row', e -> 'row', 'header', e -> 'header', 'why', e -> 'why')",
      "'{}'::jsonb",
      "the count of the kept cells changed",
      checkEraseDropsAll,
    ));
  it("the values of a column kept as its own field stay", () =>
    redIn(
      DROP,
      "'options', '[]'::jsonb",
      "'options', e #> '{target,newField,options}'",
      "a place nobody listed still holds words of the file",
      checkEveryPlace,
    ));
  it("a fact with the spellings of the cells stays", () =>
    redIn(
      DROP,
      "'wholeRows')",
      "'wholeRows', 'spellingOf')",
      "a place nobody listed still holds words of the file",
      checkEveryPlace,
    ));
  it("what the import taught goes too", () =>
    redIn(
      DROP,
      "new.contexts := '[]'::jsonb;",
      "new.contexts := '[]'::jsonb; new.learned := '{}'::jsonb;",
      "what the import taught is gone",
      checkLearnedStays,
    ));
  it("anybody of the company may write the mark", () =>
    redIn(
      DROP,
      "current_user <> 'quy_hang_identity'",
      "false",
      "LA wrote the mark by hand",
      checkOnlyTheDatabaseMarks,
    ));
  it("the identity role reads the text", () =>
    red(
      "the identity role reads the text of the files",
      "grant select (kept) on import_runs to quy_hang_identity",
      "revoke select (kept) on import_runs from quy_hang_identity",
      checkDoors,
    ));
  it("every company is cleared", () =>
    redIn(
      "app.import_text_due(uuid, timestamptz)",
      "r.company_id = p_company",
      "true",
      "another company was cleared",
      checkExpiry,
    ));
  it("28 days", () =>
    redIn("app.import_text_keep()", "30 days", "28 days", "29 days and already gone", checkExpiry));
  it("32 days", () =>
    redIn("app.import_text_keep()", "30 days", "32 days", "31 days and still there", checkExpiry));
  it("an import not read yet is cleared", () =>
    redIn(
      "app.import_text_due(uuid, timestamptz)",
      "and r.file_values_read_at is not null",
      "",
      "the words went before they were read",
      checkUnreadWaits,
    ));
  it("who may undo only their own drops the text of theirs", () =>
    redIn(
      DROP,
      "app.allowed('undoImport') is distinct from 'company'",
      "app.allowed('undoImport') is null",
      "a list agent dropped the text of their own import",
      checkOnlyWhoMayDrop,
    ));
  it("the trigger asks nobody", () =>
    redIn(
      DROP,
      "app.allowed('undoImport') is distinct from 'company'",
      "false",
      "a list agent dropped the text of their own import",
      checkOnlyWhoMayDrop,
    ));
  it("the trigger counts 28 days", () =>
    redIn(
      DROP,
      "interval '30 days'",
      "interval '28 days'",
      "29 days and marked",
      checkMarkNeedsDays,
    ));
  it("the trigger counts 32 days", () =>
    redIn(
      DROP,
      "interval '30 days'",
      "interval '32 days'",
      "31 days and refused",
      checkMarkNeedsDays,
    ));
  it("the trigger does not wait for the reading", () =>
    redIn(
      DROP,
      " or old.file_values_read_at is null",
      "",
      "marked before it was read",
      checkMarkNeedsDays,
    ));
  it("the mark goes in with a change to one's own import", () =>
    redIn(
      DROP,
      "app.allowed('undoImport') is distinct from 'company'",
      "app.allowed('undoImport') is null",
      "the mark went in with a change",
      checkMarkInsideAChange,
    ));
  it("a mark that is there may be written over", () =>
    redIn(
      DROP,
      "old.text_dropped_at is not null",
      "false",
      "a team lead changed the mark",
      checkMarkStays,
    ));
  it("a write after the mark is not looked at", () => {
    const trigger = (when: string) =>
      `drop trigger import_runs_drops_text on import_runs;
       create trigger import_runs_drops_text before update on import_runs for each row
         when (${when}) execute function app.import_runs_drop_text()`;
    return red(
      "the words were written back",
      trigger("new.text_dropped_at is distinct from old.text_dropped_at or new.status = 'undone'"),
      trigger(
        "old.text_dropped_at is not null or new.text_dropped_at is not null or new.status = 'undone'",
      ),
      checkMarkStays,
    );
  });
  it("the wall between companies is down", () =>
    red(
      "a session of A reached the imports of B",
      "alter table import_runs disable row level security",
      "alter table import_runs enable row level security",
      checkOtherCompanyIsOut,
    ));
  it("the trigger's search path is the session's", () =>
    red(
      "a foreign search path changed what is dropped",
      "alter function app.import_runs_drop_text() reset search_path",
      "alter function app.import_runs_drop_text() set search_path = pg_catalog, pg_temp",
      checkForeignPath,
    ));
  it("the API role may drop any text at once", () =>
    red(
      "the API role may call a function of 093",
      "grant execute on function app.forget_import_text(uuid, timestamptz) to quy_hang_app",
      "revoke execute on function app.forget_import_text(uuid, timestamptz) from quy_hang_app",
      checkDoors,
    ));
  it("a half-written import keeps its columns", () =>
    redIn(
      DROP,
      "case when new.status = 'done' then",
      "case when true then",
      "rows were written without their words",
      checkHalfWrittenIsRefused,
    ));
});

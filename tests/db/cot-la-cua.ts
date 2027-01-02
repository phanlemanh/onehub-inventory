// The three doors of /api/v1/imports on this lane's Postgres, as the tests of row nap-tep-cot-la-cho-bam-giu call them: the
// real handlers, the identity door and withCompany, under the API role that does not own the tables. It names nothing that
// row added, so nap-tep-cot-la-loi-cu.db.test.ts runs on the code before it as well.
import { afterEach, expect } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import { openDoor } from "@/modules/identity/action-door";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import type { Choices, ColumnMatch, MarkedTable, Target } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

export const ORIGIN = "http://127.0.0.1:3495";
export const URL_ = `${ORIGIN}/api/v1/imports`;

export function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

export async function importWorld(suffix: string) {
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
export type Env = Awaited<ReturnType<typeof importWorld>>;
export interface Table {
  headers: string[];
  rows: string[][];
}

/** Codes of the sample catalog, so the rows become listings of catalog units. */
export const catalogCodes = async (e: Env, n: number) =>
  (
    await e.w.db.owner.query<{ value: string }>(
      `select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_'
        order by value limit $1`,
      [n],
    )
  ).rows.map((r) => r.value);

export async function preview(e: Env, who: Person, t: Table, choices: Choices) {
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
export async function open(e: Env, who: Person, t: Table, choices: Choices) {
  const p = await preview(e, who, t, choices);
  const expected = { ...p.m.counts, createCount: p.m.createCount };
  // A lead imports for an agent of the company; an agent for themselves.
  const agent = who === "TL" ? { listAgentUserId: e.w.id.LA } : {};
  const file = { fileName: "cot-la.xlsx", sheetName: null, expected, ...agent };
  const res = await e.h.open(req(URL_, "POST", { ...t, choices, ...file }, await e.cookie(who)));
  const said = (await res.json()) as { id?: string; error?: string };
  return { status: res.status, id: said.id ?? "", error: said.error, m: p.m };
}

/** The writing door: the one batch of a small file, with every cell of the new fields as the screen sends them. */
export async function write(
  e: Env,
  who: Person,
  id: string,
  t: Table,
  choices: Choices,
  m: MarkedTable,
) {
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
export async function apply(e: Env, who: Person, t: Table, choices: Choices) {
  const o = await open(e, who, t, choices);
  expect([o.status, o.error]).toEqual([201, undefined]);
  expect(await write(e, who, o.id, t, choices, o.m)).toMatchObject({ status: 200 });
  return o;
}

export const fieldsOf = async (e: Env, company = e.w.A) =>
  (
    await e.w.db.owner.query<{ code: string; name: string; kind: string; options: string[] }>(
      "select code, name, kind, options from company_fields where company_id = $1 and retired_at is null order by position",
      [company],
    )
  ).rows;
export const runsOf = async (e: Env) =>
  (
    await e.w.db.owner.query<{ id: string; columns: ColumnMatch[]; kept: { raw: string }[] }>(
      "select id::text, columns, kept from import_runs where company_id = $1 order by created_at",
      [e.w.A],
    )
  ).rows;
export const customOf = async (e: Env, runId: string) =>
  (
    await e.w.db.owner.query<{ custom_fields: Record<string, unknown> }>(
      "select custom_fields from listings where import_run_id::text = $1",
      [runId],
    )
  ).rows.map((r) => r.custom_fields);
export const addField = (e: Env, code: string, name: string, position = 0) =>
  e.w.db.owner.query(
    "insert into company_fields (company_id, code, name, kind, position) values ($1, $2, $3, 'text', $4)",
    [e.w.A, code, name, position],
  );
export const answer = (choices: Choices, index: number, target: Target): Choices => ({
  ...choices,
  columns: { ...choices.columns, [index]: { target } },
});
export const DROP = { skip: true } as const;
export const file = (codes: string[], header: string, cells: string[]): Table => ({
  headers: ["Mã căn", header],
  rows: codes.map((c, i) => [c, cells[i]!]),
});

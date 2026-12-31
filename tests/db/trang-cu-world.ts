// What the two database files of record trang-cu-khong-ghi-nham share: a browser signed in as X, calls through the real route
// files with a mark of choice, and how every table stands before and after.
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { expect, vi } from "vitest";

import { createAuthHandlers } from "@/modules/identity/http";
import { captureSender } from "@/modules/identity/sender";

import { API_ROOT } from "../support/cua-ghi";

import type { World } from "./bang-quyen-world";

const ORIGIN = "http://127.0.0.1:3487";
const MARK = "x-tab-owner";
/** The id of no row. */
export const NOBODY = "00000000-0000-4000-8000-0000000000fe";

type Handler = (req: Request, ctx: { params: Promise<object> }) => Promise<Response>;
export type Ids = Record<string, string>;
export type Json = Record<string, unknown>;
/** What a call sends: a body, a form made anew for every call, or nothing. */
export type Sends = Json | (() => FormData) | null;
export type Heard = { status: number; text: string; body: Json };
export type Standing = Record<string, string>;

export const sql = async <T extends object = Record<string, string>>(
  w: World,
  text: string,
  values: unknown[] = [],
): Promise<T[]> => (await w.db.owner.query<T>(text, values)).rows;

/** How every table stands: its rows, counted and hashed. The shared catalog has no write door and is left out. */
export async function standing(w: World): Promise<Standing> {
  const tables = await sql<{ t: string }>(
    w,
    `select format('%I.%I', schemaname, tablename) as t from pg_tables
      where schemaname in ('public', 'identity') and tablename not like 'catalog\\_%' order by 1`,
  );
  const each = tables.map(
    ({ t }) =>
      `select '${t}' as t, count(*) || ' ' || coalesce(md5(string_agg(x::text, E'\\n' order by x::text)), '-') as h from ${t} x`,
  );
  const rows = await sql<{ t: string; h: string }>(w, each.join(" union all "));
  return Object.fromEntries(rows.map(({ t, h }) => [t, h]));
}
export const changed = (a: Standing, b: Standing): string[] =>
  Object.keys(b).filter((t) => a[t] !== b[t]);

export interface Browser {
  /** One call of «METHOD route» or «METHOD route?query» through its route file, with `mark` or without one. */
  call(door: string, ids: Ids, sends: Sends, mark?: string): Promise<Heard>;
  /** Everything the server has printed since the sign-in. */
  printed: string[];
}

/** X signs in and works in `companyId`; from here on the routes read this lane's Postgres. */
export async function signedIn(w: World, companyId: string): Promise<Browser> {
  const sent = captureSender();
  const auth = createAuthHandlers(() => ({
    pool: w.pool,
    secret: "test-secret-trang-cu",
    sender: sent.sender,
  }));
  const ask = (path: string, method: string, body: Json, as?: string) =>
    new Request(`${ORIGIN}/api/v1/auth/${path}`, {
      method,
      headers: { "content-type": "application/json", ...(as ? { cookie: as } : {}) },
      body: JSON.stringify(body),
    });
  const email = w.email.X;
  await auth.requestCode(ask("code", "POST", { email }));
  const code = sent.sent.at(-1)!.text.match(/\b\d{6}\b/)![0];
  const res = await auth.verifyCode(ask("session", "POST", { email, code }));
  const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  const chosen = await auth.chooseCompany(ask("session/company", "PUT", { companyId }, cookie));
  expect(chosen.status).toBe(200);
  // The running server's own pool, read from the environment at the first call of a route.
  vi.stubEnv("DATABASE_URL", w.db.appUrl);
  for (const name of [
    "ANTHROPIC_API_KEY",
    "PHOTO_STORE_KEY",
    "LOGIN_CODE_OUTBOX",
    "RESEND_API_KEY",
  ])
    vi.stubEnv(name, "");
  const printed: string[] = [];
  for (const level of ["log", "info", "warn", "error"] as const)
    vi.spyOn(console, level).mockImplementation((...said: unknown[]) => {
      printed.push(said.map(String).join(" "));
    });
  return {
    printed,
    async call(door, ids, sends, mark) {
      const [method, address] = door.split(" ") as [string, string];
      const [route, query] = address.split("?") as [string, string | undefined];
      const url = pathToFileURL(join(process.cwd(), API_ROOT, route, "route.ts")).href;
      const handler = ((await import(/* @vite-ignore */ url)) as Record<string, Handler>)[method]!;
      const form = typeof sends === "function";
      const path = route.replace(/\[(\w+)\]/g, (_, name: string) => ids[name]!);
      const req = new Request(`${ORIGIN}/api/v1/${path}${query ? `?${query}` : ""}`, {
        method,
        headers: {
          cookie,
          ...(form ? {} : { "content-type": "application/json" }),
          ...(mark === undefined ? {} : { [MARK]: mark }),
        },
        ...(sends === null ? {} : { body: form ? sends() : JSON.stringify(sends) }),
      });
      const answer = await handler(req, { params: Promise.resolve(ids) });
      const text = await answer.text();
      return { status: answer.status, text, body: (text ? JSON.parse(text) : {}) as Json };
    },
  };
}

/** The marks of tabs drawn for somebody else than X in `here`, where `before` is the other company X works in. */
export const otherMarks = (w: World, here: string, before: string): Record<string, string> => ({
  "of the company before": `${w.id.X} ${before}`,
  "of the person before, same company": `${w.id.Y} ${here}`,
  "of the person before, other company": `${w.id.LA} ${before}`,
  empty: "",
  "without a company": w.id.X,
  "of a frame that knew of nobody": "nobody",
  "of no form": "x",
});

/** What no answer to a refused write and no line of the log may hold. */
export const secretsOf = (w: World): string[] => [
  ...["[Tên]", "[Sàn", "900 000", "900000"],
  ...[w.A, w.B, w.id.X, w.id.Y, w.id.LA],
];

/**
 * One write twice over: with every mark of another tab, which must be refused as `refusal` says with nothing changed, then with
 * `pass`, which must go through and, unless `noRow`, be seen to write. Says what went wrong instead of stopping, so that a
 * story whose refusals slip goes on to its end and is told whole.
 */
export async function refusedThenDone(
  w: World,
  browser: Browser,
  { door, ids, sends }: { door: string; ids: Ids; sends: Sends },
  marks: { others: Record<string, string>; pass: string | undefined },
  refusal: { status: number; text: string },
  { noRow = false } = {},
): Promise<{ failures: string[]; status: number; body: Json; wrote: string[] }> {
  const failures: string[] = [];
  const before = await standing(w);
  const quiet = browser.printed.length;
  let slipped: Json | undefined;
  for (const [whose, mark] of Object.entries(marks.others)) {
    const got = await browser.call(door, ids, sends, mark);
    if (got.status !== refusal.status)
      failures.push(`${door}: a mark ${whose} answered ${got.status}, not ${refusal.status}`);
    else if (got.text !== refusal.text)
      failures.push(`${door}: a refusal says more than it should: ${got.text}`);
    if (got.status < 300) slipped ??= got.body;
  }
  const after = await standing(w);
  if (changed(before, after).length)
    failures.push(`${door}: a refused write changed ${changed(before, after).join(", ")}`);
  const said = browser.printed.slice(quiet).join("\n");
  for (const secret of secretsOf(w))
    if (said.includes(secret)) failures.push(`${door}: the log of a refusal holds ${secret}`);
  const got = await browser.call(door, ids, sends, marks.pass);
  if (got.status >= 300 && !slipped)
    failures.push(`${door}: a mark that must pass answered ${got.status} ${got.text}`);
  const wrote = changed(after, await standing(w));
  if (!noRow && !slipped && !wrote.length)
    failures.push(`${door}: the control wrote nothing, so its refusal proves nothing`);
  return {
    failures,
    wrote,
    status: got.status,
    body: got.status < 300 ? got.body : (slipped ?? {}),
  };
}

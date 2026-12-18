// Speed samples at the write door and in the database (row 20a, _acceptance/cwv-nguoi-dung-that/evals.yaml E2, E3). People
// sign in through the real sign-in handlers of row 8 and post batches to the real write door of the metrics module,
// through the identity module's shared door; the database is this lane's Postgres. Each check returns its failures as
// pinned lines, so the same check runs on the real table (no failure) and on a broken copy (the pinned line).
import type pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import {
  createWebVitalsHandlers,
  WebVitalsBody,
  type WebVitalsDeps,
} from "@/modules/metrics/web-vitals-http";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { count } from "./helpers";

const ORIGIN = "http://127.0.0.1:3486";
const URL = `${ORIGIN}/api/v1/web-vitals`;

function req(url: string, method: string, body?: string, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body }),
  });
}

let w: World;
let deps: WebVitalsDeps;
let cookieOf: (who: Person, choose?: boolean) => Promise<string>;

beforeAll(async () => {
  w = await world("cwv_nguoi_dung_that");
  const code = captureSender();
  const login: LoginDeps = { pool: w.pool, secret: "test-secret-cwv", sender: code.sender };
  const auth = createAuthHandlers(() => login);
  deps = {
    door: (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  };
  const cookies = new Map<string, string>();
  cookieOf = async (who, choose = true) => {
    const key = `${who}:${choose}`;
    const have = cookies.get(key);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", JSON.stringify({ email })));
    const mail = [...code.sent].reverse().find((m) => m.email === email);
    const otp = mail?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", JSON.stringify({ email, code: otp })),
    );
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (choose && json.company?.id !== w.A) {
      const chosen = await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", JSON.stringify({ companyId: w.A }), c),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    cookies.set(key, c);
    return c;
  };
});
afterAll(async () => {
  await dropWorld(w);
});

const rows = () => count(w.db.owner, "select count(*) as n from web_vital_samples");
const OK = { metric: "LCP", value: 1200, screen: "inventory", formFactor: "desktop" };
const batch = (...samples: unknown[]) => JSON.stringify({ samples });

// ---- AC-2 ------------------------------------------------------------------------------------------------------------

const COLUMNS = ["company_id", "form_factor", "id", "metric", "recorded_at", "screen", "value"];

/** Columns of `table` that are not the seven written before the code. */
async function extraColumns(owner: pg.Client, table: string): Promise<string[]> {
  const got = (
    await owner.query<{ column_name: string }>(
      "select column_name from information_schema.columns where table_schema = 'public' and table_name = $1",
      [table],
    )
  ).rows.map((r) => r.column_name);
  const out = got.filter((c) => !COLUMNS.includes(c)).map((c) => `cot ngoai danh sach: ${c}`);
  const missing = COLUMNS.filter((c) => !got.includes(c)).map((c) => `thieu cot: ${c}`);
  return [...out, ...missing];
}

// The extra strings a browser should never get stored, written before the code.
const PRIVATE: [string, string][] = [
  ["ten", "[Tên]"],
  ["so dien thoai", "0900 000 011"],
  ["email", "ten-mau@example.test"],
  ["duong dan", "/inventory/00000000-0000-4000-8000-0000000a0001?q=x"],
  ["chu man", "Đổi giá căn S1.01"],
];

/** Every text of every column of `table` scanned for the private strings. */
async function privateLeaks(owner: pg.Client, table: string): Promise<string[]> {
  const all = (await owner.query<{ t: string }>(`select t::text from ${table} t`)).rows.map(
    (r) => r.t,
  );
  const out: string[] = [];
  for (const [kind, s] of PRIVATE)
    if (all.some((t) => t.includes(s))) out.push(`lo du lieu rieng: ${kind}`);
  return out;
}

describe("AC-2 — bản ghi không mang ai và không mang gì của màn", () => {
  it("the table has exactly the seven columns; a batch with extra fields is written without them", async () => {
    expect(await extraColumns(w.db.owner, "web_vital_samples")).toEqual([]);
    const h = createWebVitalsHandlers(deps);
    const extra = Object.fromEntries(PRIVATE.map(([k, v]) => [k.replace(" ", "_"), v]));
    const before = await rows();
    const r = await h.record(
      req(
        URL,
        "POST",
        JSON.stringify({ ...extra, samples: [{ ...OK, ...extra }] }),
        await cookieOf("LA"),
      ),
    );
    expect(r.status).toBe(204);
    expect(await rows()).toBe(before + 1);
    expect(await privateLeaks(w.db.owner, "web_vital_samples")).toEqual([]);
  });

  it("«[Tên] 0900 000 011» in the screen or the form factor is refused and writes nothing", async () => {
    const h = createWebVitalsHandlers(deps);
    for (const field of ["screen", "formFactor"]) {
      const before = await rows();
      const r = await h.record(
        req(URL, "POST", batch({ ...OK, [field]: "[Tên] 0900 000 011" }), await cookieOf("LA")),
      );
      expect(r.status, field).toBe(400);
      expect(await rows(), field).toBe(before);
    }
  });

  it("break: a copy of the table with a user_id column, and a row holding a phone number, are named", async () => {
    const o = w.db.owner;
    await o.query("create table pha_cwv (like web_vital_samples including all, user_id uuid)");
    await o.query(
      "insert into pha_cwv (company_id, metric, value, screen, form_factor) values ($1, 'LCP', 1, 'khac', 'phone')",
      [w.A],
    );
    await o.query("alter table pha_cwv drop constraint if exists pha_cwv_screen_check");
    await o.query("create table pha_cwv_text (note text)");
    await o.query("insert into pha_cwv_text values ('gọi 0900 000 011')");
    try {
      expect(await extraColumns(o, "pha_cwv")).toContain("cot ngoai danh sach: user_id");
      expect(await privateLeaks(o, "pha_cwv_text")).toContain("lo du lieu rieng: so dien thoai");
    } finally {
      await o.query("drop table pha_cwv, pha_cwv_text");
    }
  });
});

// ---- AC-3 ------------------------------------------------------------------------------------------------------------

// Written before the code: twelve rows, each with the status it must get; no row adds a sample.
const MATRIX: { name: string; who: "none" | "no-company" | Person; body: string; want: number }[] =
  [
    { name: "không phiên", who: "none", body: batch(OK), want: 401 },
    { name: "không sàn", who: "no-company", body: batch(OK), want: 401 },
    { name: "tên chỉ số lạ", who: "LA", body: batch(OK, { ...OK, metric: "TTFB" }), want: 400 },
    { name: "giá trị âm", who: "LA", body: batch(OK, { ...OK, value: -1 }), want: 400 },
    {
      name: "giá trị NaN hay vô cực",
      who: "LA",
      body: `{"samples":[${JSON.stringify(OK)},{"metric":"LCP","value":1e999,"screen":"inventory","formFactor":"desktop"}]}`,
      want: 400,
    },
    { name: "LCP 60001", who: "LA", body: batch(OK, { ...OK, value: 60_001 }), want: 400 },
    {
      name: "INP 60001",
      who: "LA",
      body: batch(OK, { ...OK, metric: "INP", value: 60_001 }),
      want: 400,
    },
    {
      name: "CLS 10.01",
      who: "LA",
      body: batch(OK, { ...OK, metric: "CLS", value: 10.01 }),
      want: 400,
    },
    { name: "mã màn lạ", who: "LA", body: batch(OK, { ...OK, screen: "admin" }), want: 400 },
    { name: "khổ máy lạ", who: "LA", body: batch(OK, { ...OK, formFactor: "watch" }), want: 400 },
    {
      name: "lô 11 số",
      who: "LA",
      body: batch(...Array.from({ length: 11 }, () => OK)),
      want: 400,
    },
    { name: "thân không phải JSON", who: "LA", body: "metric=LCP&value=1", want: 400 },
  ];

/** Posts every row of the matrix through `record`; returns a line per row that got another status or added a row. */
async function runMatrix(record: (r: Request) => Promise<Response>): Promise<string[]> {
  const out: string[] = [];
  for (const m of MATRIX) {
    const cookie =
      m.who === "none"
        ? undefined
        : m.who === "no-company"
          ? await cookieOf("X", false)
          : await cookieOf(m.who);
    const before = await rows();
    const r = await record(req(URL, "POST", m.body, cookie));
    if (r.status !== m.want) out.push(`${m.name}: ${r.status} thay vì ${m.want}`);
    if ((await rows()) !== before) out.push(`ghi mot phan lo: ${m.name}`);
  }
  return out;
}

describe("AC-3 — cửa từ chối mà không ghi", () => {
  it("twelve rows, twelve answers, no row added by any of them", async () => {
    expect(MATRIX).toHaveLength(12);
    const h = createWebVitalsHandlers(deps);
    expect(await runMatrix((r) => h.record(r))).toEqual([]);
  });

  it("break: a handler that writes each sample on its own before checking the next leaves rows — named", async () => {
    // The broken handler: valid samples go in one by one, outside one transaction, until a bad one stops it.
    const broken = async (r: Request): Promise<Response> => {
      const door = await deps.door(r, "recordWebVitals");
      if (typeof door === "string")
        return new Response(null, { status: door === "unauthenticated" ? 401 : 403 });
      let body: { samples?: unknown[] };
      try {
        body = JSON.parse(await r.text()) as { samples?: unknown[] };
      } catch {
        return new Response(null, { status: 400 });
      }
      for (const s of body.samples ?? []) {
        const one = WebVitalsBody.safeParse({ samples: [s] });
        if (!one.success) return new Response(null, { status: 400 });
        const x = one.data.samples[0]!;
        await withCompany(door.pool, door.ctx, (c: DbClient) =>
          c.query(
            "insert into web_vital_samples (company_id, metric, value, screen, form_factor) values ($1, $2, $3, $4, $5)",
            [door.ctx.companyId, x.metric, x.value, x.screen, x.formFactor],
          ),
        );
      }
      return new Response(null, { status: 204 });
    };
    const failures = await runMatrix(broken);
    expect(failures.some((f) => f.startsWith("ghi mot phan lo"))).toBe(true);
  });
});

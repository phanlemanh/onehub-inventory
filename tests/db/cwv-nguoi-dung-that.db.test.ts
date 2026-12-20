// Speed samples at the write door and in the database (row 20a, _acceptance/cwv-nguoi-dung-that/evals.yaml E2, E3). People
// sign in through the real sign-in handlers of row 8 and post batches to the real write door of the metrics module,
// through the identity module's shared door; the database is this lane's Postgres. Each check returns its failures as
// pinned lines, so the same check runs on the real table (no failure) and on a broken copy (the pinned line).
import pg from "pg";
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
import { count, laneVar } from "./helpers";

// @ts-expect-error — a plain ESM tool without types, like tools/deploy
import * as soDo from "../../tools/so-do/so-do.mjs";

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
  // One database per process: the acceptance run starts E2, E3, E6 and E7 on this file at the same time (S4 round 1).
  w = await world(`cwv_nguoi_dung_that_p${process.pid}`);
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

// ---- AC-6, AC-7 · `make so-do` reads the speed samples ---------------------------------------------------------------

type Sink = { write(s: string): void };
const soDoMain = soDo.main as (
  env: Record<string, string>,
  out: Sink,
  err: Sink,
) => Promise<number>;
const soDoPeriod = soDo.period as (a: { tu?: string; den?: string }) => unknown;
const readMeasures = soDo.readMeasures as (
  c: pg.ClientBase,
  p: unknown,
  sql?: string,
) => Promise<unknown[]>;
const soDoRender = soDo.render as (m: unknown[], p: unknown, json: boolean) => string;
const withReadOnly = soDo.withReadOnly as <T>(
  c: pg.ClientBase,
  fn: (c: pg.ClientBase) => Promise<T>,
) => Promise<T>;
const SQL_CWV = soDo.SQL_CWV as string;

const TU = "2026-11-17";
const DEN = "2026-11-30";
/** Inside the period. */
const T0 = new Date("2026-11-25T05:00:00Z");
/** 23:30 of DEN in Vietnam: counted. */
const LAST = new Date("2026-11-30T16:30:00Z");
/** 00:30 of the day after DEN in Vietnam: not counted. */
const AFTER = new Date("2026-11-30T17:30:00Z");
/** 23:30 of the day before TU in Vietnam: not counted. */
const BEFORE = new Date("2026-11-16T16:30:00Z");

async function soDoRun(extra: Record<string, string> = {}) {
  let out = "";
  let err = "";
  const code = await soDoMain(
    { DB: w.db.name, DB_PORT: laneVar("DB_PORT"), TU, DEN, ...extra },
    { write: (x) => void (out += x) },
    { write: (x) => void (err += x) },
  );
  return { code, out, err };
}

/** Posts one batch through the real write door as `who`, then dates its rows `at` (as the owner: the clock is the fixture). */
async function postAt(who: Person, into: "A" | "B", at: Date, samples: object[]) {
  const before = (
    await w.db.owner.query<{ id: string }>("select id::text as id from web_vital_samples")
  ).rows.map((r) => r.id);
  const h = createWebVitalsHandlers(deps);
  const cookie = into === "A" ? await cookieOf(who) : await cookieOf(who, false);
  const r = await h.record(req(URL, "POST", JSON.stringify({ samples }), cookie));
  if (r.status !== 204) throw new Error(`ghi số đo của ${who} trả ${r.status}`);
  await w.db.owner.query(
    "update web_vital_samples set recorded_at = $1 where not (id::text = any($2::text[]))",
    [at, before],
  );
}

const s = (metric: string, value: number, formFactor: string) => ({
  metric,
  value,
  screen: "inventory",
  formFactor,
});

/** The speed lines of one company's text block, from its LCP line to the end. */
function speedLines(out: string, name: string): string {
  const b = out
    .trimEnd()
    .split("\n\n")
    .find((x) => x.startsWith(`${name} · `));
  if (!b) throw new Error(`không có khối của ${name}`);
  const lines = b.split("\n");
  return lines.slice(lines.findIndex((l) => l.startsWith("  LCP p75"))).join("\n");
}

type V = [number | null, number];
type MetricAnswer = { all: V; phone: V; tablet: V; desktop: V };
const NONE: V = [null, 0];
const fmt = (key: string, [p75, n]: V) =>
  p75 === null
    ? `— · ${n} lần đo`
    : key === "cls"
      ? `${p75.toFixed(2).replace(".", ",")} · ${n} lần đo`
      : `${String(p75).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ms · ${n} lần đo`;

/** The speed lines the answer says the command prints. */
function expectedSpeed(a: Record<"lcp" | "inp" | "cls", MetricAnswer>): string {
  const label = { lcp: "LCP", inp: "INP", cls: "CLS" } as const;
  const ff = [
    ["phone", "điện thoại"],
    ["tablet", "máy tính bảng"],
    ["desktop", "máy tính"],
  ] as const;
  return (["lcp", "inp", "cls"] as const)
    .flatMap((k) => [
      `  ${`${label[k]} p75 (người dùng thật)`.padEnd(34, " ")}${fmt(k, a[k].all)}`,
      ...ff.map(([f, l]) => `    ${l.padEnd(32, " ")}${fmt(k, a[k][f])}`),
    ])
    .join("\n");
}

/** Whether the printed speed lines equal the answer; the message the eval pins when they do not. */
function sameCwv(got: string, want: string): string | null {
  return got === want ? null : `cwv lech dap an\n--- đáp án\n${want}\n--- lệnh in\n${got}`;
}

// The answer, written before the command: percentile_disc(0.75) is the first value whose rank reaches 75 %.
// A LCP [1000, 2000, 3000 at 23:30 of DEN, 4000, 5000] → 4000; phone [4000, 5000] → 5000; desktop [1000, 2000, 3000] → 3000.
// A INP desktop [100, 200, 300, 400] → 300 (an even count: percentile_cont would give 325). A CLS phone [0.01, 0.05, 0.2] → 0.2.
// B LCP desktop [1500]; no INP, no CLS. Outside the period: LCP 50000 at 00:30 after DEN, 40000 at 23:30 before TU.
const ANSWER_A = {
  lcp: { all: [4000, 5] as V, phone: [5000, 2] as V, tablet: NONE, desktop: [3000, 3] as V },
  inp: { all: [300, 4] as V, phone: NONE, tablet: NONE, desktop: [300, 4] as V },
  cls: { all: [0.2, 3] as V, phone: [0.2, 3] as V, tablet: NONE, desktop: NONE },
};
const ANSWER_B = {
  lcp: { all: [1500, 1] as V, phone: NONE, tablet: NONE, desktop: [1500, 1] as V },
  inp: { all: NONE, phone: NONE, tablet: NONE, desktop: NONE },
  cls: { all: NONE, phone: NONE, tablet: NONE, desktop: NONE },
};

describe("AC-6 — lệnh số đo in ba số theo sàn, đúng đáp án", () => {
  beforeAll(async () => {
    await postAt("LA", "A", T0, [
      s("LCP", 1000, "desktop"),
      s("LCP", 2000, "desktop"),
      s("LCP", 4000, "phone"),
      s("LCP", 5000, "phone"),
      s("INP", 100, "desktop"),
      s("INP", 200, "desktop"),
      s("INP", 300, "desktop"),
      s("INP", 400, "desktop"),
    ]);
    await postAt("TL", "A", T0, [
      s("CLS", 0.01, "phone"),
      s("CLS", 0.05, "phone"),
      s("CLS", 0.2, "phone"),
    ]);
    await postAt("LA", "A", LAST, [s("LCP", 3000, "desktop")]);
    await postAt("LA", "A", AFTER, [s("LCP", 50000, "desktop")]);
    await postAt("LA", "A", BEFORE, [s("LCP", 40000, "desktop")]);
    await postAt("Y", "B", T0, [s("LCP", 1500, "desktop")]);
  });

  it("text and JSON equal the answer for both companies, overall and per device width", async () => {
    const text = await soDoRun();
    expect(text.code).toBe(0);
    expect(sameCwv(speedLines(text.out, "[Sàn A]"), expectedSpeed(ANSWER_A))).toBeNull();
    expect(sameCwv(speedLines(text.out, "[Sàn B]"), expectedSpeed(ANSWER_B))).toBeNull();
    const json = JSON.parse((await soDoRun({ JSON: "1" })).out) as {
      san: {
        ten: string;
        cwv: Record<
          string,
          { p75: number | null; so_lan: number; theo_kho: Record<string, unknown> }
        >;
      }[];
    };
    const a = json.san.find((x) => x.ten === "[Sàn A]")!.cwv;
    expect(a["inp"]).toEqual({
      p75: 300,
      so_lan: 4,
      theo_kho: {
        phone: { p75: null, so_lan: 0 },
        tablet: { p75: null, so_lan: 0 },
        desktop: { p75: 300, so_lan: 4 },
      },
    });
    expect([a["lcp"]!.p75, a["lcp"]!.so_lan, a["cls"]!.p75]).toEqual([4000, 5, 0.2]);
    const b = json.san.find((x) => x.ten === "[Sàn B]")!.cwv;
    expect([b["inp"]!.p75, b["inp"]!.so_lan, b["cls"]!.p75, b["cls"]!.so_lan]).toEqual([
      null,
      0,
      null,
      0,
    ]);
  });

  it("red: an answer off by one unit, and p75 computed with percentile_cont, are both named «cwv lech dap an»", async () => {
    const text = (await soDoRun()).out;
    const off = { ...ANSWER_A, inp: { ...ANSWER_A.inp, all: [301, 4] as V } };
    expect(sameCwv(speedLines(text, "[Sàn A]"), expectedSpeed(off))).toMatch(/^cwv lech dap an/);
    const c = new pg.Client({ connectionString: w.db.url });
    await c.connect();
    try {
      const p = soDoPeriod({ tu: TU, den: DEN });
      const cont = SQL_CWV.replace("percentile_disc", "percentile_cont");
      expect(cont).not.toBe(SQL_CWV);
      const m = await withReadOnly(c, (t) => readMeasures(t, p, cont));
      const got = speedLines(soDoRender(m, p, false), "[Sàn A]");
      expect(got).toContain("325 ms · 4 lần đo");
      expect(sameCwv(got, expectedSpeed(ANSWER_A))).toMatch(/^cwv lech dap an/);
    } finally {
      await c.end();
    }
  });

  it("a sample added to B leaves A's block the same, byte for byte", async () => {
    const before = await soDoRun();
    const blockOf = (out: string, name: string) =>
      out
        .trimEnd()
        .split("\n\n")
        .find((x) => x.startsWith(`${name} · `));
    await postAt("Y", "B", T0, [s("INP", 250, "phone")]);
    const after = await soDoRun();
    expect(blockOf(after.out, "[Sàn A]")).toBe(blockOf(before.out, "[Sàn A]"));
    expect(blockOf(after.out, "[Sàn B]")).not.toBe(blockOf(before.out, "[Sàn B]"));
    expect(speedLines(after.out, "[Sàn B]")).toContain(
      `  ${"INP p75 (người dùng thật)".padEnd(34, " ")}250 ms · 1 lần đo`,
    );
  });
});

/** Row count and content hash of every table outside the system schemas (as in row 20's test). */
async function snapshot(c: pg.ClientBase): Promise<Map<string, string>> {
  const tables = (
    await c.query<{ t: string }>(
      `select format('%I.%I', schemaname, tablename) as t from pg_tables
        where schemaname not in ('pg_catalog', 'information_schema') order by 1`,
    )
  ).rows.map((r) => r.t);
  const out = new Map<string, string>();
  for (const t of tables) {
    const r = await c.query<{ n: string; h: string | null }>(
      `select count(*)::text as n, md5(coalesce(string_agg(x::text, '|' order by x::text), '')) as h from ${t} x`,
    );
    out.set(t, `${r.rows[0]!.n}:${r.rows[0]!.h}`);
  }
  return out;
}

function changed(before: Map<string, string>, after: Map<string, string>): string[] {
  return [...after.keys()]
    .filter((t) => before.get(t) !== after.get(t))
    .map((t) => `bang doi sau lenh: ${t}`);
}

describe("AC-7 — lệnh vẫn chỉ đọc và chỉ in số", () => {
  it("every table, web_vital_samples included, is the same after the command; the output holds nothing private", async () => {
    // Run on its own (E7 picks this case alone), the earlier cases have written nothing: give the table rows of its own
    // through the write door, so «the same after the command» is measured on a table that holds samples.
    if ((await count(w.db.owner, "select count(*) as n from web_vital_samples")) === 0)
      await postAt("LA", "A", T0, [s("LCP", 2000, "phone"), s("CLS", 0.1, "desktop")]);
    expect(await count(w.db.owner, "select count(*) as n from web_vital_samples")).toBeGreaterThan(
      0,
    );
    const c = new pg.Client({ connectionString: w.db.url });
    await c.connect();
    try {
      const before = await snapshot(c);
      const text = await soDoRun();
      const json = await soDoRun({ JSON: "1" });
      expect([text.code, json.code]).toEqual([0, 0]);
      expect(changed(before, await snapshot(c))).toEqual([]);

      const PRIV: Record<string, string[]> = {
        "tên người": (
          await w.db.owner.query<{ name: string }>("select name from identity.users")
        ).rows.map((r) => r.name),
        email: Object.values(w.email),
        "số điện thoại": ["0900 000 011"],
        "đường dẫn": ["/inventory/", "?q="],
      };
      const leaks = (out: string) =>
        Object.entries(PRIV).flatMap(([kind, list]) =>
          list.filter((x) => out.includes(x)).map(() => `lo du lieu rieng: ${kind}`),
        );
      expect(leaks(text.out + json.out)).toEqual([]);
      // Red: a private string pasted into the output is named by kind.
      expect(leaks(`${text.out}\n${PRIV["email"]![0]}`)).toEqual(["lo du lieu rieng: email"]);

      // Red: an insert outside the read-only transaction changes the hash, and the comparison names the table.
      await c.query("begin");
      await c.query(
        "insert into web_vital_samples (company_id, metric, value, screen, form_factor) values ($1, 'LCP', 1, 'khac', 'phone')",
        [w.A],
      );
      expect(changed(before, await snapshot(c))).toEqual([
        "bang doi sau lenh: public.web_vital_samples",
      ]);
      await c.query("rollback");
    } finally {
      await c.end();
    }
  });
});

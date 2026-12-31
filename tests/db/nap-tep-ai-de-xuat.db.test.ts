// E4 of row NT-E (nap-tep-ai-de-xuat) on this lane's Postgres: POST /api/v1/imports/suggest through the real handlers,
// the identity door and withCompany under the API role, with a fake Claude client. (a) who may ask, (b) the server picks
// the columns, (c) every failure answers an empty list, (d) one log line with no content of the file, (e) a confirmed
// suggestion is learned by the import template and the next file of that shape makes no call, (f) the guard on the
// real company layer, (h) a sheet without its header row makes no call. Each block carries its positive control.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import pg from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { LLMClient } from "@/ai/llm";
import { LLMRefusedError } from "@/ai/llm";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { sampleCatalog } from "@/modules/catalog";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import {
  matchColumns,
  NO_CHOICES,
  targetOf,
  type Choices,
  type Suggestion,
} from "@/modules/imports";
import { columnsToAsk, defaultAskDeps, type AskDeps, type AskLog } from "@/modules/imports/suggest";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import {
  createPool,
  withCompany,
  type DbClient,
  type DbPool,
} from "@/modules/identity/with-company";
import { TAKE_CALL_SQL, takeCall } from "@/modules/imports/call-days";

import { EMPTY_LAYER } from "../../evals/nap-tep-ai/ban-lam";
import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";
import { tempDir } from "../support/temp-dir";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3486";
const URL_ = `${ORIGIN}/api/v1/imports`;
function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

type Answer = (asked: number[], signal: AbortSignal) => Promise<unknown>;

/** A fake Claude client: records every request whole, and its indexes, and answers through `answer`. */
function fakeClaude(answer: Answer) {
  const asked: number[][] = [];
  const bodies: Record<string, unknown>[] = [];
  const client = {
    messages: {
      parse: async (
        params: { messages: { content: string }[] },
        options: { signal: AbortSignal },
      ) => {
        const body = JSON.parse(params.messages[0]!.content) as { columns: { index: number }[] };
        const indexes = body.columns.map((c) => c.index);
        asked.push(indexes);
        bodies.push(body);
        return answer(indexes, options.signal);
      },
    },
  } as unknown as LLMClient;
  return { client, asked, bodies };
}

const parsed = (columns: unknown[]) =>
  Promise.resolve({
    stop_reason: "end_turn",
    usage: { input_tokens: 90, output_tokens: 20 },
    parsed_output: { columns },
  });

async function suggestWorld(
  suffix: string,
  answer: Answer,
  client: "fake" | "none" = "fake",
  over: Partial<AskDeps> = {},
) {
  const w = await world(`nap_tep_ai_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const codes = (
    await w.db.owner.query<{ value: string }>(
      "select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by value limit 6",
    )
  ).rows.map((r) => r.value);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-nap-tep-ai", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const fake = fakeClaude(answer);
  const logs: AskLog[] = [];
  const ask: AskDeps = {
    client: () => (client === "fake" ? fake.client : null),
    log: (line) => logs.push(line),
    timeoutMs: 50,
    ...over,
  };
  const h = keepingAll(createImportsHandlers({ door, withCompany, ask }));
  /** The same handlers over another pool, as a second server of the product runs them. */
  const handlersOn = (pool: DbPool) =>
    keepingAll(
      createImportsHandlers({
        door: (r, action) => openDoor(() => pool, tokenFrom(r), action),
        withCompany,
        ask,
      }),
    );
  const cookies = new Map<string, string>();
  const cookie = async (who: Person, company = w.A): Promise<string> => {
    const key = `${who} ${company}`;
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
  return { w, h, handlersOn, cookie, codes, fake, logs };
}
type Env = Awaited<ReturnType<typeof suggestWorld>>;

// Column 3 is left as a header hint, 4 and 5 as new fields; 0–2 the tiers settle (2 by the company's own choice).
const HEADERS = ["Mã căn", "Block", "Giá chào", "Hướng BC", "Phí QL", "View"];
// Each view twice: a list is offered only when its values repeat.
const rowsOf = (codes: string[]) => [
  [codes[0]!, "[MAU] Toà", "4,65 tỷ", "Đông", "15000", "Hồ"],
  [codes[1]!, "[MAU] Toà", "3900000000", "Tây", "12000", "Phố"],
  [codes[2]!, "[MAU] Toà", "4,2 tỷ", "Đông", "18000", "Hồ"],
  [codes[3]!, "[MAU] Toà", "4,9 tỷ", "Tây", "14000", "Phố"],
];
const BASE: Choices = {
  ...NO_CHOICES,
  columns: { 1: { target: { standard: "Unit.buildingName" } } },
};
const ASKED = [3, 4, 5];
const ANSWER = [
  { index: 3, meaning: { standard: "Unit.directionFaces" }, reason: "Hướng ban công." },
  {
    index: 4,
    meaning: { custom: { name: "Phí quản lý", kind: "number" } },
    reason: "Số tiền mỗi tháng.",
  },
  {
    index: 5,
    meaning: {
      // A short list with a mark, as a model that saw only masked examples writes it: the field gets the file's words.
      custom: { name: "View căn", kind: "single_select", options: ["Hồ", "[chữ]"] },
    },
    reason: "Cảnh nhìn ra.",
  },
];

async function suggest(e: Env, who: Person, body: Record<string, unknown>) {
  const res = await e.h.suggest(req(`${URL_}/suggest`, "POST", body, await e.cookie(who)));
  return {
    status: res.status,
    body: (await res.json()) as { suggestions?: Suggestion[]; error?: string },
  };
}
const fileBody = (e: Env, choices: Choices = BASE) => ({
  headers: HEADERS,
  rows: rowsOf(e.codes),
  choices,
});

describe("NT-E E4 — POST /api/v1/imports/suggest", () => {
  it("(a) a role that imports asks; a role that does not gets 403 and Claude is never called (break pinned)", async () => {
    const e = await suggestWorld("quyen", () => parsed(ANSWER));
    for (const who of ["LA", "TL"] as const) {
      const r = await suggest(e, who, fileBody(e));
      expect([who, r.status, r.body.suggestions?.map((s) => s.index)]).toEqual([who, 200, ASKED]);
    }
    const before = e.fake.asked.length;
    for (const who of ["BA", "CA"] as const) {
      const r = await suggest(e, who, fileBody(e));
      expect([who, r.status]).toEqual([who, 403]);
    }
    expect(e.fake.asked.length).toBe(before);
  });

  it("(b) the server picks the columns: a client list is refused, and the request carries the columns the tiers left open", async () => {
    const e = await suggestWorld("cot", () => parsed(ANSWER));
    const extra = await suggest(e, "LA", { ...fileBody(e), columns: [0, 1, 2] });
    expect(extra.status).toBe(400);
    expect(e.fake.asked).toEqual([]);
    await suggest(e, "LA", fileBody(e));
    expect(e.fake.asked).toEqual([ASKED]);
    expect(
      e.fake.bodies.map((b) => Object.keys(b)),
      "the request is {columns} and nothing else",
    ).toEqual([["columns"]]);
    // Control: once the person chose column 4, the server no longer asks about it.
    await suggest(
      e,
      "LA",
      fileBody(e, { ...BASE, columns: { ...BASE.columns, 4: { target: { skip: true } } } }),
    );
    expect(e.fake.asked.at(-1)).toEqual([3, 5]);
    // The fake still answers for column 4, with a meaning that is kept when the column is asked about (case (a)).
    const left = await suggest(
      e,
      "LA",
      fileBody(e, { ...BASE, columns: { ...BASE.columns, 4: { target: { skip: true } } } }),
    );
    expect(left.body.suggestions?.map((s) => s.index)).toEqual([3, 5]);
  });

  it("(c) a refusal, a network error, a hang, a bad shape and no key each answer 200 with an empty list", async () => {
    const failures: [AskLog["outcome"] | "no-call", Answer][] = [
      ["refused", () => Promise.reject(new LLMRefusedError("no"))],
      ["error", () => Promise.reject(new Error("ECONNRESET"))],
      [
        "timeout",
        (_i, signal) =>
          new Promise((_r, reject) =>
            signal.addEventListener("abort", () => reject(signal.reason)),
          ),
      ],
      ["invalid", () => Promise.resolve({ stop_reason: "end_turn", parsed_output: null })],
    ];
    for (const [outcome, answer] of failures) {
      const e = await suggestWorld(`hong_${outcome}`, answer);
      const r = await suggest(e, "LA", fileBody(e));
      expect([outcome, r.status, r.body]).toEqual([outcome, 200, { suggestions: [] }]);
      expect(e.logs.map((l) => l.outcome)).toEqual([outcome]);
    }
    const none = await suggestWorld("khong_khoa", () => parsed(ANSWER), "none");
    const r = await suggest(none, "LA", fileBody(none));
    expect([r.status, r.body, none.logs]).toEqual([200, { suggestions: [] }, []]);
  });

  it("(d) one log line per call, with counts and timing and nothing of the file", async () => {
    const e = await suggestWorld("nhat_ky", () => parsed(ANSWER));
    await suggest(e, "LA", fileBody(e));
    expect(e.logs).toHaveLength(1);
    const line = e.logs[0]!;
    expect(Object.keys(line).sort()).toEqual([
      "inputTokens",
      "kept",
      "ms",
      "outcome",
      "outputTokens",
      "sent",
    ]);
    expect([line.outcome, line.sent, line.kept, line.inputTokens, line.outputTokens]).toEqual([
      "ok",
      3,
      3,
      90,
      20,
    ]);
    const text = JSON.stringify(e.logs);
    const said = ANSWER.flatMap((x) => [x.reason, x.meaning.custom?.name ?? ""]).filter(Boolean);
    for (const piece of [...HEADERS, ...rowsOf(e.codes).flat(), ...said])
      expect([piece, text.includes(piece)]).toEqual([piece, false]);
    // A file with no open column makes no call and writes no line.
    const settled: Choices = {
      ...BASE,
      columns: {
        ...BASE.columns,
        3: { target: { skip: true } },
        4: { target: { skip: true } },
        5: { target: { skip: true } },
      },
    };
    await suggest(e, "LA", fileBody(e, settled));
    expect([e.fake.asked.length, e.logs.length]).toEqual([1, 1]);
  });

  it("(e) the confirmed suggestions are learned by the import template, and the next file of that shape makes no call", async () => {
    const e = await suggestWorld("hoc", () => parsed(ANSWER));
    const got = (await suggest(e, "LA", fileBody(e))).body.suggestions!;
    const choices: Choices = {
      ...BASE,
      columns: {
        ...BASE.columns,
        ...Object.fromEntries(got.map((s) => [s.index, { target: targetOf(s.meaning) }])),
      },
    };
    const rows = rowsOf(e.codes);
    const cookie = await e.cookie("LA");
    const p = (await (
      await e.h.preview(req(`${URL_}/preview`, "POST", { headers: HEADERS, rows, choices }, cookie))
    ).json()) as {
      counts: Record<string, number>;
      createCount: number;
    };
    const open = await e.h.open(
      req(
        URL_,
        "POST",
        {
          headers: HEADERS,
          rows,
          choices,
          fileName: "bang-hang.xlsx",
          sheetName: "Sheet1",
          expected: { ...p.counts, createCount: p.createCount },
        },
        cookie,
      ),
    );
    expect(open.status).toBe(201);
    const { id } = (await open.json()) as { id: string };
    const batch = await e.h.batch(
      req(
        `${URL_}/${id}/batches`,
        "POST",
        { headers: HEADERS, rows, choices, batchNo: 0, rowOffset: 0, last: true },
        cookie,
      ),
      id,
    );
    expect(batch.status).toBe(200);
    const template = (
      await e.w.db.owner.query<{
        columns: ({ standard: string } | { custom: string } | { skip: true })[];
      }>(
        "select columns from company_import_templates where company_id = $1 and retired_at is null",
        [e.w.A],
      )
    ).rows;
    expect(template).toHaveLength(1);
    const cols = template[0]!.columns;
    expect(cols[3]).toEqual({ standard: "Unit.directionFaces" });
    const fields = (
      await e.w.db.owner.query<{ code: string; name: string; kind: string; options: string[] }>(
        "select code, name, kind, options from company_fields where company_id = $1 order by name",
        [e.w.A],
      )
    ).rows;
    expect(fields.map((f) => [f.name, f.kind, f.options])).toEqual([
      ["Phí quản lý", "number", []],
      ["View căn", "single_select", ["Hồ", "Phố"]],
    ]);
    expect([cols[4], cols[5]]).toEqual(fields.map((f) => ({ custom: f.code })));
    // The next file of the same shape: the template answers every column, so the screen has nothing to ask.
    const calls = e.fake.asked.length;
    const again = (await (
      await e.h.preview(
        req(`${URL_}/preview`, "POST", { headers: HEADERS, rows, choices: NO_CHOICES }, cookie),
      )
    ).json()) as {
      columns: { why: string }[];
    };
    expect(again.columns.slice(3).map((c) => c.why)).toEqual(["template", "template", "template"]);
    const r = await suggest(e, "LA", fileBody(e, NO_CHOICES));
    expect([r.body.suggestions, e.fake.asked.length]).toEqual([[], calls]);
  });

  it("(f) on the real company layer the guard drops the 21st custom field, a taken name and a held standard field; 19 fields keep it", async () => {
    const headers = HEADERS.slice(0, 5);
    const body = (e: Env) => ({
      headers,
      rows: rowsOf(e.codes).map((r) => r.slice(0, 5)),
      choices: BASE,
    });
    const answer = () =>
      parsed([
        {
          index: 3,
          meaning: { custom: { name: "hướng phụ", kind: "text" } },
          reason: "Hướng thứ hai.",
        },
        {
          index: 4,
          meaning: { custom: { name: "Phí quản lý", kind: "number" } },
          reason: "Số tiền mỗi tháng.",
        },
        { index: 3, meaning: { standard: "Listing.listPrice" }, reason: "Giá." },
      ]);
    const seed = async (e: Env, n: number) => {
      const names = ["Hướng phụ", ...Array.from({ length: n - 1 }, (_, i) => `Trường ${i + 1}`)];
      for (const [i, name] of names.entries())
        await e.w.db.owner.query(
          "insert into company_fields (company_id, code, name, kind, position) values ($1, $2, $3, 'text', $4)",
          [e.w.A, `f_${i}`, name, i],
        );
    };
    const full = await suggestWorld("rao_20", answer);
    await seed(full, 20);
    expect((await suggest(full, "LA", body(full))).body.suggestions).toEqual([]);
    const room = await suggestWorld("rao_19", answer);
    await seed(room, 19);
    expect((await suggest(room, "LA", body(room))).body.suggestions?.map((s) => s.index)).toEqual([
      4,
    ]);
  });

  it("(i) a pressed single choice goes through every door of the import, with spaces, a line break and marks written apart; one too long is never offered", async () => {
    const headers = HEADERS.slice(0, 5).concat("Loại x");
    const long = "nhìn ra hồ điều hoà và công viên phía tây";
    const answer = () =>
      parsed([
        {
          index: 5,
          meaning: { custom: { name: "Hướng nhìn", kind: "single_select", options: ["[chữ]"] } },
          reason: "Cảnh nhìn ra.",
        },
      ]);
    // Two units of each view, as a list asks.
    const tableOf = (e: Env, values: string[]) =>
      [...values, ...values].map((v, i) => [
        e.codes[i]!,
        "[MAU] Toà",
        `${4 + i},5 tỷ`,
        "Đông",
        `${12 + i}000`,
        v,
      ]);
    const e = await suggestWorld("lua_chon", answer);
    // 40 characters, letters written apart from their marks, spaces at both ends, a break inside.
    const values = [long.slice(0, 40), "  Phố  ", "Sân\nvườn".normalize("NFD")];
    const rows = tableOf(e, values);
    const cookie = await e.cookie("LA");
    const got = (await suggest(e, "LA", { headers, rows, choices: BASE })).body.suggestions!;
    expect(got.map((s) => s.index)).toEqual([5]);
    const choices: Choices = {
      ...BASE,
      columns: { ...BASE.columns, 5: { target: targetOf(got[0]!.meaning) } },
    };
    const table = { headers, rows, choices };
    const preview = await e.h.preview(req(`${URL_}/preview`, "POST", table, cookie));
    expect(preview.status).toBe(200);
    const p = (await preview.json()) as { counts: Record<string, number>; createCount: number };
    const open = await e.h.open(
      req(
        URL_,
        "POST",
        {
          ...table,
          fileName: "bang-hang.xlsx",
          sheetName: "Sheet1",
          expected: { ...p.counts, createCount: p.createCount },
        },
        cookie,
      ),
    );
    expect(open.status).toBe(201);
    const { id } = (await open.json()) as { id: string };
    // As the screen sends it: the last batch carries the cells of the fields the import creates.
    const allNewFieldCells = Object.fromEntries(
      rows.flatMap((r, i) => [4, 5].map((c) => [`${i}:${c}`, r[c]!])),
    );
    const last = { ...table, batchNo: 0, rowOffset: 0, last: true, allNewFieldCells };
    const batch = await e.h.batch(req(`${URL_}/${id}/batches`, "POST", last, cookie), id);
    expect(batch.status).toBe(200);
    const want = values.map((v) => v.trim());
    const field = (
      await e.w.db.owner.query<{ code: string; options: string[] }>(
        "select code, options from company_fields where company_id = $1 and name = 'Hướng nhìn'",
        [e.w.A],
      )
    ).rows;
    expect(field.map((f) => f.options)).toEqual([want]);
    const kept = (
      await e.w.db.owner.query<{ v: string }>(
        "select custom_fields->>$2 as v from listings where company_id = $1 and custom_fields ? $2",
        [e.w.A, field[0]!.code],
      )
    ).rows.map((r) => r.v);
    expect(kept.toSorted()).toEqual([...want, ...want].toSorted());

    const tooLong = await suggest(e, "LA", {
      headers,
      rows: tableOf(e, [long, "Phố", "Sân"]),
      choices: BASE,
    });
    expect([long.length, tooLong.status, tooLong.body]).toEqual([41, 200, { suggestions: [] }]);
  });

  it("(h) a sheet without its header row answers 200 with an empty list and Claude is never called; with it, one call", async () => {
    const e = await suggestWorld("tieu_de", () => parsed(ANSWER));
    const rows = [...rowsOf(e.codes), [e.codes[4]!, "[MAU] Toà", "5 tỷ", "Nam", "21000", "Hồ"]];
    const [first, ...rest] = rows;
    // Without the header rule this table has columns to ask about: the empty answer is the rule's, not an empty table's.
    // The person says which column is the unit code, as the screen asks when no header names it.
    const choices: Choices = {
      ...BASE,
      columns: { ...BASE.columns, 0: { target: { standard: "unitCode" } } },
    };
    const open = columnsToAsk(matchColumns(first!, EMPTY_LAYER, choices, rest), rest);
    expect(open.length).toBeGreaterThan(0);
    const beheaded = await suggest(e, "LA", { headers: first, rows: rest, choices });
    expect([beheaded.status, beheaded.body]).toEqual([200, { suggestions: [] }]);
    expect([e.fake.asked, e.logs]).toEqual([[], []]);
    const whole = await suggest(e, "LA", { headers: HEADERS, rows, choices });
    expect([whole.status, whole.body.suggestions?.map((s) => s.index)]).toEqual([200, ASKED]);
    expect(e.fake.asked).toEqual([ASKED]);
  });

  it("reads the suggestion file only outside production, and no key means no client", () => {
    const dir = tempDir("nap-tep-ai-");
    const path = join(dir, "de-xuat.json");
    writeFileSync(path, JSON.stringify(ANSWER));
    expect(defaultAskDeps({ NODE_ENV: "production", NAP_TEP_AI_GIA: path }).client()).toBeNull();
    expect(
      defaultAskDeps({ NODE_ENV: "development", NAP_TEP_AI_GIA: path }).client(),
    ).not.toBeNull();
    expect(defaultAskDeps({ NODE_ENV: "development" }).client()).toBeNull();
    expect(defaultAskDeps({ NODE_ENV: "production" }).timeoutMs).toBe(20_000);
  });
});

// Row NT-K (nap-tep-ai-gioi-han-goi), E2: a company makes so many calls a day, counted in the database before each call.
describe("NT-K E2 — the calls of a company in one day", () => {
  const good: Answer = () => parsed(ANSWER);
  const NOON = new Date("2026-12-17T05:00:00Z");
  const before = new Date("2026-12-17T16:59:59Z");
  const midnight = new Date("2026-12-17T17:00:00Z");

  const daysOf = async (e: Env, company = e.w.A) =>
    (
      await e.w.db.owner.query<{ day: string; calls: number }>(
        "select day::text as day, calls from import_ai_call_days where company_id = $1 order by day",
        [company],
      )
    ).rows.map((r) => [r.day, r.calls]);
  const used = (e: Env, calls: number, day = "2026-12-17") =>
    e.w.db.owner.query(
      "insert into import_ai_call_days (company_id, day, calls) values ($1, $2, $3)",
      [e.w.A, day, calls],
    );
  const times = async (n: number, ask: () => Promise<{ status: number }>) => {
    const out: number[] = [];
    for (let i = 0; i < n; i += 1) out.push((await ask()).status);
    return out;
  };

  it("answers three calls, refuses the fourth without calling Claude, and leaves another company its own calls", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const e = await suggestWorld("tran", good, "fake", { callsPerDay: 3, now: () => NOON });
    expect(await times(3, () => suggest(e, "LA", fileBody(e)))).toEqual([200, 200, 200]);
    // Another member of the company spends from the same count.
    expect(await suggest(e, "TL", fileBody(e))).toEqual({
      status: 429,
      body: { error: "rate-limited" },
    });
    expect(e.fake.asked).toHaveLength(3);
    expect(await daysOf(e)).toEqual([["2026-12-17", 3]]);
    // A spent day is no fault of the server: nothing is written to its error log.
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();

    await e.w.db.owner.query(
      "update company_members set roles = '{CompanyAdmin,ListAgent}' where company_id = $1 and user_id = $2",
      [e.w.B, e.w.id.Y],
    );
    const other = await e.h.suggest(
      req(`${URL_}/suggest`, "POST", fileBody(e), await e.cookie("Y", e.w.B)),
    );
    expect([other.status, e.fake.asked.length]).toEqual([200, 4]);
    expect([await daysOf(e), await daysOf(e, e.w.B)]).toEqual([
      [["2026-12-17", 3]],
      [["2026-12-17", 1]],
    ]);
  });

  it("starts a new day at midnight in Vietnam, through the door", async () => {
    let now = before;
    const e = await suggestWorld("ngay_moi", good, "fake", { callsPerDay: 1, now: () => now });
    expect(await times(2, () => suggest(e, "LA", fileBody(e)))).toEqual([200, 429]);
    now = midnight;
    expect(await times(2, () => suggest(e, "LA", fileBody(e)))).toEqual([200, 429]);
    expect(await daysOf(e)).toEqual([
      ["2026-12-17", 1],
      ["2026-12-18", 1],
    ]);
  });

  it.each([
    ["two are used", "cung_luc", 2, 3],
    ["nobody has asked yet today", "cung_luc_dau_ngay", 0, 1],
  ])(
    "gives the last call of the day to one of ten that come at once, from two servers, when %s",
    async (_when, name, already, limit) => {
      const e = await suggestWorld(name, good, "fake", { callsPerDay: limit, now: () => NOON });
      // With none used there is no row of the day: the ten race to write the first one.
      if (already > 0) await used(e, already);
      const cookie = await e.cookie("LA");
      const pools = [createPool(e.w.db.appUrl), createPool(e.w.db.appUrl)];
      const servers = pools.map((p) => e.handlersOn(p));
      try {
        const got = await Promise.all(
          Array.from({ length: 10 }, (_, i) =>
            servers[i % 2]!.suggest(req(`${URL_}/suggest`, "POST", fileBody(e), cookie)),
          ),
        );
        const statuses = got.map((r) => r.status).toSorted();
        expect(statuses).toEqual([200, ...Array.from({ length: 9 }, () => 429)]);
        expect(e.fake.asked).toHaveLength(1);
        expect(await daysOf(e)).toEqual([["2026-12-17", limit]]);
      } finally {
        await Promise.all(pools.map((p) => (p as unknown as pg.Pool).end()));
      }
    },
  );

  it("counts a call that fails, hangs or is refused, one each", async () => {
    let answer: Answer = good;
    const e = await suggestWorld("loi_van_tinh", (i, s) => answer(i, s), "fake", {
      now: () => NOON,
    });
    const failures: Answer[] = [
      () => Promise.reject(new Error("ECONNRESET")),
      (_i, signal) =>
        new Promise((_r, reject) => signal.addEventListener("abort", () => reject(signal.reason))),
      () => Promise.reject(new LLMRefusedError("no")),
    ];
    const counts: unknown[] = [];
    for (const f of failures) {
      answer = f;
      const r = await suggest(e, "LA", fileBody(e));
      counts.push([r.status, r.body.suggestions, (await daysOf(e))[0]?.[1]]);
    }
    expect(counts).toEqual([
      [200, [], 1],
      [200, [], 2],
      [200, [], 3],
    ]);
    expect(e.logs.map((l) => l.outcome)).toEqual(["error", "timeout", "refused"]);
  });

  it("counts nothing when there is nothing to ask, no sure header row, or no right to import", async () => {
    const e = await suggestWorld("khong_tinh", good, "fake", { now: () => NOON });
    const settled = Object.fromEntries(ASKED.map((i) => [i, { target: { skip: true as const } }]));
    const noColumn = fileBody(e, { ...BASE, columns: { ...BASE.columns, ...settled } });
    const [first, ...rest] = rowsOf(e.codes);
    const unitCode = { 0: { target: { standard: "unitCode" as const } } };
    const noHeader = {
      headers: first!,
      rows: rest,
      choices: { ...BASE, columns: { ...BASE.columns, ...unitCode } },
    };
    for (const body of [noColumn, noHeader])
      expect(await suggest(e, "LA", body)).toEqual({ status: 200, body: { suggestions: [] } });
    for (const who of ["BA", "CA"] as const)
      expect((await suggest(e, who, fileBody(e))).status).toBe(403);
    expect([await daysOf(e), e.fake.asked]).toEqual([[], []]);
    // Control: the same company, with something to ask, spends one call.
    expect((await suggest(e, "LA", fileBody(e))).status).toBe(200);
    expect([await daysOf(e), e.fake.asked.length]).toEqual([[["2026-12-17", 1]], 1]);
  });

  it("counts nothing without a key, nor when the server allows no call a day", async () => {
    const noKey = await suggestWorld("khong_khoa_dem", good, "none", { now: () => NOON });
    const off = await suggestWorld("tat", good, "fake", { callsPerDay: 0, now: () => NOON });
    for (const e of [noKey, off]) {
      expect(await suggest(e, "LA", fileBody(e))).toEqual({
        status: 200,
        body: { suggestions: [] },
      });
      expect([await daysOf(e), e.fake.asked]).toEqual([[], []]);
    }
  });

  it("refuses at once when the limit is set below what the company has used, and leaves the count", async () => {
    const e = await suggestWorld("ha_tran", good, "fake", { callsPerDay: 3, now: () => NOON });
    await used(e, 5);
    expect((await suggest(e, "LA", fileBody(e))).status).toBe(429);
    expect([await daysOf(e), e.fake.asked]).toEqual([[["2026-12-17", 5]], []]);
  });

  it("answers 500 and calls nobody when the count cannot be written", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const e = await suggestWorld("dem_hong", good, "fake", { now: () => NOON });
    await e.w.db.owner.query("alter table import_ai_call_days rename to import_ai_call_days_gone");
    expect(await suggest(e, "LA", fileBody(e))).toEqual({
      status: 500,
      body: { error: "server-error" },
    });
    expect([e.fake.asked, errors.mock.calls.length]).toEqual([[], 1]);
    errors.mockRestore();
  });

  it("holds no connection while Claude thinks", async () => {
    let finish = () => {};
    const slow: Answer = () =>
      new Promise((resolve) => {
        finish = () => void good([], new AbortController().signal).then(resolve);
      });
    const e = await suggestWorld("khong_giu", slow, "fake", { timeoutMs: 30_000, now: () => NOON });
    const cookie = await e.cookie("LA");
    const single = new pg.Pool({ connectionString: e.w.db.appUrl, max: 1 });
    const one = single as unknown as DbPool;
    try {
      const waiting = e
        .handlersOn(one)
        .suggest(req(`${URL_}/suggest`, "POST", fileBody(e), cookie));
      await vi.waitFor(() => expect(e.fake.asked).toHaveLength(1), { timeout: 10_000 });
      const ctx = { userId: e.w.id.LA, companyId: e.w.A };
      const other = withCompany(one, ctx, (c) => c.query("select 1")).then(() => "free");
      const late = new Promise((r) => setTimeout(() => r("held by the call to Claude"), 5_000));
      const seen = await Promise.race([other, late]);
      finish();
      expect([seen, (await waiting).status]).toEqual(["free", 200]);
      await other;
    } finally {
      await single.end();
    }
  });

  // The two measures above can fail: the same steps, on a way of taking a call that is wrong, say so.
  type Take = (c: DbClient, limit: number, now: Date) => Promise<boolean>;
  const winners = async (e: Env, take: Take) => {
    const ctx = { userId: e.w.id.LA, companyId: e.w.A };
    const got = await Promise.all(
      Array.from({ length: 10 }, () => withCompany(e.w.pool, ctx, (c) => take(c, 3, NOON))),
    );
    return got.filter(Boolean).length;
  };
  const acrossMidnight = async (e: Env, take: Take) => {
    const ctx = { userId: e.w.id.LA, companyId: e.w.A };
    const out: boolean[] = [];
    for (const now of [before, before, midnight])
      out.push(await withCompany(e.w.pool, ctx, (c) => take(c, 1, now)));
    return out;
  };

  it("control: a count that is read and then written lets more than one of ten through", async () => {
    let reads = 0;
    let open = () => {};
    const allRead = new Promise<void>((r) => (open = r));
    const readThenWrite: Take = async (c, limit) => {
      const { rows } = await c.query("select calls from import_ai_call_days");
      const calls = (rows[0] as { calls: number }).calls;
      reads += 1;
      if (reads === 10) open();
      await allRead;
      if (calls >= limit) return false;
      await c.query("update import_ai_call_days set calls = $1", [calls + 1]);
      return true;
    };
    const sound = await suggestWorld("dua_dung", good);
    await used(sound, 2);
    expect(await winners(sound, takeCall)).toBe(1);
    const broken = await suggestWorld("dua_hong", good);
    await used(broken, 2);
    expect(await winners(broken, readThenWrite)).toBeGreaterThan(1);
  });

  it("control: a day read in UTC does not start at midnight in Vietnam", async () => {
    const utc = TAKE_CALL_SQL.replace("Asia/Ho_Chi_Minh", "UTC");
    expect(utc).not.toBe(TAKE_CALL_SQL);
    const inUtc: Take = async (c, limit, now) =>
      (await c.query(utc, [now.toISOString(), limit])).rowCount === 1;
    const sound = await suggestWorld("ngay_dung", good);
    expect(await acrossMidnight(sound, takeCall)).toEqual([true, false, true]);
    const broken = await suggestWorld("ngay_hong", good);
    expect(await acrossMidnight(broken, inUtc)).toEqual([true, false, false]);
  });
});

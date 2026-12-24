// The door of the messaging service (row ZL-1, AC-7, AC-8): a key opens it, never a person, and nothing of a report or of
// an error reaches the log.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { createServiceHandler, type ServiceDeps } from "./service-http";

const KEY = "k".repeat(32);
const BODY = {
  instance: "11111111-1111-4111-8111-111111111111",
  holds: [{ companyId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", generation: 1 }],
  channels: [],
  attempts: [],
};

const request = (authorization?: string, body: unknown = BODY) =>
  new Request("http://localhost/api/v1/messaging/service", {
    method: "POST",
    headers: authorization === undefined ? {} : { authorization },
    body: JSON.stringify(body),
  });

function harness(key: string | undefined = KEY, answer?: () => unknown) {
  const query = vi.fn(async (sql: string, _values?: unknown[]) => ({
    rows: [
      {
        answer: answer
          ? answer()
          : sql.includes("report")
            ? { accepted: [] }
            : { channels: [], attempts: [] },
      },
    ],
    rowCount: 1,
  }));
  const contexts: unknown[] = [];
  const pool = vi.fn(() => ({}) as never);
  const deps: ServiceDeps = {
    key: () => key,
    pool,
    withCompany: (_pool, ctx, fn) => {
      contexts.push(ctx);
      return fn({ query } as never);
    },
  };
  return { handler: createServiceHandler(deps), query, contexts, pool };
}

afterEach(() => vi.restoreAllMocks());

describe("the key", () => {
  it.each([
    ["no header", KEY, undefined],
    ["a wrong key", KEY, `Bearer ${"x".repeat(32)}`],
    ["the key without its scheme", KEY, KEY],
    ["an unset variable", undefined, "Bearer undefined"],
    ["an empty variable", "", "Bearer "],
    ["a variable of 31 characters, sent as it is", "k".repeat(31), `Bearer ${"k".repeat(31)}`],
  ])("%s: 401, and the database is not touched", async (_name, configured, sent) => {
    const { handler, pool, contexts } = harness(configured ?? "");
    const res = await (configured === undefined
      ? createServiceHandler({
          key: () => undefined,
          pool,
          withCompany: () => {
            throw new Error("touched");
          },
        })(request(sent))
      : handler(request(sent)));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "unauthenticated" });
    expect(pool).not.toHaveBeenCalled();
    expect(contexts).toEqual([]);
  });

  it("is asked for before the body is read", async () => {
    const { handler } = harness();
    expect((await handler(request(undefined, { nonsense: true }))).status).toBe(401);
  });
});

describe("the call", () => {
  it("a body that is no report: 400, and the database is not touched", async () => {
    const { handler, pool } = harness();
    const res = await handler(request(`Bearer ${KEY}`, { ...BODY, companyId: "x" }));
    expect(res.status).toBe(400);
    expect(pool).not.toHaveBeenCalled();
  });

  it("reports first, then asks for work, in one transaction of no person and no company", async () => {
    const { handler, query, contexts } = harness();
    const res = await handler(request(`Bearer ${KEY}`));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      accepted: [],
      channels: [],
      attempts: [],
      accepts: "tasks-1",
    });
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(contexts).toEqual([{ userId: "", companyId: null }]);
    expect(query.mock.calls.map(([, values]) => values)).toEqual([
      [BODY.instance, JSON.stringify({ channels: [], attempts: [] })],
      [BODY.instance, JSON.stringify(BODY.holds)],
    ]);
  });

  it("hands tasks and messages on, and answers with all that is over", async () => {
    const RUN = "22222222-2222-4222-8222-222222222222";
    const answers = [
      { accepted: [], settled: ["a"], received: ["m1"] },
      { channels: [], attempts: [], offers: [], granted: [], settled: ["b"], busy: true },
    ];
    const { handler, query } = harness(KEY, () => answers.shift());
    const said = {
      run: RUN,
      accounts: [],
      can: ["send-text"],
      claims: [RUN],
      results: [{ taskId: RUN, outcome: "unclear" }],
    };
    const res = await handler(request(`Bearer ${KEY}`, { ...BODY, ...said }));
    expect(await res.json()).toEqual({
      accepted: [],
      channels: [],
      attempts: [],
      accepts: "tasks-1",
      offers: [],
      granted: [],
      settled: ["a", "b"],
      received: ["m1"],
      busy: true,
    });
    const { run, accounts, can, claims, results } = said;
    expect(query.mock.calls.map(([, values]) => JSON.parse(values![1] as string))).toEqual([
      { channels: [], attempts: [], run, accounts, can, results },
      { holds: BODY.holds, run, can, claims },
    ]);
  });

  it("no database here: 500", async () => {
    const { pool } = harness();
    pool.mockReturnValue(null as never);
    const res = await createServiceHandler({ key: () => KEY, pool, withCompany: vi.fn() })(
      request(`Bearer ${KEY}`),
    );
    expect(res.status).toBe(500);
  });

  it("a failure answers 500 and logs its code alone, not what the report said", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const secret = "SECRET-IN-MESSAGE";
    const { handler } = harness(KEY, () => {
      throw Object.assign(new Error(secret), { code: "22P02", detail: secret });
    });
    const res = await handler(request(`Bearer ${KEY}`));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "server-error" });
    expect(JSON.stringify(log.mock.calls)).toContain("22P02");
    expect(JSON.stringify(log.mock.calls)).not.toContain(secret);
  });
});

it("only this door names the two functions of the service", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter(
    (f) => /\.tsx?$/.test(f) && !f.startsWith("generated") && !/\.test\.tsx?$/.test(f),
  );
  const naming = files.filter((f) =>
    /messaging_service_(report|work)/.test(readFileSync(join("src", f), "utf8")),
  );
  expect(naming).toEqual([join("modules", "messaging", "service-http.ts")]);
});

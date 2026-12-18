// Row 18d (nhan-can-va-doi-nguoi-giu, E1, E5): claiming a unit and changing who keeps it, without a database — the
// door, the body, the answer of each code of app.claim_listing and app.change_list_agent, and the one history event.
// Against Postgres: tests/db/nhan-can-doi-nguoi-giu.db.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DbClient, OpenedDoor } from "@/modules/identity/server";

import {
  type HistoryWriter,
  type KeeperCode,
  createChangeListAgentHandler,
  createClaimHandler,
  createReadKeeperHandler,
} from "./keeper";

const A = "00000000-0000-4000-8000-00000000000a";
const P = "00000000-0000-4000-8000-0000000000a2";
const Q = "00000000-0000-4000-8000-0000000000a3";
const X = "55555555-5555-4555-8555-555555555555";

let calls: { text: string; params: unknown[] }[];
let answer: { code: string; keeper_name: string | null };
let written: { listingId: string; drafts: unknown[] }[];
let lines: string[];
let stored: { list_agent_user_id: string | null; list_agent_full_name: string | null }[];

const client = {
  query: async (text: string, params: unknown[] = []) => {
    calls.push({ text: text.replace(/\s+/g, " ").trim(), params });
    if (/app\.(claim_listing|change_list_agent)/.test(text)) return { rows: [answer], rowCount: 1 };
    if (/current_setting\('app\.user_id'/.test(text)) return { rows: [{ id: P }], rowCount: 1 };
    if (/from listings where id/.test(text)) return { rows: stored, rowCount: stored.length };
    return { rows: [], rowCount: 0 };
  },
} as unknown as DbClient;

const record: HistoryWriter = async (_c, listingId, drafts) => {
  written.push({ listingId, drafts: [...drafts] });
};

const deps = (refuse: "forbidden" | "unauthenticated" | null = null) => ({
  door: async () =>
    refuse ??
    ({ pool: {}, ctx: { userId: P, companyId: A }, scope: "own" } as unknown as OpenedDoor),
  withCompany: async <T>(_p: unknown, _c: unknown, fn: (c: DbClient) => Promise<T>) => fn(client),
});

const claim = (id = X, refuse: "forbidden" | "unauthenticated" | null = null) =>
  createClaimHandler(deps(refuse), record)(
    new Request(`http://x/api/v1/listings/${id}/claim`, { method: "POST" }),
    id,
  );
const change = (body: unknown, id = X, refuse: "forbidden" | "unauthenticated" | null = null) =>
  createChangeListAgentHandler(deps(refuse), record)(
    new Request(`http://x/api/v1/listings/${id}/list-agent`, {
      method: "PATCH",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    id,
  );

beforeEach(() => {
  calls = [];
  written = [];
  lines = [];
  stored = [{ list_agent_user_id: P, list_agent_full_name: "[Tên] P" }];
  answer = { code: "ok", keeper_name: "[Tên] P" };
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation((line: string) => {
    lines.push(line);
  });
});
afterEach(() => vi.restoreAllMocks());

/** Every answer of the two functions × what the door says, written before the code. */
const TABLE: [KeeperCode | "weird", number, unknown][] = [
  ["taken", 409, { error: "taken", keeper: { name: "[Tên] Q" } }],
  ["changed", 409, { error: "changed", keeper: { name: "[Tên] Q" } }],
  ["closed", 409, { error: "closed" }],
  ["not-found", 404, { error: "not-found" }],
  ["forbidden", 403, { error: "forbidden" }],
  ["recipient-locked", 409, { error: "recipient-locked" }],
  ["recipient-not-list-agent", 409, { error: "recipient-not-list-agent" }],
  ["not-member", 409, { error: "not-member" }],
  ["weird", 500, { error: "server-error" }],
];

describe("nhan-can", () => {
  it("a claim answers 200 with the person as keeper and writes one KeeperChanged event", async () => {
    const res = await claim();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ keeper: { userId: P, name: "[Tên] P" } });
    expect(calls.find((c) => /app\.claim_listing/.test(c.text))?.params).toEqual([X]);
    expect(written).toEqual([
      {
        listingId: X,
        drafts: [{ kind: "KeeperChanged", change: { from: null, to: P, via: "claim" } }],
      },
    ]);
  });

  it("every refusal of app.claim_listing is its status and body, with no event", async () => {
    for (const [code, status, body] of TABLE) {
      written = [];
      answer = { code, keeper_name: code === "taken" || code === "changed" ? "[Tên] Q" : null };
      const res = await claim();
      expect([code, res.status, await res.json()]).toEqual([code, status, body]);
      expect(written, `${code}: no event`).toEqual([]);
    }
  });

  it("the door opens first: no session or no right is 401/403 whatever the id; a bad id is 404", async () => {
    expect((await claim("nope", "unauthenticated")).status).toBe(401);
    expect((await claim("nope", "forbidden")).status).toBe(403);
    expect((await claim("nope")).status).toBe(404);
    expect(calls.filter((c) => /app\.claim_listing/.test(c.text))).toEqual([]);
  });

  it("each way out leaves one usage line", async () => {
    await claim();
    await claim("nope", "forbidden");
    expect(lines).toEqual([
      `[bang-hang] claimListing user=${P} listing=${X} result=ok`,
      `[bang-hang] claimListing user=- listing=nope result=forbidden`,
    ]);
  });
});

describe("doi-nguoi-giu", () => {
  it("a change answers 200 with the chosen keeper and writes one event from → to", async () => {
    answer = { code: "ok", keeper_name: "[Tên] Q" };
    const res = await change({ from: P, to: Q });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ keeper: { userId: Q, name: "[Tên] Q" } });
    expect(calls.find((c) => /app\.change_list_agent/.test(c.text))?.params).toEqual([X, P, Q]);
    expect(written).toEqual([
      {
        listingId: X,
        drafts: [{ kind: "KeeperChanged", change: { from: P, to: Q, via: "change" } }],
      },
    ]);
  });

  it("nobody (Hỏi-1): to null answers a null keeper", async () => {
    answer = { code: "ok", keeper_name: null };
    const res = await change({ from: P, to: null });
    expect(await res.json()).toEqual({ keeper: null });
    expect(written[0]?.drafts).toEqual([
      { kind: "KeeperChanged", change: { from: P, to: null, via: "change" } },
    ]);
  });

  it("choosing the current keeper is ok with no event", async () => {
    const res = await change({ from: P, to: P });
    expect(res.status).toBe(200);
    expect(written).toEqual([]);
  });

  it("every refusal of app.change_list_agent is its status and body, with no event", async () => {
    for (const [code, status, body] of TABLE) {
      written = [];
      answer = { code, keeper_name: code === "taken" || code === "changed" ? "[Tên] Q" : null };
      const res = await change({ from: P, to: Q });
      expect([code, res.status, await res.json()]).toEqual([code, status, body]);
      expect(written, `${code}: no event`).toEqual([]);
    }
  });

  it("a body that is not { from, to } of ids is 400 and calls nothing", async () => {
    for (const body of [
      { from: "x", to: Q },
      { from: P },
      { from: P, to: Q, extra: 1 },
      "{",
      null,
    ]) {
      const res = await change(body);
      expect([JSON.stringify(body), res.status]).toEqual([JSON.stringify(body), 400]);
    }
    expect(calls.filter((c) => /app\.change_list_agent/.test(c.text))).toEqual([]);
  });

  it("the door opens first: no right is 403 even with a broken body; a bad id is 404", async () => {
    expect((await change("{", "nope", "forbidden")).status).toBe(403);
    expect((await change({ from: P, to: Q }, "nope")).status).toBe(404);
  });
});

describe("doc-nguoi-giu", () => {
  const read = (id = X, refuse: "forbidden" | "unauthenticated" | null = null) =>
    createReadKeeperHandler(deps(refuse))(
      new Request(`http://x/api/v1/listings/${id}/list-agent`),
      id,
    );

  it("answers who keeps the unit now, or nobody", async () => {
    expect(await (await read()).json()).toEqual({ keeper: { userId: P, name: "[Tên] P" } });
    stored = [{ list_agent_user_id: null, list_agent_full_name: null }];
    expect(await (await read()).json()).toEqual({ keeper: null });
  });

  it("a removed unit, or one of another company, is 404; the door opens first", async () => {
    stored = [];
    expect((await read()).status).toBe(404);
    expect((await read("nope", "forbidden")).status).toBe(403);
    expect((await read("nope")).status).toBe(404);
  });
});

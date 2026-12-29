// The door that records an owner's reply (row ZL-6) names its own fault, so that the page can say «not recorded»; not one that
// falls once the press may be stored. An answer without a name may come from a proxy too, and then nobody knows. What the door does to the rows: tests/db/goi-y-tra-loi-ghi.db.test.ts.
import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
type Run = (client: unknown) => Promise<unknown>;
const { recordPress } = vi.hoisted(() => ({
  recordPress: vi.fn<(within: (run: Run) => Promise<unknown>) => Promise<unknown>>(),
}));
vi.mock("./reply/record", async (real) => ({ ...(await real<object>()), recordPress }));

import { createReplyHandlers, type ReplyDeps } from "./reply-http";
import { ask } from "./ui/inbox/inbox-api";

const ID = "22222222-2222-4222-8222-222222222222";
const PRESS = {
  ...{ requestId: ID, suggestionId: ID, listingId: ID, version: 1 },
  ...{ as: "offered", outcome: "PriceKept", price: 4_200_000_000 },
};
const OPEN = { pool: {}, ctx: { userId: "u", companyId: "c" }, scope: "own" };
const doors = (door: unknown, withCompany: unknown = vi.fn()) =>
  createReplyHandlers({ door: async () => door, withCompany } as unknown as ReplyDeps);
const request = (body: unknown) =>
  new Request("http://localhost/api/v1/messaging", { method: "POST", body: JSON.stringify(body) });

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** The same answer, as the page hears it. */
async function heard(answer: Response) {
  vi.stubGlobal("fetch", async () => answer);
  return ask("u c", "/x", "POST", {});
}

it("a fault of the server is named, and logs its code alone", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  recordPress.mockImplementation((within) => within(async () => ({ recorded: {} })));
  const falls = vi.fn().mockRejectedValue(new Error("[Tên] 0900 000 001"));
  const answer = await doors(OPEN, falls).record(request(PRESS), ID);
  expect(answer.status).toBe(500);
  expect(await heard(answer), "a fault of ours goes unnamed").toMatchObject({
    ok: false,
    why: "error",
    rule: "server-error",
  });
  expect(JSON.stringify(log.mock.calls)).not.toContain("0900");
});

/** Records at once, as the database would; `ends` is what becomes of the transaction after that. */
const stores = (ends: () => Promise<void>) =>
  vi.fn(async (_pool: unknown, _ctx: unknown, run: (client: unknown) => Promise<unknown>) => {
    const got = await run({ query: async () => ({ rows: [] }) });
    await ends();
    return got;
  });

it("the connection falls as the press is stored: nobody says that it was not", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  recordPress.mockImplementation((within) => within(async () => ({ recorded: {} })));
  const falls = stores(() => Promise.reject(new Error("Connection terminated unexpectedly")));
  const answer = await doors(OPEN, falls).record(request(PRESS), ID);
  expect(answer.status).toBe(500);
  const said = await heard(answer);
  expect(said).toMatchObject({ ok: false, why: "error" });
  // By its fields: the name itself in a red line reads as a product that fell over (rang/sap.ts).
  expect(Object.keys(said), "claims to know what became of it").toEqual(["ok", "why"]);
});

it("two presses at once: each is told of its own transaction", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  // In this order and no other: the first is done, the second falls before anything of it is, then the first loses its answer.
  let [isDone, fell] = [() => {}, () => {}];
  const first = new Promise<void>((go) => (isDone = go));
  const second = new Promise<void>((go) => (fell = go));
  recordPress
    .mockImplementationOnce((within) => within(async () => ({ recorded: {} })))
    .mockImplementationOnce((within) =>
      within(async () => {
        await first;
        throw new Error("no such table");
      }),
    );
  const both = doors(
    OPEN,
    stores(async () => {
      isDone();
      await second;
      throw new Error("Connection terminated unexpectedly");
    }),
  );
  const stored = both.record(request(PRESS), ID);
  const failed = await both.record(request(PRESS), ID);
  fell();
  expect(await heard(failed), "a fault of ours goes unnamed").toHaveProperty("rule");
  expect(await heard(await stored), "claims to know what became of it").not.toHaveProperty("rule");
});

it("a press that cannot be read is named too: nothing of it was done", async () => {
  const answer = await doors(OPEN).record(request({}), ID);
  expect(answer.status).toBe(400);
  expect(await heard(answer)).toMatchObject({ ok: false, why: "error", rule: "bad-request" });
});

it.each([
  ["unauthenticated", 401, "signed-out"],
  ["forbidden", 403, "forbidden"],
])("%s goes on as every door says it, with no name beside it", async (refusal, status, why) => {
  const answer = await doors(refusal).record(request(PRESS), ID);
  expect(answer.status).toBe(status);
  expect(await heard(answer)).toEqual({ ok: false, why });
});

it("a page that is not ours, or half an answer, names nothing", async () => {
  expect(await heard(new Response("<html>504</html>", { status: 504 }))).toEqual({
    ok: false,
    why: "error",
  });
  expect(await heard(new Response('{"recor'))).toEqual({ ok: false, why: "error" });
});

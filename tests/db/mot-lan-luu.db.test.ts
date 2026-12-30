// Row mot-lan-luu-mot-dong (E1: AC-1, AC-3, AC-6, AC-7, AC-10) in the database: a press sent again because its answer never
// came keeps one call, and nothing else passes for it. Every outcome comes from the rule, so a new one is asked here too.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { withCompany, type DbClient } from "@/modules/identity/with-company";
import type { OwnerCallOutcome } from "@/generated/ontology";
import { RECORD_ONLY_OUTCOMES } from "@/modules/listings";
import type { CallChange } from "@/modules/listings/save-door";

import { dropWorld, type World } from "./bang-quyen-world";
import { call, CALLS, callWorld, kept, listing, newPress, press } from "./mot-lan-luu-world";

vi.mock("server-only", () => ({}));

let w: World;
beforeAll(async () => {
  w = await callWorld("mot_lan");
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

const moves = (c: CallChange) => !RECORD_ONLY_OUTCOMES.has(c.outcome);

describe("one press sent twice", () => {
  it("asks every outcome of every status", () => {
    console.log(`mot-lan-luu: ${CALLS.length} pairs of status and outcome`);
    expect(CALLS.length).toBeGreaterThan(0);
  });

  it.each(CALLS)("$status · $outcome: one call", async ({ status, outcome }) => {
    const id = await listing(w, status);
    const code = newPress();
    const change = call(outcome, {
      note: "gọi lại sau",
      ...(RECORD_ONLY_OUTCOMES.has(outcome) ? {} : { floorPrice: 3_700_000_000 }),
    });
    const one = await press(w, id, change, { press: code });
    expect(one.status, JSON.stringify(one.body)).toBe(200);
    expect(one.body.repeated, "the first was answered as a repeat").toBeUndefined();
    const first = await kept(w, id);
    expect(first.calls).toHaveLength(1);
    expect(first.floors).toHaveLength(moves(change) ? 1 : 0);
    // The page still names the version it pressed on.
    const two = await press(w, id, change, { press: code });
    expect((await kept(w, id)).calls.length, `${outcome}: kept twice`).toBe(1);
    expect(two.status, `${outcome}: the same press was refused`).toBe(200);
    expect(two.body.repeated).toBe(true);
    expect(two.body.listing!.version).toBe(first.row.version);
    expect(await kept(w, id), `${outcome}: the second send wrote something`).toEqual(first);
  });

  // Asked before the version: a refusal here would say that a call which was kept never was.
  it.each(["NoAnswer", "PriceKept"] as const)(
    "%s, kept, and the unit then changed by somebody else: saved, not refused, and one call",
    async (outcome) => {
      const id = await listing(w, "Active");
      const code = newPress();
      const first = await press(w, id, call(outcome), { press: code });
      expect(first.status).toBe(200);
      const theirs = (await kept(w, id)).row.version + 1;
      await w.db.owner.query(
        "update listings set list_price = 4100000000, version = $2 where id = $1",
        [id, theirs],
      );
      const before = await kept(w, id);
      const again = await press(w, id, call(outcome), { press: code });
      expect(again.status, `${outcome}: a kept call was refused for somebody's change`).toBe(200);
      expect(again.body).toMatchObject({
        repeated: true,
        listing: { version: theirs, listPrice: 4_100_000_000 },
      });
      expect(before.calls).toHaveLength(1);
      expect(await kept(w, id), `${outcome}: the second send wrote something`).toEqual(before);
    },
  );
});

describe("two presses", () => {
  it.each(["NoAnswer", "PriceKept"] as const)("%s, same words: two calls", async (outcome) => {
    const id = await listing(w, "Active");
    const change = call(outcome, { note: "gọi lại sau" });
    expect((await press(w, id, change, { press: newPress() })).status).toBe(200);
    const version = (await kept(w, id)).row.version;
    const two = await press(w, id, change, { press: newPress(), version });
    expect(two.body.repeated).toBeUndefined();
    expect((await kept(w, id)).calls, "a second real call was lost").toHaveLength(2);
  });
});

describe("the code of a press, used by something else", () => {
  /** Active, one call kept under a code; the version it left. */
  async function first(change: CallChange) {
    const id = await listing(w, "Active");
    const code = newPress();
    expect((await press(w, id, change, { press: code })).status).toBe(200);
    return { id, code, before: await kept(w, id) };
  }

  const LOWERED = call("PriceLowered", {
    note: "gọi lại sau",
    details: { furnished: "Furnished" },
    floorPrice: 3_700_000_000,
  });
  const SOLD = call("SoldHere");
  const others: [string, CallChange, CallChange][] = [
    ["outcome", call("NoAnswer"), call("Talked")],
    ["listPrice", LOWERED, { ...LOWERED, listPrice: 3_800_000_000 }],
    ["floorPrice", LOWERED, { ...LOWERED, floorPrice: 3_600_000_000 }],
    ["details", LOWERED, { ...LOWERED, details: { furnished: "Partially" } }],
    ["note", LOWERED, { ...LOWERED, note: "gọi lại sau Tết" }],
    ["note", call("NoAnswer"), call("NoAnswer", { note: "máy bận" })],
    ["closePrice", SOLD, { ...SOLD, closePrice: 3_840_000_000 }],
    ["closeDate", SOLD, { ...SOLD, closeDate: "2026-12-17" }],
  ];
  it.each(others)("another %s: judged as a new call", async (part, was, now) => {
    const { id, code, before } = await first(was);
    for (const version of [1, before.row.version]) {
      const had = (await kept(w, id)).calls.length;
      const res = await press(w, id, now, { press: code, version });
      expect(res.body.repeated, `${part}: another content answered as the first`).toBeUndefined();
      const after = await kept(w, id);
      expect(after.calls, `${part}: the first call changed`).toEqual(
        expect.arrayContaining(before.calls),
      );
      expect(after.calls.length, `${part}: told saved and not kept, or the other way round`).toBe(
        had + (res.status === 200 ? 1 : 0),
      );
      // A listing sold by the first call takes no other sale; the old version is refused for all that change it.
      const refused = moves(now) && (version === 1 || now.outcome === "SoldHere");
      if (version !== 1 || moves(now))
        expect(res.status, part).toBe(refused ? (version === 1 ? 409 : 400) : 200);
      if (!moves(now)) break;
    }
  });

  it("another person who keeps the unit by now: a call of their own", async () => {
    const change = call("NoAnswer", { note: "gọi lại sau" });
    const { id, code, before } = await first(change);
    // Not the keeper: refused, with nothing of the first call.
    const stranger = await press(w, id, change, { press: code, as: "X" });
    expect(stranger).toEqual({ status: 403, body: { error: expect.any(String) } });
    await w.db.owner.query("update listings set list_agent_user_id = $2 where id = $1", [
      id,
      w.id.X,
    ]);
    const keeper = await press(w, id, change, { press: code, as: "X" });
    expect(keeper.status).toBe(200);
    expect(keeper.body.repeated, "another person got the first one's answer").toBeUndefined();
    const after = await kept(w, id);
    expect(after.calls).toHaveLength(2);
    expect(after.calls).toEqual(expect.arrayContaining(before.calls));
  });

  it("another listing: a call of its own", async () => {
    const { id, code, before } = await first(call("NoAnswer"));
    const other = await listing(w, "Active");
    const res = await press(w, other, call("NoAnswer"), { press: code });
    expect(res.body.repeated, "another listing got the first one's answer").toBeUndefined();
    expect((await kept(w, other)).calls).toHaveLength(1);
    expect(await kept(w, id)).toEqual(before);
  });

  it("another company, the same person: sees nothing of the first, and keeps its own", async () => {
    await w.db.owner.query(
      "update company_members set roles = '{CompanyAdmin,ListAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id.X],
    );
    const code = newPress();
    const inA = await listing(w, "Active", { keeper: "X" });
    const inB = await listing(w, "Active", { keeper: "X", company: w.B });
    await press(w, inA, call("NoAnswer"), { press: code, as: "X" });
    const before = await kept(w, inA);
    expect(
      (await press(w, inA, call("NoAnswer"), { press: code, as: "X", company: w.B })).status,
    ).toBe(404);
    const own = await press(w, inB, call("NoAnswer"), { press: code, as: "X", company: w.B });
    expect(own.status).toBe(200);
    expect(own.body.repeated).toBeUndefined();
    expect((await kept(w, inB)).calls).toHaveLength(1);
    expect(await kept(w, inA)).toEqual(before);
  });
});

describe("the same press, by someone who may save no longer", () => {
  // The hand-over raises the version (migrations 050, 054), so an old page meets both refusals at once.
  it("the unit was given away: the same answer whether the press was kept or not", async () => {
    const answers = [];
    for (const arrived of [true, false]) {
      const id = await listing(w, "Active");
      const code = newPress();
      if (arrived) await press(w, id, call("NoAnswer"), { press: code });
      await w.db.owner.query(
        "update listings set list_agent_user_id = $2, version = version + 1 where id = $1",
        [id, w.id.X],
      );
      answers.push(await press(w, id, call("NoAnswer"), { press: code }));
    }
    expect(answers[0]!.status, "answered to a person who may no longer save").toBe(403);
    expect(answers[0], "the refusal says whether the call was kept").toEqual(answers[1]);
  });

  it.each(["NoAnswer", "PriceKept"] as const)("%s: the unit was given away", async (outcome) => {
    const id = await listing(w, "Active");
    const code = newPress();
    await press(w, id, call(outcome), { press: code });
    await w.db.owner.query("update listings set list_agent_user_id = $2 where id = $1", [
      id,
      w.id.X,
    ]);
    const before = await kept(w, id);
    const res = await press(w, id, call(outcome), { press: code });
    expect(res.status, "answered to a person who may no longer save").toBe(403);
    expect(res.body.listing).toBeUndefined();
    expect(await kept(w, id)).toEqual(before);
  });

  it("the role was taken away", async () => {
    const id = await listing(w, "Active", { keeper: "X" });
    const code = newPress();
    await press(w, id, call("NoAnswer"), { press: code, as: "X" });
    const before = await kept(w, id);
    const roles = (r: string) =>
      w.db.owner.query(
        "update company_members set roles = $3::text[] where company_id = $1 and user_id = $2",
        [w.A, w.id.X, r],
      );
    await roles("{BuyerAgent}");
    const res = await press(w, id, call("NoAnswer"), { press: code, as: "X" });
    await roles("{ListAgent}");
    expect(res.status, "answered to a person who may no longer save").toBe(403);
    expect(await kept(w, id)).toEqual(before);
  });
});

describe("a first send that broke half way", () => {
  /** The same door, whose transaction breaks right after its `n`th write; `wrote` counts them. */
  function breaking(n: number) {
    const seen = { wrote: 0 };
    const via: typeof withCompany = (pool, ctx, fn) =>
      withCompany(pool, ctx, (c) =>
        fn({
          release: () => c.release(),
          query: async (sql, values) => {
            const out = await c.query(sql, values);
            if (/^\s*(insert|update|delete)\b/i.test(sql) && ++seen.wrote === n)
              throw new Error("the machine went away");
            return out;
          },
        } as DbClient),
      );
    return { via, seen };
  }

  it.each([call("NoAnswer"), call("PriceLowered", { floorPrice: 3_700_000_000 })])(
    "$outcome: whatever step it broke at, sent again keeps one call",
    async (change) => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const whole = breaking(0);
      await press(w, await listing(w, "Active"), change, { press: newPress(), via: whole.via });
      expect(whole.seen.wrote).toBeGreaterThan(0);
      for (let n = 1; n <= whole.seen.wrote; n++) {
        const id = await listing(w, "Active");
        const code = newPress();
        const start = await kept(w, id);
        const broke = await press(w, id, change, { press: code, via: breaking(n).via });
        expect(broke.status, `write ${n}`).toBe(500);
        expect(await kept(w, id), `write ${n}: left something behind`).toEqual(start);
        const again = await press(w, id, change, { press: code });
        expect(again.status, `write ${n}`).toBe(200);
        expect(again.body.repeated, `write ${n}: said kept, and it was not`).toBeUndefined();
        const after = await kept(w, id);
        expect(after.calls, `write ${n}`).toHaveLength(1);
        expect(after.floors).toHaveLength(change.floorPrice ? 1 : 0);
      }
      vi.restoreAllMocks();
    },
  );

  it("never kept, and the unit changed since: says so, and keeps nothing", async () => {
    const id = await listing(w, "Active");
    await w.db.owner.query("update listings set version = 2 where id = $1", [id]);
    const res = await press(w, id, call("PriceKept"), { press: newPress(), version: 1 });
    expect(res).toMatchObject({
      status: 409,
      body: { error: "conflict", current: { version: 2 } },
    });
    expect((await kept(w, id)).calls).toHaveLength(0);
  });
});

describe("a call after one the page never heard the answer of", () => {
  const FALSE = "its own call was taken for somebody else's change";
  const OVER = "written over a change the person was never told of";
  /** The page stands at version 1; each of these was kept, and none of them was told. */
  async function unheard(...outcomes: OwnerCallOutcome[]) {
    const id = await listing(w, "Active");
    let moved = 0;
    for (const outcome of outcomes) {
      const res = await press(w, id, call(outcome), { press: newPress(), unheard: moved });
      expect(res.status, `${outcome}: ${FALSE}`).toBe(200);
      if (moves(call(outcome))) moved++;
    }
    return id;
  }

  it("other words, and one more of the same: kept over it, and over two of them", async () => {
    for (const next of ["PriceKept", "PriceLowered", "NoAnswer", "Deposited"] as const) {
      const id = await unheard("PriceKept", "PriceLowered", "NoAnswer");
      const res = await press(w, id, call(next), { press: newPress(), unheard: 2 });
      expect(res.status, `${next}: ${FALSE}`).toBe(200);
      const after = await kept(w, id);
      expect(after.calls).toHaveLength(4);
      const last = next === "NoAnswer" ? null : 4;
      expect(after.calls.map((c) => c.left_version)).toEqual([2, 3, null, last]);
      expect(after.row.version).toBe(last ?? 3);
    }
  });

  it("more of its own calls than the page knows of, or a page that knows of none: told", async () => {
    const id = await unheard("PriceKept", "PriceLowered");
    const before = await kept(w, id);
    for (const sent of [
      { press: newPress(), unheard: 1 },
      { press: newPress(), ask: "another" as const },
      { press: newPress() },
      {},
    ]) {
      const res = await press(w, id, call("PriceKept"), sent);
      expect(res.status, OVER).toBe(409);
      expect(res.body.error).toBe("conflict");
    }
    expect(await kept(w, id)).toEqual(before);
  });

  it.each([
    ["before it", "update owner_calls set left_version = 3 where listing_id = $1"],
    ["after it", ""],
    [
      "by a call",
      "update owner_calls set caller_user_id = gen_random_uuid() where listing_id = $1",
    ],
    [
      "by a message it recorded",
      "update owner_calls set source = 'ZaloMessage' where listing_id = $1",
    ],
  ])("something else changed the unit %s: told, and nothing is kept", async (_, how) => {
    const id = await unheard("PriceKept");
    if (how) await w.db.owner.query(how, [id]);
    if (!_.startsWith("by "))
      await w.db.owner.query("update listings set version = 3 where id = $1", [id]);
    const before = await kept(w, id);
    const res = await press(w, id, call("PriceLowered"), { press: newPress(), unheard: 5 });
    expect(res.status, OVER).toBe(409);
    expect(res.body).toMatchObject({
      error: "conflict",
      current: { version: before.row.version },
    });
    expect(await kept(w, id)).toEqual(before);
  });

  it("somebody else changed the unit, then only a noted call: told", async () => {
    const id = await listing(w, "Active");
    await w.db.owner.query("update listings set version = 2 where id = $1", [id]);
    expect((await press(w, id, call("NoAnswer"), { press: newPress(), version: 2 })).status).toBe(
      200,
    );
    const res = await press(w, id, call("PriceKept"), { press: newPress(), unheard: 1 });
    expect(res.status, OVER).toBe(409);
  });

  it("a result the unit takes once: says when it was kept, and that there is no second", async () => {
    for (const [outcome, once] of [
      ["Deposited", true],
      ["PriceKept", undefined],
    ] as const) {
      const id = await listing(w, "Active");
      const code = newPress();
      await press(w, id, call(outcome), { press: code });
      const res = await press(w, id, call(outcome), { press: code, ask: "yes" });
      expect(res.body.error).toBe("call-recorded");
      expect(res.body.once, outcome).toBe(once);
    }
  });
});

describe("a request that names no press", () => {
  it("is kept as before this row: twice when only noted, refused when it changes the unit", async () => {
    const noted = await listing(w, "Active");
    for (const _ of [1, 2]) expect((await press(w, noted, call("NoAnswer"))).status).toBe(200);
    const calls = (await kept(w, noted)).calls;
    expect(calls).toHaveLength(2);
    expect(calls.map((c) => c.request_key)).toEqual([null, null]);
    const moved = await listing(w, "Active");
    expect((await press(w, moved, call("PriceKept"))).status).toBe(200);
    expect((await press(w, moved, call("PriceKept"))).status).toBe(409);
  });
  it("from somebody who does not keep the unit, on an old version: told of the change first, as before", async () => {
    const id = await listing(w, "Active");
    await w.db.owner.query("update listings set version = 2 where id = $1", [id]);
    expect((await press(w, id, call("NoAnswer"), { as: "X" })).status).toBe(409);
    expect((await press(w, id, call("NoAnswer"), { as: "X", version: 2 })).status).toBe(403);
  });
  it("a code that is no code is refused, and nothing is kept", async () => {
    const id = await listing(w, "Active");
    expect((await press(w, id, call("NoAnswer"), { press: "1" })).status).toBe(400);
    expect((await kept(w, id)).calls).toHaveLength(0);
  });
});

describe("asked first: a call like it was just kept", () => {
  /** A call kept `secondsAgo`, then the same words sent under another press that asks. */
  async function asks(
    outcome: "NoAnswer" | "PriceKept",
    { ago = 0, set = "", now = {} as Partial<CallChange> } = {},
  ) {
    const id = await listing(w, "Active");
    await press(w, id, call(outcome, { note: "gọi lại sau" }), { press: newPress() });
    await w.db.owner.query(
      `update owner_calls set called_at = now() - make_interval(secs => $2)${set} where listing_id = $1`,
      [id, ago],
    );
    const before = await kept(w, id);
    const res = await press(w, id, call(outcome, { note: "gọi lại sau", ...now }), {
      press: newPress(),
      ask: "yes",
      version: before.row.version,
    });
    return { before, res, after: await kept(w, id) };
  }

  it.each(["NoAnswer", "PriceKept"] as const)(
    "%s: nothing is written, and it says when the first was kept",
    async (outcome) => {
      for (const ago of [0, 595]) {
        const { before, res, after } = await asks(outcome, { ago });
        expect(res.status, `${ago} s`).toBe(409);
        expect(res.body).toEqual({
          error: "call-recorded",
          calledAt: new Date(before.calls[0]!.called_at).toISOString(),
        });
        expect(after, "written while asking").toEqual(before);
      }
    },
  );

  it.each([
    ["ten minutes and a second ago", { ago: 601 }],
    ["another note", { now: { note: "máy bận" } }],
    ["no note", { now: { note: undefined } }],
    ["another outcome", { now: { outcome: "Talked" as const } }],
    ["somebody else's", { set: ", caller_user_id = gen_random_uuid()" }],
    ["read in a message of the owner", { set: ", source = 'ZaloMessage'" }],
  ])("%s: kept without a question", async (_, how) => {
    const { res, after } = await asks("NoAnswer", how);
    expect(res.status).toBe(200);
    expect(after.calls).toHaveLength(2);
  });

  it("this very press: «yes» asks, «another» says it is saved", async () => {
    const id = await listing(w, "Active");
    const code = newPress();
    await press(w, id, call("NoAnswer"), { press: code });
    const yes = await press(w, id, call("NoAnswer"), { press: code, ask: "yes" });
    expect(yes).toMatchObject({ status: 409, body: { error: "call-recorded" } });
    const another = await press(w, id, call("NoAnswer"), { press: code, ask: "another" });
    expect(another).toMatchObject({ status: 200, body: { repeated: true } });
    const own = await press(w, id, call("NoAnswer"), { press: code, ask: "own" });
    expect(own).toMatchObject({ status: 409, body: { error: "call-recorded" } });
    // Another press, asked about whichever word it carries.
    const other = await press(w, id, call("NoAnswer"), { press: newPress(), ask: "another" });
    expect(other).toMatchObject({ status: 409, body: { error: "call-recorded" } });
    expect((await kept(w, id)).calls).toHaveLength(1);
    // «own» asks about this press alone: a new one is kept beside a call like it.
    const alone = await press(w, id, call("NoAnswer"), { press: newPress(), ask: "own" });
    expect(alone.status).toBe(200);
    expect((await kept(w, id)).calls).toHaveLength(2);
  });
});

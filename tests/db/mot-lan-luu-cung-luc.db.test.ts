// Row mot-lan-luu-mot-dong (E2: AC-5) in the database: the same press reaches the server twice at once, on two real
// connections. The first is held right before it commits; the second is seen waiting on it before the first is let go.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, type World } from "./bang-quyen-world";
import { call, callWorld, kept, listing, newPress, press } from "./mot-lan-luu-world";

vi.mock("server-only", () => ({}));

let w: World;
beforeAll(async () => {
  w = await callWorld("cung_luc");
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

/** The same door, held after all it wrote and before it commits; `end(false)` rolls it back. */
function held() {
  let wrote!: () => void;
  let end!: (commit: boolean) => void;
  const written = new Promise<void>((r) => (wrote = r));
  const over = new Promise<boolean>((r) => (end = r));
  const via: typeof withCompany = (pool, ctx, fn) =>
    withCompany(pool, ctx, async (c) => {
      const out = await fn(c);
      wrote();
      if (!(await over)) throw new Error("the first save was given up");
      return out;
    });
  return { via, written, end };
}

/** Waits until a connection of this database is blocked by another. */
async function blocked(): Promise<void> {
  for (let i = 0; i < 200; i++) {
    const { rows } = await w.db.owner.query(
      `select 1 from pg_stat_activity where datname = current_database() and cardinality(pg_blocking_pids(pid)) > 0`,
    );
    if (rows.length) return;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error("the second never waited: the two did not meet");
}

const CASES = [call("NoAnswer"), call("PriceLowered", { floorPrice: 3_700_000_000 })];

describe("one press, twice at once", () => {
  it.each(CASES)("$outcome: one call, both told it is saved", async (change) => {
    const id = await listing(w, "Active");
    const code = newPress();
    const hold = held();
    const one = press(w, id, change, { press: code, via: hold.via });
    await hold.written;
    const two = press(w, id, change, { press: code });
    await blocked();
    hold.end(true);
    const [a, b] = await Promise.all([one, two]);
    const after = await kept(w, id);
    expect(after.calls.length, "two calls from one press").toBe(1);
    expect(after.floors).toHaveLength(change.floorPrice ? 1 : 0);
    expect([a.status, b.status], "two calls from one press").toEqual([200, 200]);
    expect([a.body.repeated, b.body.repeated]).toEqual([undefined, true]);
    // The first answers from what it computed, the second from the table: the same listing.
    expect(b.body.listing!.version).toBe(a.body.listing!.version);
    expect(b.body.listing).toMatchObject(
      Object.fromEntries(
        Object.entries(a.body.listing!).filter(([k]) =>
          ["id", "version", "standardStatus", "listPrice"].includes(k),
        ),
      ),
    );
  });

  it.each(CASES)("$outcome, the first given up: the second is kept, once", async (change) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const id = await listing(w, "Active");
    const code = newPress();
    const hold = held();
    const one = press(w, id, change, { press: code, via: hold.via });
    await hold.written;
    const two = press(w, id, change, { press: code });
    await blocked();
    hold.end(false);
    const [a, b] = await Promise.all([one, two]);
    vi.restoreAllMocks();
    expect([a.status, b.status]).toEqual([500, 200]);
    expect(b.body.repeated).toBeUndefined();
    expect((await kept(w, id)).calls).toHaveLength(1);
  });

  it("the table itself takes one press once", async () => {
    const id = await listing(w, "Active");
    const row = () =>
      w.db.owner.query(
        `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles, request_key)
         values ($1, $2, 'NoAnswer', $3, '{ListAgent}', $4)`,
        [w.A, id, w.id.LA, "a".repeat(64)],
      );
    await row();
    // Not `rejects`: a promise that is kept leaves the sentence out of what the case says.
    const again = await row().then(
      () => "kept",
      (error: Error) => error.message,
    );
    expect(again, "the table took one press twice").toContain("owner_calls_one_press");
  });
});

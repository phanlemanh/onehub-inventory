// POST /api/v1/listings without a database (row 12, plan A3, A4): every answer of the add door, the order of its
// writes and the one-transaction rules, on a scripted client. The database cases are in tests/db/them-can.db.test.ts.
import { describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";

import { createAddListingHandlers } from "./add-listing";

vi.mock("server-only", () => ({}));

const NEW_ID = "22222222-2222-4222-8222-222222222222";
const PENDING = "33333333-3333-4333-8333-333333333333";
const OTHER = "44444444-4444-4444-8444-444444444444";

const UNIT_ROW = {
  upi: "u1",
  unit_number: "1206",
  building_name: "S1.05",
  floor: "12",
  living_area: "110.4",
  bedrooms_total: 3,
  direction_faces: null,
  property_sub_type: "Condominium",
  subdivision_name: "[MAU] DA1",
  complex_name: null,
};

type Answer = { rows: unknown[]; rowCount: number } | Error;
type Script = (text: string, values: unknown[]) => Answer | undefined;

/** A client that answers each statement by the first rule that knows it; the rest answer empty. */
function scripted(rules: Script) {
  const queries: string[] = [];
  const params: unknown[][] = [];
  const client: DbClient = {
    query: async (text: string, values?: unknown[]) => {
      queries.push(text.trim());
      params.push(values ?? []);
      const a = rules(text, values ?? []);
      if (a instanceof Error) throw a;
      return a ?? { rows: [], rowCount: 0 };
    },
    release: () => {},
  } as DbClient;
  return { client, queries, params };
}

const pgError = (code: string, constraint?: string) =>
  Object.assign(new Error(code), { code, ...(constraint ? { constraint } : {}) });

/** The common answers: no other pass runs, the caller is a member, the catalog has u1, nothing is open or closed. */
const base =
  (over: Script = () => undefined): Script =>
  (text, values) =>
    over(text, values) ??
    (text.includes("pg_try_advisory_xact_lock")
      ? { rows: [{ held: true }], rowCount: 1 }
      : text.includes("from company_members")
        ? { rows: [{ name: "[Tên] 01" }], rowCount: 1 }
        : text.includes("from catalog_units u") && (values[0] as string[])?.includes("u1")
          ? { rows: [UNIT_ROW], rowCount: 1 }
          : text.trim().startsWith("insert into")
            ? { rows: [], rowCount: 1 }
            : undefined);

function handler(rules: Script, door: { scope?: "own" | "company"; refuse?: string } = {}) {
  const s = scripted(rules);
  const h = createAddListingHandlers({
    door: async () =>
      door.refuse
        ? (door.refuse as "forbidden")
        : {
            pool: { connect: async () => s.client },
            ctx: { userId: "me", companyId: "c" },
            scope: door.scope ?? "own",
          },
    withCompany: async (_pool, _ctx, fn) => fn(s.client),
    newId: () => NEW_ID,
  });
  const post = (body: unknown) =>
    h.add(
      new Request("http://x/api/v1/listings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
    );
  return { post, ...s };
}

const written = (q: string[]) => q.filter((t) => t.startsWith("insert into"));

describe("add-listing", () => {
  it("answers the door's refusal, and 400 for a body it cannot read", async () => {
    expect((await handler(base(), { refuse: "forbidden" }).post({})).status).toBe(403);
    expect((await handler(base(), { refuse: "unauthenticated" }).post({})).status).toBe(401);
    const h = handler(base());
    expect((await h.post("{not json")).status).toBe(400);
    expect((await h.post({ unit: { code: "" } })).status).toBe(400);
    expect((await h.post({ unit: { code: "A".repeat(81) } })).status).toBe(400);
    expect((await h.post({ unit: { upi: "u1" }, extra: 1 })).status).toBe(400);
    expect(h.queries).toEqual([]);
  });

  it("refuses another keeper for an own-scope role, a price it cannot read, and a keeper it cannot name", async () => {
    expect(
      (await handler(base()).post({ unit: { upi: "u1" }, listAgentUserId: OTHER })).status,
    ).toBe(403);
    const price = await handler(base()).post({ unit: { upi: "u1" }, listPrice: "bốn tỷ" });
    expect(price.status).toBe(400);
    expect(await price.json()).toMatchObject({ why: "price" });
    const nobody = handler(
      base((t) => (t.includes("import_list_agents") ? { rows: [], rowCount: 0 } : undefined)),
      { scope: "company" },
    );
    const keeper = await nobody.post({ unit: { upi: "u1" }, listAgentUserId: OTHER });
    expect(await keeper.json()).toMatchObject({ why: "keeper" });
  });

  it("adds a listing on a catalog unit: Incomplete, the keeper, the price, no import, one open link", async () => {
    const t = handler(base());
    const res = await t.post({ unit: { upi: "u1" }, listPrice: "4,65 tỷ" });
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ id: NEW_ID, code: "1206" });
    const [listing, link] = written(t.queries);
    expect(listing).toMatch(/^insert into listings/);
    const p = t.params[t.queries.indexOf(listing!)]!;
    expect(p.slice(0, 4)).toEqual([NEW_ID, "c", "Incomplete", 4_650_000_000]);
    expect(p[13]).toBeNull();
    expect(link).toMatch(/^insert into listing_units/);
    expect(t.params[t.queries.indexOf(link!)]).toEqual([NEW_ID, "c", "u1", true]);
  });

  it("answers 404 for a unit or a pending unit it cannot see", async () => {
    expect((await handler(base()).post({ unit: { upi: "nope" } })).status).toBe(404);
    expect((await handler(base()).post({ unit: { pendingUnitId: PENDING } })).status).toBe(404);
  });

  it("refuses a unit with an open listing with 409 and the draft's sentence", async () => {
    const t = handler(
      base((text) =>
        text.includes("from listing_units where open")
          ? { rows: [{ upi: "u1", listing_id: "open-1" }], rowCount: 1 }
          : undefined,
      ),
    );
    const res = await t.post({ unit: { upi: "u1", code: "S1.05-1206" } });
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({
      error: "conflict",
      message: "S1.05-1206 đã có tin đang mở.",
      listingId: "open-1",
    });
    expect(written(t.queries)).toEqual([]);
  });

  it("adds on a pending unit of the company, named by its id", async () => {
    const t = handler(
      base((text) =>
        text.includes("select raw_code from company_pending_units")
          ? { rows: [{ raw_code: "ZZ-12.08" }], rowCount: 1 }
          : undefined,
      ),
    );
    const res = await t.post({ unit: { pendingUnitId: PENDING } });
    expect(res.status).toBe(201);
    expect(written(t.queries)[1]).toMatch(/^insert into listing_pending_units/);
  });

  it("refuses a typed code the catalog has, and reuses the company's pending unit of a typed code", async () => {
    const inCatalog = handler(
      base((text) =>
        text.includes("from company_catalog_aliases")
          ? { rows: [{ unit_key: "unt_1" }], rowCount: 1 }
          : undefined,
      ),
    );
    const refused = await inCatalog.post({ unit: { code: "A-RIENG-01" } });
    expect(refused.status).toBe(400);
    expect(await refused.json()).toMatchObject({ why: "unit-in-catalog" });
    const reuse = handler(
      base((text) =>
        text.includes("from company_pending_units") && text.includes("upper(raw_code)")
          ? { rows: [{ id: PENDING, unit_key: null }], rowCount: 1 }
          : undefined,
      ),
    );
    expect((await reuse.post({ unit: { code: "ZZ-12.08" } })).status).toBe(201);
    expect(reuse.queries.some((q) => q.startsWith("insert into company_pending_units"))).toBe(
      false,
    );
  });

  it("makes a pending unit of a new code inside a savepoint, and takes the other one when it lost the race", async () => {
    const fresh = handler(
      base((text) =>
        text.includes("insert into company_pending_units")
          ? { rows: [{ id: PENDING }], rowCount: 1 }
          : undefined,
      ),
    );
    const made = await fresh.post({
      unit: { code: "ZZ-1", buildingText: "[MAU] T1", unitText: "1" },
    });
    expect(made.status).toBe(201);
    expect(fresh.queries).toContain("savepoint add_pending_unit");
    expect(fresh.queries).toContain("release savepoint add_pending_unit");
    expect(
      fresh.params[fresh.queries.findIndex((q) => q.includes("insert into company_pending_units"))],
    ).toEqual(["ZZ-1", "[MAU] T1", "1"]);

    let looked = 0;
    const race = handler(
      base((text) => {
        if (text.includes("insert into company_pending_units")) return pgError("23505");
        if (text.includes("from company_pending_units") && text.includes("upper(raw_code)"))
          return (looked += 1) === 1
            ? { rows: [], rowCount: 0 }
            : { rows: [{ id: PENDING, unit_key: null }], rowCount: 1 };
        return undefined;
      }),
    );
    expect((await race.post({ unit: { code: "ZZ-RACE" } })).status).toBe(201);
    expect(race.queries).toContain("rollback to savepoint add_pending_unit");

    const unknown = handler(
      base((text) =>
        text.includes("insert into company_pending_units") ? pgError("23503") : undefined,
      ),
    );
    const res = await unknown.post({ unit: { code: "ZZ-2" } });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ why: "target-unknown" });
  });

  it("turns the one-open index's refusal into 409, and anything else into 500", async () => {
    const race = handler(
      base((text) =>
        text.startsWith("insert into listing_units")
          ? pgError("23505", "listing_units_one_open")
          : undefined,
      ),
    );
    const lost = await race.post({ unit: { upi: "u1" } });
    expect(lost.status).toBe(409);
    expect(await lost.json()).toMatchObject({ message: "1206 đã có tin đang mở." });
    expect(race.queries).toContain("rollback to savepoint add_listing");
    const broken = handler(
      base((text) => (text.startsWith("insert into listings") ? pgError("22P02") : undefined)),
    );
    expect((await broken.post({ unit: { upi: "u1" } })).status).toBe(500);
  });

  it("with reuse, writes the new listing from the latest closed one; without one, as usual", async () => {
    const closed = (text: string) =>
      text.includes("standard_status = any")
        ? {
            rows: [
              {
                id: "old-1",
                standard_status: "Closed",
                list_price: "3900000000",
                on: "2026-11-01",
              },
            ],
            rowCount: 1,
          }
        : undefined;
    const t = handler(base(closed));
    expect((await t.post({ unit: { upi: "u1" }, reuse: true })).status).toBe(201);
    const from = t.queries.find((q) => q.startsWith("insert into listings"))!;
    expect(from).toMatch(/from listings o where o\.id = \$7/);
    expect(t.params[t.queries.indexOf(from)]![6]).toBe("old-1");

    const none = handler(base());
    expect((await none.post({ unit: { upi: "u1" }, reuse: true })).status).toBe(201);
    expect(none.queries.find((q) => q.startsWith("insert into listings"))).not.toMatch(
      /from listings o/,
    );

    const gone = handler(
      base(
        (text) =>
          (text.trim().startsWith("insert into listings") && text.includes("from listings o")
            ? { rows: [], rowCount: 0 }
            : undefined) ?? closed(text),
      ),
    );
    expect((await gone.post({ unit: { upi: "u1" }, reuse: true })).status).toBe(500);
  });
});

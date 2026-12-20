// GET /api/v1/catalog/units without a database (row 12, plan A2, A4): every answer of the search door on a scripted
// client — units of a code, a pending unit, the open listing and the latest closed one, near codes. The database cases
// are in tests/db/them-can.db.test.ts.
import { describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";

import { createUnitSearchHandlers, type UnitSearch } from "./unit-search";

vi.mock("server-only", () => ({}));

const PENDING = "33333333-3333-4333-8333-333333333333";

const unitRow = (key: string, upi: string) => ({
  unit_key: key,
  upi,
  unit_number: upi.toUpperCase(),
  building_name: "S1.05",
  floor: null,
  living_area: null,
  bedrooms_total: null,
  direction_faces: null,
  property_sub_type: "Condominium",
  subdivision_name: "[MAU] DA1",
  complex_name: null,
});

type Answer = { rows: unknown[]; rowCount: number } | Error;

function handler(rules: (text: string) => Answer | undefined, refuse?: string) {
  const client = {
    query: async (text: string) => {
      const a = rules(text);
      if (a instanceof Error) throw a;
      return a ?? { rows: [], rowCount: 0 };
    },
    release: () => {},
  } as DbClient;
  const h = createUnitSearchHandlers({
    door: async () =>
      refuse
        ? (refuse as "forbidden")
        : {
            pool: { connect: async () => client },
            ctx: { userId: "me", companyId: "c" },
            scope: "company",
          },
    withCompany: async (_pool, _ctx, fn) => fn(client),
  });
  const get = async (code: string) => {
    const res = await h.search(
      new Request(`http://x/api/v1/catalog/units?code=${encodeURIComponent(code)}`),
    );
    return { status: res.status, body: (await res.json()) as UnitSearch & { error?: string } };
  };
  return { get };
}

const byKey = (text: string, rows: unknown[]) =>
  text.includes("u.unit_key = any") ? { rows, rowCount: rows.length } : undefined;

describe("unit-search", () => {
  it("answers the door's refusal, 400 for a code missing or too long, 500 when the database fails", async () => {
    expect((await handler(() => undefined, "forbidden").get("X")).status).toBe(403);
    expect((await handler(() => undefined).get(" ")).status).toBe(400);
    expect((await handler(() => undefined).get("A".repeat(81))).status).toBe(400);
    expect((await handler(() => new Error("down")).get("X")).status).toBe(500);
  });

  it("gives the units of a code in the lookup's order, with the open listing and the latest closed one", async () => {
    const t = handler(
      (text) =>
        (text.includes("select distinct unit_key from company_catalog_aliases")
          ? { rows: [{ unit_key: "unt_b" }, { unit_key: "unt_a" }], rowCount: 2 }
          : undefined) ??
        byKey(text, [unitRow("unt_a", "ua"), unitRow("unt_b", "ub")]) ??
        (text.includes("from listing_units where open")
          ? { rows: [{ upi: "ub", listing_id: "open-b" }], rowCount: 1 }
          : undefined) ??
        (text.includes("with pend as")
          ? {
              rows: [
                { id: "old", standard_status: "Withdrawn", list_price: null, on: "2026-11-15" },
              ],
              rowCount: 1,
            }
          : undefined),
    );
    const { status, body } = await t.get("A-RIENG");
    expect(status).toBe(200);
    expect(body.units.map((u) => (u.kind === "unit" ? u.unitKey : ""))).toEqual(["unt_b", "unt_a"]);
    expect(body.units[0]).toMatchObject({ openListingId: "open-b" });
    expect(body.units[1]).not.toHaveProperty("openListingId");
    expect(body.units[0]!.previous).toEqual({
      id: "old",
      standardStatus: "Withdrawn",
      on: "2026-11-15",
      listPrice: null,
      reuseByDefault: true,
    });
    expect(body.near).toEqual([]);
  });

  it("gives a pending unit not matched yet, and a matched one as its catalog unit", async () => {
    const pending = (unitKey: string | null) => (text: string) =>
      text.includes("upper(raw_code)")
        ? { rows: [{ id: PENDING, unit_key: unitKey }], rowCount: 1 }
        : text.includes("select id::text, raw_code, building_text, unit_text")
          ? {
              rows: [
                { id: PENDING, raw_code: "ZZ-12.08", building_text: "[MAU] T1", unit_text: null },
              ],
              rowCount: 1,
            }
          : text.includes("with pend as")
            ? { rows: [], rowCount: 0 }
            : text.includes("pending_unit_id = any")
              ? { rows: [{ id: PENDING, listing_id: "open-p" }], rowCount: 1 }
              : byKey(text, [unitRow("unt_m", "um")]);
    const loose = await handler(pending(null)).get("ZZ-12.08");
    expect(loose.body.units).toEqual([
      {
        kind: "pending",
        pendingId: PENDING,
        rawCode: "ZZ-12.08",
        buildingText: "[MAU] T1",
        openListingId: "open-p",
      },
    ]);
    const matched = await handler(pending("unt_m")).get("ZZ-12.08");
    expect(matched.body.units).toEqual([
      expect.objectContaining({
        kind: "unit",
        unitKey: "unt_m",
        pendingId: PENDING,
        openListingId: "open-p",
      }),
    ]);
  });

  it("gives near codes when nothing matches: a catalog unit and a pending unit, each with what it names", async () => {
    const t = handler(
      (text) =>
        (text.includes("with codes as")
          ? {
              rows: [
                { kind: "unit", id: "unt_n", code: "S1.05-1206" },
                { kind: "pending", id: PENDING, code: "S1.05-1260X" },
              ],
              rowCount: 2,
            }
          : undefined) ??
        byKey(text, [unitRow("unt_n", "un")]) ??
        (text.includes("select id::text, raw_code, building_text, unit_text")
          ? {
              rows: [
                { id: PENDING, raw_code: "S1.05-1260X", building_text: null, unit_text: null },
              ],
              rowCount: 1,
            }
          : undefined),
    );
    const { body } = await t.get("S1.05-1260");
    expect(body.units).toEqual([]);
    expect(body.near).toEqual([
      expect.objectContaining({ kind: "unit", unitKey: "unt_n", code: "S1.05-1206" }),
      expect.objectContaining({ kind: "pending", pendingId: PENDING, code: "S1.05-1260X" }),
    ]);
  });

  // Row DT-7, S4 round 4: a pending unit matched to a catalog unit that is itself among the near codes names the same
  // place; the list gives that place once, so the draft has no two rows with one key.
  it("gives a near place once when a matched pending unit and its catalog unit are both near", async () => {
    const t = handler(
      (text) =>
        (text.includes("with codes as")
          ? {
              rows: [
                { kind: "unit", id: "unt_n", code: "S1.05-1206" },
                { kind: "pending", id: PENDING, code: "S1.05-1260X" },
              ],
              rowCount: 2,
            }
          : undefined) ??
        byKey(text, [unitRow("unt_n", "un")]) ??
        (text.includes("select id::text, raw_code, building_text, unit_text")
          ? {
              rows: [
                {
                  id: PENDING,
                  raw_code: "S1.05-1260X",
                  building_text: null,
                  unit_text: null,
                  unit_key: "unt_n",
                },
              ],
              rowCount: 1,
            }
          : undefined),
    );
    const { body } = await t.get("S1.05-1260");
    const places = body.near.map((n) =>
      n.kind === "unit" ? `unit:${n.upi}` : `pending:${n.pendingId}`,
    );
    expect(places, "one row for each place among the near codes").toEqual(["unit:un"]);
    expect(body.near[0]).toEqual(expect.objectContaining({ kind: "unit", code: "S1.05-1206" }));
  });
});

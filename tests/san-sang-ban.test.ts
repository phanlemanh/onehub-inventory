// Row 15, AC-10 (_acceptance/anh-va-san-sang-ban, E10): one ready-to-list rule for the record's button and the server.
// readyToList names what is missing in a fixed order — unit number, list price, legal status, occupant type — and photos
// never count. The button's write door (PATCH with via "record-ready") checks the same rule on the locked row and
// refuses a move to Active with 400 listing-not-ready and the missing list; the grid (no via) moves as before (Hỏi-3).
import { describe, expect, it, vi } from "vitest";

import type { DbClient } from "../src/modules/identity/server";

import { createListingsHandlers } from "../src/modules/listings/server";
import { READY_CONDITIONS, readyToList, type ReadyCondition } from "../src/modules/listings";

vi.mock("server-only", () => ({}));

const FULL = {
  unitNumber: "A-12.05",
  listPrice: 3_000_000_000,
  legalStatus: "Sổ hồng",
  occupantType: "Vacant" as const,
};

/**
 * The matrix written up front: every one of the 16 combinations of the four conditions present or absent, by a bit
 * per condition in the order of READY_CONDITIONS, with the exact missing list it must give.
 */
const MATRIX: { have: boolean[]; missing: ReadyCondition[] }[] = [
  {
    have: [false, false, false, false],
    missing: ["unitNumber", "listPrice", "legalStatus", "occupantType"],
  },
  { have: [false, false, false, true], missing: ["unitNumber", "listPrice", "legalStatus"] },
  { have: [false, false, true, false], missing: ["unitNumber", "listPrice", "occupantType"] },
  { have: [false, false, true, true], missing: ["unitNumber", "listPrice"] },
  { have: [false, true, false, false], missing: ["unitNumber", "legalStatus", "occupantType"] },
  { have: [false, true, false, true], missing: ["unitNumber", "legalStatus"] },
  { have: [false, true, true, false], missing: ["unitNumber", "occupantType"] },
  { have: [false, true, true, true], missing: ["unitNumber"] },
  { have: [true, false, false, false], missing: ["listPrice", "legalStatus", "occupantType"] },
  { have: [true, false, false, true], missing: ["listPrice", "legalStatus"] },
  { have: [true, false, true, false], missing: ["listPrice", "occupantType"] },
  { have: [true, false, true, true], missing: ["listPrice"] },
  { have: [true, true, false, false], missing: ["legalStatus", "occupantType"] },
  { have: [true, true, false, true], missing: ["legalStatus"] },
  { have: [true, true, true, false], missing: ["occupantType"] },
  { have: [true, true, true, true], missing: [] },
];

const build = (have: boolean[]) => {
  const out: Partial<typeof FULL> = {};
  READY_CONDITIONS.forEach((c, i) => {
    if (have[i]) Object.assign(out, { [c]: FULL[c] });
  });
  return out;
};

describe("san-sang-ban · readyToList", () => {
  it("the conditions are the four of the contract, in order", () => {
    expect(READY_CONDITIONS).toEqual(["unitNumber", "listPrice", "legalStatus", "occupantType"]);
  });

  it("the matrix has all 16 combinations, each once", () => {
    expect(new Set(MATRIX.map((m) => m.have.join())).size).toBe(16);
  });

  it.each(MATRIX)("have $have → missing $missing", ({ have, missing }) => {
    const result = readyToList(build(have));
    expect(result).toEqual(missing.length === 0 ? { ready: true } : { ready: false, missing });
  });

  it("photos do not change the result", () => {
    const withPhotos = { ...FULL, legalStatus: undefined, photos: [{ id: "p" }], coverPhoto: "p" };
    expect(readyToList(withPhotos)).toEqual({ ready: false, missing: ["legalStatus"] });
    expect(readyToList({ ...FULL, photos: [] } as typeof FULL)).toEqual({ ready: true });
  });

  it("an empty or blank text counts as missing", () => {
    expect(readyToList({ ...FULL, unitNumber: "", legalStatus: "   " })).toEqual({
      ready: false,
      missing: ["unitNumber", "legalStatus"],
    });
    // A price of zero is a value, not an absence (as completeness counts it).
    expect(readyToList({ ...FULL, listPrice: 0 })).toEqual({ ready: true });
  });
});

const ID = "33333333-3333-4333-8333-333333333333";
const UPI = "VN-HN-0001";

function row(over: Record<string, unknown> = {}) {
  return {
    id: ID,
    company_id: "c",
    standard_status: "Incomplete",
    list_price: "3000000000",
    close_price: null,
    close_date: null,
    withdrawn_reason: null,
    fee_inclusion: "Included",
    furnished: null,
    occupant_type: "Vacant",
    legal_status: "Sổ hồng",
    financing: null,
    custom_fields: {},
    list_agent_user_id: "me",
    list_agent_full_name: "[Tên] 01",
    original_entry_timestamp: new Date("2026-11-01T00:00:00.000Z"),
    last_confirmed_at: null,
    version: 1,
    upi: UPI,
    pending_code: null,
    pending_building: null,
    pending_unit_key: null,
    ...over,
  };
}

const CATALOG_UNIT = {
  upi: UPI,
  unit_number: "A-12.05",
  building_name: "A",
  floor: "12",
  living_area: null,
  bedrooms_total: null,
  direction_faces: null,
  property_sub_type: "Apartment",
  subdivision_name: "[Dự án]",
  complex_name: null,
};

function handlers(found: ReturnType<typeof row>) {
  const updates: string[] = [];
  const client: DbClient = {
    query: async (text) => {
      if (/from catalog_units/.test(text)) return { rows: [CATALOG_UNIT], rowCount: 1 };
      if (/^\s*select/.test(text)) return { rows: [found], rowCount: 1 };
      updates.push(text);
      return { rows: [], rowCount: 1 };
    },
    release: () => {},
  };
  const h = createListingsHandlers({
    door: async () => ({
      pool: { connect: async () => client },
      ctx: { userId: "me", companyId: "c" },
      scope: "company",
    }),
    withCompany: async (_pool, _ctx, fn) => fn(client),
    now: () => new Date("2026-12-05T03:00:00.000Z"),
  });
  const toActive = (via?: string) =>
    h.change(
      new Request(`http://x/api/v1/listings/${ID}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          version: 1,
          change: { field: "standardStatus", standardStatus: "Active" },
          ...(via ? { via } : {}),
        }),
      }),
      ID,
    );
  return { toActive, updates };
}

describe("san-sang-ban · the button's write door", () => {
  it("via record-ready and no legal status → 400 listing-not-ready with the missing list, nothing written", async () => {
    const t = handlers(row({ legal_status: null }));
    const res = await t.toActive("record-ready");
    const body = (await res.json()) as { error?: string; missing?: unknown };
    expect({ status: res.status, ...body }, "server moved an unready listing to Active").toEqual({
      status: 400,
      error: "listing-not-ready",
      missing: ["legalStatus"],
    });
    expect(t.updates, "server moved an unready listing to Active").toEqual([]);
  });

  it("via record-ready and blank legal status from Hold → 400, nothing written", async () => {
    const t = handlers(row({ standard_status: "Hold", legal_status: "  ", occupant_type: null }));
    const res = await t.toActive("record-ready");
    expect(res.status, "server moved an unready listing to Active").toBe(400);
    expect(await res.json()).toEqual({
      error: "listing-not-ready",
      missing: ["legalStatus", "occupantType"],
    });
    expect(t.updates, "server moved an unready listing to Active").toEqual([]);
  });

  it("via record-ready on a pending unit without a code → unitNumber is missing", async () => {
    const t = handlers(row({ upi: "pending:9", pending_code: null }));
    const res = await t.toActive("record-ready");
    expect(await res.json()).toEqual({ error: "listing-not-ready", missing: ["unitNumber"] });
  });

  it("via record-ready and ready → 200 Active", async () => {
    const t = handlers(row());
    const res = await t.toActive("record-ready");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { listing: { standardStatus: string } };
    expect(body.listing.standardStatus).toBe("Active");
    // One write of the listing and one «Đổi trạng thái» of row 3c's history, in the same transaction; nothing else.
    expect(t.updates).toHaveLength(2);
    expect(t.updates.filter((q) => /update listings/.test(q))).toHaveLength(1);
    expect(t.updates.filter((q) => /insert into listing_events/.test(q))).toHaveLength(1);
  });

  it("via record-ready from Hold and ready → 200 Active", async () => {
    const t = handlers(row({ standard_status: "Hold" }));
    expect((await t.toActive("record-ready")).status).toBe(200);
  });

  it("without via and missing → today's behaviour, the grid moves straight to Active (Hỏi-3)", async () => {
    const t = handlers(row({ legal_status: null, occupant_type: null }));
    const res = await t.toActive();
    expect(res.status).toBe(200);
    // One write of the listing and one «Đổi trạng thái» of row 3c's history, in the same transaction; nothing else.
    expect(t.updates).toHaveLength(2);
    expect(t.updates.filter((q) => /update listings/.test(q))).toHaveLength(1);
    expect(t.updates.filter((q) => /insert into listing_events/.test(q))).toHaveLength(1);
  });

  it("a via other than record-ready is a bad request", async () => {
    const t = handlers(row());
    expect((await t.toActive("grid")).status).toBe(400);
    expect(t.updates).toEqual([]);
  });
});

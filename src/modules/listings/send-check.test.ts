// Row 16 (gui-link): which listings may go into a share link, without a database — the client answers the listing read
// and the catalog read from memory. The same rule on Postgres: tests/db/gui-link-cua-ghi.db.test.ts.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/server";

import { PENDING_UNIT, type ListingRow } from "./inventory-read";
import { checkSendable } from "./send-check";

const id = (n: number) => `11111111-1111-4111-8111-${String(n).padStart(12, "0")}`;

function row(n: number, over: Partial<ListingRow>): ListingRow {
  return {
    id: id(n),
    company_id: "00000000-0000-4000-8000-00000000000a",
    standard_status: "Active",
    list_price: "3250000000",
    close_price: null,
    close_date: null,
    withdrawn_reason: null,
    fee_inclusion: null,
    furnished: null,
    occupant_type: "Vacant",
    legal_status: "Sổ hồng",
    financing: null,
    custom_fields: {},
    list_agent_user_id: null,
    list_agent_full_name: null,
    original_entry_timestamp: new Date("2026-12-01T00:00:00Z"),
    last_confirmed_at: null,
    version: 1,
    living_area: null,
    living_area_source: null,
    floor: null,
    floor_source: null,
    bedrooms_total: null,
    bedrooms_total_source: null,
    direction_faces: null,
    direction_faces_source: null,
    property_sub_type: null,
    property_sub_type_source: null,
    upi: `UPI-${n}`,
    pending_code: null,
    pending_building: null,
    pending_unit_key: null,
    ...over,
  } as ListingRow;
}

const ROWS = [
  row(1, {}),
  row(2, { list_price: null }),
  row(3, { standard_status: "Hold" }),
  row(4, { upi: `${PENDING_UNIT}abc`, pending_code: "ZZ-12.08" }),
  row(5, { upi: `${PENDING_UNIT}def`, pending_code: null }),
  row(6, { upi: "UPI-KHONG-CO" }),
];

const client = {
  query: (async (text: string, params: unknown[] = []) => {
    const asked = params[0] as string[];
    if (text.includes("from catalog_units"))
      return {
        rows: asked
          .filter((u) => /^UPI-\d$/.test(u))
          .map((upi) => ({
            upi,
            unit_number: `0${upi.slice(4)}05`,
            building_name: "B1",
            subdivision_name: "S1",
          })),
      };
    return { rows: ROWS.filter((r) => asked.includes(r.id)) };
  }) as DbClient["query"],
} as DbClient;

describe("checkSendable", () => {
  it("answers each listing asked, in the order asked: not found, its status, and what it misses", async () => {
    const asked = [id(9), id(3), id(2), id(1), id(4), id(5), id(6)];
    expect(await checkSendable(client, asked)).toEqual([
      { id: id(9), found: false },
      { id: id(3), found: true, status: "Hold", missing: [] },
      { id: id(2), found: true, status: "Active", missing: ["listPrice"] },
      { id: id(1), found: true, status: "Active", missing: [] },
      { id: id(4), found: true, status: "Active", missing: [] },
      { id: id(5), found: true, status: "Active", missing: ["unitNumber"] },
      { id: id(6), found: true, status: "Active", missing: ["unitNumber"] },
    ]);
  });
});

// Row ZL-7 (_acceptance/the-can-va-anh-chu-gui AC-1): some listings read exactly as the inventory shows them, on a fake
// client. The same read on Postgres, beside the whole inventory, is in tests/db/the-can-anh-the.db.test.ts.
import { describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";

import { readAsShown } from "./as-shown";

vi.mock("server-only", () => ({}));

const NOW = "11111111-1111-4111-8111-111111111111";
const BEFORE = "22222222-2222-4222-8222-222222222222";

const row = (id: string, status: string, day: string) => ({
  id,
  company_id: "c",
  upi: "upi-1",
  standard_status: status,
  list_price: "3200000000",
  close_price: null,
  close_date: null,
  legal_status: null,
  financing: null,
  custom_fields: {},
  original_entry_timestamp: new Date(day),
  last_confirmed_at: null,
  version: 1,
  living_area: null,
  floor: null,
  bedrooms_total: null,
  direction_faces: null,
  property_sub_type: null,
  pending_code: null,
  pending_unit_key: null,
});

/** Answers the listing read with `rows`, the catalog with one unit, and keeps what was asked. */
function client(rows: unknown[]) {
  const asked: { text: string; values: unknown[] | undefined }[] = [];
  const c = {
    query: async (text: string, values?: unknown[]) => {
      asked.push({ text, values });
      if (text.includes("union all")) return { rows, rowCount: rows.length };
      if (text.includes("u.unit_key = any")) return { rows: [], rowCount: 0 };
      return {
        rows: [
          {
            upi: "upi-1",
            unit_key: "unt_1",
            unit_number: "A-01",
            building_name: "[MAU] B1",
            subdivision_name: "[MAU] P1",
            floor: "7",
            living_area: "68",
            bedrooms_total: 2,
            direction_faces: null,
            property_sub_type: "Condominium",
          },
        ],
        rowCount: 1,
      };
    },
    release: () => {},
  } as unknown as DbClient;
  return { c, asked };
}

describe("readAsShown", () => {
  it("gives the listing, its code and what the catalog says, by id, an earlier listing of a unit too", async () => {
    const { c } = client([
      row(NOW, "Active", "2026-11-01T00:00:00.000Z"),
      row(BEFORE, "Withdrawn", "2026-10-01T00:00:00.000Z"),
    ]);
    const shown = await readAsShown(c, "me", [NOW, BEFORE]);
    expect([...shown.keys()].sort()).toEqual([NOW, BEFORE]);
    expect(shown.get(NOW)).toMatchObject({
      listing: { id: NOW, listPrice: 3_200_000_000, buildingName: "[MAU] B1" },
      code: "A-01",
      catalog: { livingArea: 68, floor: "7", bedroomsTotal: 2, propertySubType: "Condominium" },
    });
    expect(shown.get(BEFORE)!.listing.standardStatus).toBe("Withdrawn");
  });

  it("asks the database for those listings alone", async () => {
    const { c, asked } = client([row(NOW, "Active", "2026-11-01T00:00:00.000Z")]);
    await readAsShown(c, "me", [NOW]);
    const read = asked.find((q) => q.text.includes("union all"))!;
    expect(read.values).toEqual([[NOW]]);
  });

  it("no id, or none that is one: nothing, and nothing is asked", async () => {
    const { c, asked } = client([]);
    expect((await readAsShown(c, "me", [])).size).toBe(0);
    expect((await readAsShown(c, "me", ["../x", ""])).size).toBe(0);
    expect(asked).toEqual([]);
  });
});

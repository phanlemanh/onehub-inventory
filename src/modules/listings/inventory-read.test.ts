// The inventory read on a fake client (rows 10, 11, 3h): a listing on a catalog unit shows that unit; one on a pending
// unit shows the company's code with no catalog values while it waits, and, once the catalog matched it, the matched
// unit's five attributes beside its own values — so only then can an own value differ from the catalog's.
import { describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";

import { PENDING_UNIT, readInventory } from "./inventory-read";
import { effectiveAttributes } from "./unit-attributes";

vi.mock("server-only", () => ({}));

const listingRow = (over: Record<string, unknown>) => ({
  company_id: "c",
  standard_status: "Incomplete",
  list_price: null,
  close_price: null,
  close_date: null,
  withdrawn_reason: null,
  fee_inclusion: null,
  furnished: null,
  occupant_type: null,
  legal_status: null,
  financing: null,
  custom_fields: {},
  list_agent_user_id: "me",
  list_agent_full_name: "[Tên]",
  original_entry_timestamp: new Date("2026-11-01T00:00:00.000Z"),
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
  pending_code: null,
  pending_building: null,
  pending_unit_key: null,
  ...over,
});

const unitRow = (
  upi: string,
  unitKey: string,
  livingArea: string,
  complexName: string | null = null,
) => ({
  upi,
  unit_key: unitKey,
  unit_number: "A-01",
  building_name: "[MAU] B1",
  floor: "7",
  living_area: livingArea,
  bedrooms_total: 2,
  direction_faces: null,
  property_sub_type: "Condominium",
  subdivision_name: "[MAU] P1",
  complex_name: complexName,
});

function client(): DbClient {
  return {
    query: async (text: string, values?: unknown[]) => {
      if (text.includes("union all"))
        return {
          rows: [
            listingRow({ id: "on-catalog", upi: "upi-1" }),
            listingRow({
              id: "waiting",
              upi: `${PENDING_UNIT}p-1`,
              pending_code: "SA5-01.01",
              living_area: "75",
              living_area_source: "Typed",
            }),
            listingRow({
              id: "matched",
              upi: `${PENDING_UNIT}p-2`,
              pending_code: "SA5-02.02",
              pending_building: "Sapphire 5",
              pending_unit_key: "unt_9",
              living_area: "75",
              living_area_source: "Typed",
              bedrooms_total: 2,
              bedrooms_total_source: "Typed",
            }),
          ],
          rowCount: 3,
        };
      const keys = (values?.[0] as string[] | undefined) ?? [];
      if (text.includes("u.unit_key = any"))
        return {
          rows: keys.includes("unt_9") ? [unitRow("upi-9", "unt_9", "70", "[MAU] Cụm 9")] : [],
          rowCount: 1,
        };
      return { rows: [unitRow("upi-1", "unt_1", "68", "[MAU] Cụm 1")], rowCount: 1 };
    },
    release: () => {},
  } as unknown as DbClient;
}

describe("readInventory · who keeps each listing", () => {
  // S4-r6 t6 (row 18b, AC-9): a record turns to an earlier listing, whose holder may be someone else.
  it("ai xoá được căn: says the holder of an earlier listing too, not only of the current one", async () => {
    const two = {
      query: async (text: string) =>
        text.includes("union all")
          ? {
              rows: [
                listingRow({ id: "now", upi: "upi-1", standard_status: "Active" }),
                listingRow({
                  id: "before",
                  upi: "upi-1",
                  standard_status: "Withdrawn",
                  list_agent_user_id: "someone",
                  list_agent_full_name: "[Tên] 02",
                  original_entry_timestamp: new Date("2026-10-01T00:00:00.000Z"),
                }),
              ],
              rowCount: 2,
            }
          : { rows: [unitRow("upi-1", "unt_1", "68")], rowCount: 1 },
      release: () => {},
    } as unknown as DbClient;
    const data = await readInventory(two, "me");
    expect(data.earlier.map((l) => l.id)).toEqual(["before"]);
    expect(data.keepers).toEqual({
      now: { kind: "viewer" },
      before: { kind: "other", name: "[Tên] 02" },
    });
  });
});

describe("readInventory", () => {
  // Row BH-2, AC-1 (approved at its scope gate, 18/12): matched, a pending unit shows its catalog unit's code, as a listing
  // on that unit does, and is still found by the code the company typed; waiting, it shows the typed code (row 3h).
  it("a waiting pending unit shows the company's code; matched, it shows the catalog unit's code and lends its attributes, never its name", async () => {
    const data = await readInventory(client(), "me");
    const unitOf = (id: string) => {
      const upi = data.listingUnits.find((x) => x.listingId === id)!.upi;
      return data.units.find((u) => u.upi === upi)!;
    };
    const listing = (id: string) => data.current.find((l) => l.id === id)!;
    expect(unitOf("on-catalog")).toMatchObject({ unitNumber: "A-01", livingArea: 68 });
    expect(unitOf("waiting")).toEqual({
      upi: `${PENDING_UNIT}p-1`,
      unitNumber: "SA5-01.01",
      buildingName: "",
    });
    expect(unitOf("matched")).toMatchObject({
      unitNumber: "A-01",
      unitCodes: ["SA5-02.02"],
      buildingName: "Sapphire 5",
      livingArea: 70,
      floor: "7",
      bedroomsTotal: 2,
      propertySubType: "Condominium",
    });
    expect(unitOf("matched")).not.toHaveProperty("directionFaces");
    // Waiting: nothing to differ from. Matched: the area differs, the bedroom count is the catalog's own.
    expect(effectiveAttributes(listing("waiting"), unitOf("waiting")).livingArea.differs).toBe(
      false,
    );
    const matched = effectiveAttributes(listing("matched"), unitOf("matched"));
    expect(matched.livingArea).toMatchObject({ value: 75, catalogValue: 70, differs: true });
    expect(matched.bedroomsTotal.differs).toBe(false);
    expect(matched.floor).toMatchObject({ value: "7", source: "Catalog" });
  });

  it("a listing carries the complex of its catalog unit, direct or through a matched pending unit (row NT-G)", async () => {
    const data = await readInventory(client(), "me");
    const listing = (id: string) => data.current.find((l) => l.id === id)!;
    expect(listing("on-catalog").complexName).toBe("[MAU] Cụm 1");
    expect(listing("matched").complexName).toBe("[MAU] Cụm 9");
    expect(listing("waiting")).not.toHaveProperty("complexName");
  });
});

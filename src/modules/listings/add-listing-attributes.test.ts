// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh, AC-4, AC-5, Hỏi-2 a, Hỏi-5 a): the unit values typed in the «Thêm
// căn» draft, on the add door without a database. The database cases are in tests/db/bo-truong-theo-loai-hinh.db.test.ts.
import { describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";

import { createAddListingHandlers } from "./add-listing";
import { typedAttributesFor } from "./add-listing-attributes";

vi.mock("server-only", () => ({}));

describe("typedAttributesFor", () => {
  it("keeps only the fields of the chosen kind, else of the catalog's (Hỏi-2 a)", () => {
    const typed = { livingArea: 72.5, floor: "12", directionFaces: "Đông Nam", bedroomsTotal: 2 };
    expect(typedAttributesFor({ ...typed, propertySubType: "Townhouse" }, "Condominium")).toEqual({
      ok: true,
      values: {
        livingArea: 72.5,
        directionFaces: "Đông Nam",
        bedroomsTotal: 2,
        propertySubType: "Townhouse",
      },
    });
    expect(typedAttributesFor(typed, "Condominium")).toEqual({ ok: true, values: typed });
    // No kind at all: only the part every kind shares.
    expect(typedAttributesFor(typed, null)).toEqual({
      ok: true,
      values: { livingArea: 72.5, directionFaces: "Đông Nam" },
    });
    expect(typedAttributesFor(undefined, "Condominium")).toEqual({ ok: true, values: {} });
  });

  it("refuses a value the save door would refuse, even in a field the kind hides", () => {
    expect(typedAttributesFor({ livingArea: -1 }, "Condominium")).toEqual({ ok: false });
    expect(typedAttributesFor({ propertySubType: "Castle" }, null)).toEqual({ ok: false });
    expect(typedAttributesFor({ directionFaces: "Lên" }, "Condominium")).toEqual({ ok: false });
    expect(typedAttributesFor({ bedroomsTotal: 1.5 }, "Townhouse")).toEqual({ ok: false });
  });
});

const NEW_ID = "22222222-2222-4222-8222-222222222222";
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

/** The add door over a client that knows the member, the catalog unit u1 and nothing open. */
function door() {
  const queries: { text: string; values: unknown[] }[] = [];
  const client = {
    query: async (text: string, values: unknown[] = []) => {
      queries.push({ text: text.trim(), values });
      if (text.includes("pg_try_advisory_xact_lock"))
        return { rows: [{ held: true }], rowCount: 1 };
      if (text.includes("from company_members"))
        return { rows: [{ name: "[Tên] 01" }], rowCount: 1 };
      if (text.includes("from catalog_units u")) return { rows: [UNIT_ROW], rowCount: 1 };
      return { rows: [], rowCount: text.trim().startsWith("insert into") ? 1 : 0 };
    },
    release: () => {},
  } as unknown as DbClient;
  const h = createAddListingHandlers({
    door: async () => ({
      pool: { connect: async () => client },
      ctx: { userId: "me", companyId: "c" },
      scope: "own",
    }),
    withCompany: async (_pool, _ctx, fn) => fn(client),
    newId: () => NEW_ID,
  });
  const post = (body: unknown) =>
    h.add(
      new Request("http://x/api/v1/listings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
    );
  const typedWrite = () =>
    queries.find((q) => q.text.startsWith("update listings set\n       living_area"));
  return { post, queries, typedWrite };
}

describe("add door · typed unit values", () => {
  it("writes the kept values as own values typed by the company, in the add's transaction", async () => {
    const d = door();
    const res = await d.post({
      unit: { upi: "u1" },
      unitAttributes: { propertySubType: "Townhouse", livingArea: 72.5, floor: "12" },
    });
    expect(res.status).toBe(201);
    const write = d.typedWrite();
    expect(write?.text).toContain("'Typed'");
    // The floor typed under the apartment is hidden for a townhouse: it is not written (Hỏi-2 a).
    expect(write?.values).toEqual([NEW_ID, 72.5, null, null, null, "Townhouse"]);
    const order = d.queries.map((q) => q.text.split(/\s+/).slice(0, 2).join(" "));
    expect(order.indexOf("update listings")).toBeGreaterThan(order.indexOf("insert into"));
  });

  it("writes nothing more without typed values, as before the row", async () => {
    const d = door();
    expect((await d.post({ unit: { upi: "u1" } })).status).toBe(201);
    expect(d.typedWrite()).toBeUndefined();
  });

  it("refuses a value outside its rule with 400 «unit-attribute» and writes nothing", async () => {
    const d = door();
    const res = await d.post({ unit: { upi: "u1" }, unitAttributes: { livingArea: 0 } });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ why: "unit-attribute" });
    expect(d.queries.some((q) => q.text.startsWith("insert into"))).toBe(false);
  });

  // Row DT-7, S4 round 4: a unit typed by hand is made on the add; a refused value must not leave it behind, so the values
  // are read before anything is written.
  it("refuses a wrong value on a unit typed by hand before making the unit", async () => {
    const d = door();
    const res = await d.post({ unit: { code: "ZZ-01" }, unitAttributes: { livingArea: 0 } });
    const written = d.queries.filter((q) => /^(insert|update|delete|savepoint)\b/.test(q.text));
    expect(
      written.map((q) => q.text.split(/\s+/).slice(0, 3).join(" ")),
      "nothing written",
    ).toEqual([]);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ why: "unit-attribute" });
  });

  it("refuses a field the listing cannot keep today (Hỏi-5 a)", async () => {
    const d = door();
    expect((await d.post({ unit: { upi: "u1" }, unitAttributes: { stories: 3 } })).status).toBe(
      400,
    );
  });
});

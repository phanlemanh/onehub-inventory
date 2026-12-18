// Row DT-7 (_acceptance/bo-truong-theo-loai-hinh) on this lane's Postgres: adding a unit with a kind and unit values
// through the real add door, changing the kind on a saved listing through the real save door, and saving a unit made by
// hand with no kind, all under the API role through the identity door and withCompany. Company A holds the people of
// the permission-table world; fixtures are written as the owner. One block per eval (E5, E7, E8), named as the eval's
// runner calls it; each negative clause has its positive control in the same block.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { readInventory } from "@/modules/listings/inventory-read";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3488";
const NOW = new Date("2026-12-18T03:00:00Z");

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

interface OwnRow {
  standard_status: string;
  property_sub_type: string | null;
  property_sub_type_source: string | null;
  living_area: string | null;
  living_area_source: string | null;
  floor: string | null;
  floor_source: string | null;
  direction_faces: string | null;
}

async function dtWorld(suffix: string) {
  const w = await world(`bo_truong_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-bo-truong", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const listings = createListingsHandlers({ door, withCompany, now: () => NOW });
  const cookies = new Map<string, string>();
  const cookie = async (who: Person): Promise<string> => {
    const have = cookies.get(who);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== w.A)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, c),
      );
    cookies.set(who, c);
    return c;
  };
  const add = async (body: unknown, who: Person = "LA") =>
    createAddListingHandlers({ door, withCompany }).add(
      req(`${ORIGIN}/api/v1/listings`, "POST", body, await cookie(who)),
    );
  const patch = async (id: string, change: unknown, who: Person = "LA") => {
    const version = Number(
      (await o.query<{ v: string }>(`select version::text as v from listings where id = $1`, [id]))
        .rows[0]!.v,
    );
    return listings.change(
      req(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", { version, change }, await cookie(who)),
      id,
    );
  };
  const own = async (id: string): Promise<OwnRow> =>
    (
      await o.query<OwnRow>(
        `select standard_status, property_sub_type, property_sub_type_source, living_area::text,
                living_area_source, floor, floor_source, direction_faces
           from listings where id = $1`,
        [id],
      )
    ).rows[0]!;
  const md5 = async (table: string) =>
    (
      await o.query<{ h: string }>(
        `select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) as h from ${table} t`,
      )
    ).rows[0]!.h;
  /** Catalog apartments nobody in this world uses, handed out one at a time. */
  const free = (
    await o.query<{ upi: string }>(
      `select upi from catalog_units where property_sub_type = 'Condominium' order by unit_key limit 20`,
    )
  ).rows;
  const apartment = () => free.shift()!.upi;
  return { w, o, add, patch, own, md5, apartment };
}

const added = async (res: Response) => {
  expect(res.status).toBe(201);
  return ((await res.json()) as { id: string }).id;
};

describe("E5 · the kind chosen in the draft is the listing's own, typed", () => {
  it("saves Nhà phố on an apartment as an own value «Sàn gõ», the catalog unchanged, and «Lấy lại danh mục» returns", async () => {
    const e = await dtWorld("e5");
    const catalogBefore = await e.md5("catalog_units");
    const id = await added(
      await e.add({
        unit: { upi: e.apartment() },
        unitAttributes: { propertySubType: "Townhouse", livingArea: 72.5, floor: "12" },
      }),
    );
    const row = await e.own(id);
    expect(row.property_sub_type).toBe("Townhouse");
    expect(row.property_sub_type_source).toBe("Typed");
    expect(Number(row.living_area)).toBe(72.5);
    expect(row.living_area_source).toBe("Typed");
    // Hỏi-2 a: the floor typed under the apartment is hidden for a town house and not saved.
    expect(row.floor).toBeNull();
    expect(await e.md5("catalog_units")).toBe(catalogBefore);

    // «Lấy lại danh mục»: the own value goes, the catalog's apartment shows again.
    const back = await e.patch(id, { field: "unitAttributes", propertySubType: null });
    expect(back.status).toBe(200);
    const after = await e.own(id);
    expect(after.property_sub_type).toBeNull();
    expect(after.property_sub_type_source).toBeNull();
    const inventory = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    const listing = inventory.current.find((l) => l.id === id);
    const upi = inventory.listingUnits.find((u) => u.listingId === id)!.upi;
    expect(listing).toBeDefined();
    expect(inventory.units.find((u) => u.upi === upi)?.propertySubType).toBe("Condominium");
  });

  it("control: without a typed kind the listing has no own kind, as before the row", async () => {
    const e = await dtWorld("e5c");
    const id = await added(await e.add({ unit: { upi: e.apartment() } }));
    const row = await e.own(id);
    expect(row.property_sub_type).toBeNull();
    expect(row.living_area).toBeNull();
  });
});

describe("E7 · changing the kind loses no own value", () => {
  it("Căn hộ → Nhà phố → Căn hộ on a saved listing keeps its own floor in the database", async () => {
    const e = await dtWorld("e7");
    const id = await added(
      await e.add({
        unit: { upi: e.apartment() },
        unitAttributes: { floor: "12", livingArea: 80 },
      }),
    );
    expect((await e.own(id)).floor).toBe("12");
    // The record's edit state sends only the kind when only the kind changed (the hidden floor was not touched).
    expect(
      (await e.patch(id, { field: "unitAttributes", propertySubType: "Townhouse" })).status,
    ).toBe(200);
    const lowRise = await e.own(id);
    expect(lowRise.property_sub_type).toBe("Townhouse");
    expect(lowRise.floor).toBe("12");
    expect(lowRise.floor_source).toBe("Typed");
    expect(
      (await e.patch(id, { field: "unitAttributes", propertySubType: "Condominium" })).status,
    ).toBe(200);
    const back = await e.own(id);
    expect(back.floor).toBe("12");
    expect(Number(back.living_area)).toBe(80);
  });

  it("control: a change that does clear the floor clears it, so the check above can see a loss", async () => {
    const e = await dtWorld("e7c");
    const id = await added(
      await e.add({ unit: { upi: e.apartment() }, unitAttributes: { floor: "12" } }),
    );
    expect((await e.patch(id, { field: "unitAttributes", floor: null })).status).toBe(200);
    expect((await e.own(id)).floor).toBeNull();
  });
});

describe("E8 · a unit made by hand with no kind", () => {
  it("saves as today: the listing is «Chưa đủ để rao», the inventory has its row, with no kind", async () => {
    const e = await dtWorld("e8");
    const id = await added(
      await e.add({ unit: { code: "DT7-TAY-01", buildingText: "[Toà] X" }, listPrice: "3 tỷ" }),
    );
    const row = await e.own(id);
    expect(row.standard_status).toBe("Incomplete");
    expect(row.property_sub_type).toBeNull();
    const inventory = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    expect(inventory.current.some((l) => l.id === id)).toBe(true);
    const upi = inventory.listingUnits.find((u) => u.listingId === id)!.upi;
    expect(inventory.units.find((u) => u.upi === upi)?.propertySubType).toBeUndefined();
  });

  it("control: the same unit made by hand with a kind chosen keeps that kind", async () => {
    const e = await dtWorld("e8c");
    const id = await added(
      await e.add({
        unit: { code: "DT7-TAY-02", buildingText: "[Toà] X" },
        unitAttributes: { propertySubType: "Townhouse", floor: "3" },
      }),
    );
    const row = await e.own(id);
    expect(row.property_sub_type).toBe("Townhouse");
    // A unit of no catalog kind, chosen a town house: the floor is not one of its fields.
    expect(row.floor).toBeNull();
  });
});

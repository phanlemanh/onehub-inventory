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
import { searchUnits } from "@/modules/listings/unit-search";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { seedLowRiseSample } from "./can-mau";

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
  bedrooms_total: number | null;
  bedrooms_total_source: string | null;
  direction_faces: string | null;
  direction_faces_source: string | null;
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
                living_area_source, floor, floor_source, bedrooms_total, bedrooms_total_source,
                direction_faces, direction_faces_source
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
  /** This run's own code for a unit made by hand, so two runs never meet. */
  const nonce = () => `DT7-${crypto.randomUUID().slice(0, 8)}`;
  return { w, o, add, patch, own, md5, apartment, nonce };
}

const added = async (res: Response) => {
  expect(res.status).toBe(201);
  return ((await res.json()) as { id: string }).id;
};

/** What is wrong with a listing whose kind was typed, or null: its own kind with the source «Typed» (AC-4). */
function typedKindWrong(row: OwnRow, kind: string): string | null {
  if (row.property_sub_type !== kind)
    return `type ${row.property_sub_type} saved, expected ${kind}`;
  if (row.property_sub_type_source !== "Typed")
    return `source ${row.property_sub_type_source} for a typed type`;
  return null;
}

/** What is wrong when the shared catalog changed under a write, or null. */
const catalogWrong = (before: string, after: string): string | null =>
  before === after ? null : `catalog_units changed: ${before} != ${after}`;

/** The four own values and their sources, as the database holds them. */
const fourOf = (row: OwnRow) =>
  JSON.stringify([
    row.living_area,
    row.living_area_source,
    row.floor,
    row.floor_source,
    row.bedrooms_total,
    row.bedrooms_total_source,
    row.direction_faces,
    row.direction_faces_source,
  ]);

/** What is wrong after a change of kind, or null: the four own values exactly as before (AC-5). */
function ownKeptWrong(before: OwnRow, after: OwnRow): string | null {
  if (after.floor !== before.floor) return "own floor cleared by a type change";
  return fourOf(after) === fourOf(before)
    ? null
    : `own values changed by a type change: ${fourOf(after)}`;
}

/** What is wrong with an add of a unit with no kind, or null (AC-6). */
async function addWithoutKindWrong(res: Response): Promise<string | null> {
  if (res.status === 201) return null;
  const body = (await res.json().catch(() => ({}))) as { why?: unknown; error?: unknown };
  return `add without a type refused: ${String(body.why ?? body.error ?? res.status)}`;
}

describe("E5 · AC-4 · type is the listing's own", () => {
  it("added as Nhà phố, changed to Căn hộ: own, «Typed»; the catalog untouched; null takes both back", async () => {
    const e = await dtWorld("e5");
    const before = await e.md5("catalog_units");
    const id = await added(
      await e.add({
        unit: { upi: e.apartment() },
        unitAttributes: { propertySubType: "Townhouse" },
      }),
    );
    expect(typedKindWrong(await e.own(id), "Townhouse")).toBeNull();
    expect(
      (await e.patch(id, { field: "unitAttributes", propertySubType: "Condominium" })).status,
    ).toBe(200);
    expect(typedKindWrong(await e.own(id), "Condominium")).toBeNull();
    expect(catalogWrong(before, await e.md5("catalog_units"))).toBeNull();

    // «Lấy lại danh mục»: the own value and its source go together; the record reads the catalog's kind again.
    expect((await e.patch(id, { field: "unitAttributes", propertySubType: null })).status).toBe(
      200,
    );
    const back = await e.own(id);
    expect([back.property_sub_type, back.property_sub_type_source]).toEqual([null, null]);
    const inventory = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    const upi = inventory.listingUnits.find((u) => u.listingId === id)!.upi;
    expect(inventory.units.find((u) => u.upi === upi)?.propertySubType).toBe("Condominium");
  });

  it("the typed values of the draft follow the kind (Hỏi-2 a): a town house keeps no floor", async () => {
    const e = await dtWorld("e5b");
    const id = await added(
      await e.add({
        unit: { upi: e.apartment() },
        unitAttributes: { propertySubType: "Townhouse", livingArea: 72.5, floor: "12" },
      }),
    );
    const row = await e.own(id);
    expect([Number(row.living_area), row.living_area_source]).toEqual([72.5, "Typed"]);
    expect(row.floor).toBeNull();
  });

  // S4 round 4: a code typed by hand makes its pending unit in the add's transaction, and withCompany commits a refusal
  // it returns; a wrong typed value must be refused before that unit is made.
  it("a wrong typed value on a code typed by hand: 400, and no pending unit is left behind", async () => {
    const e = await dtWorld("e5p");
    const code = e.nonce();
    const res = await e.add({
      unit: { code, buildingText: "[Dãy] X" },
      unitAttributes: { livingArea: 0 },
    });
    const left = (
      await e.o.query<{ n: number }>(
        `select count(*)::int as n from company_pending_units where raw_code = $1`,
        [code],
      )
    ).rows[0]!.n;
    expect(left, "pending units left by a refused add").toBe(0);
    expect(res.status).toBe(400);
  });

  it("break: the checks name a wrong source and a changed catalog", async () => {
    const e = await dtWorld("e5x");
    const id = await added(await e.add({ unit: { upi: e.apartment() } }));
    await e.o.query(
      `update listings set property_sub_type = 'Townhouse', property_sub_type_source = 'File' where id = $1`,
      [id],
    );
    expect(typedKindWrong(await e.own(id), "Townhouse")).toBe("source File for a typed type");
    // The catalog is shared by every test of the lane: the changed side is a copy of its hash, never the table.
    const before = await e.md5("catalog_units");
    expect(catalogWrong(before, "0".repeat(32))).toBe(
      `catalog_units changed: ${before} != ${"0".repeat(32)}`,
    );
  });
});

describe("E7 · AC-5 · own values survive a type change", () => {
  it("Căn hộ → Nhà phố → Căn hộ through the save door: the four own values and sources stay byte for byte", async () => {
    const e = await dtWorld("e7");
    const id = await added(
      await e.add({
        unit: { upi: e.apartment() },
        unitAttributes: {
          livingArea: 80,
          floor: "12",
          bedroomsTotal: 2,
          directionFaces: "Đông Nam",
        },
      }),
    );
    const start = await e.own(id);
    expect(start.floor).toBe("12");
    for (const kind of ["Townhouse", "Condominium"]) {
      expect((await e.patch(id, { field: "unitAttributes", propertySubType: kind })).status).toBe(
        200,
      );
      expect(ownKeptWrong(start, await e.own(id))).toBeNull();
    }
  });

  it("break: a save door that clears the floor on the way is named", async () => {
    const e = await dtWorld("e7x");
    const id = await added(
      await e.add({ unit: { upi: e.apartment() }, unitAttributes: { floor: "12" } }),
    );
    const start = await e.own(id);
    expect((await e.patch(id, { field: "unitAttributes", floor: null })).status).toBe(200);
    expect(ownKeptWrong(start, await e.own(id))).toBe("own floor cleared by a type change");
  });
});

describe("E2 · AC-2 · a pending unit matched to the catalog keeps its kind fields (S4 round 3)", () => {
  it("matched to a catalog town house, the inventory reads the town house's stories and finish", async () => {
    const e = await dtWorld("e2m");
    await seedLowRiseSample(e.o);
    const town = (
      await e.o.query<{ unit_key: string; stories: number; finish_level: string }>(
        `select unit_key, stories, finish_level from catalog_units
          where property_sub_type = 'Townhouse' and stories is not null and finish_level is not null
          order by unit_key limit 1`,
      )
    ).rows[0]!;
    const code = e.nonce();
    const id = await added(
      await e.add({ unit: { code, buildingText: "[Dãy] X" }, listPrice: "9 tỷ" }),
    );
    await e.o.query(
      `update company_pending_units set unit_key = $2, matched_at = now()
        where id = (select pending_unit_id from listing_pending_units where listing_id = $1)`,
      [id, town.unit_key],
    );
    const inventory = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    const upi = inventory.listingUnits.find((u) => u.listingId === id)!.upi;
    const unit = (inventory.units.find((u) => u.upi === upi) ?? {}) as unknown as Record<
      string,
      unknown
    >;
    expect(unit["propertySubType"], "the matched kind").toBe("Townhouse");
    expect([unit["stories"], unit["finishLevel"]], "the kind fields of the catalog unit").toEqual([
      town.stories,
      town.finish_level,
    ]);
  });

  it("found by a near code, the matched pending unit brings the town house's kind fields to the draft", async () => {
    const e = await dtWorld("e2n");
    await seedLowRiseSample(e.o);
    const town = (
      await e.o.query<{ unit_key: string; stories: number; finish_level: string }>(
        `select unit_key, stories, finish_level from catalog_units
          where property_sub_type = 'Townhouse' and stories is not null and finish_level is not null
          order by unit_key limit 1`,
      )
    ).rows[0]!;
    const code = e.nonce();
    const id = await added(
      await e.add({ unit: { code, buildingText: "[Dãy] X" }, listPrice: "9 tỷ" }),
    );
    await e.o.query(
      `update company_pending_units set unit_key = $2, matched_at = now()
        where id = (select pending_unit_id from listing_pending_units where listing_id = $1)`,
      [id, town.unit_key],
    );
    const found = await asPerson(e.w, "LA", e.w.A, (c) => searchUnits(c, code.slice(0, -1)));
    const near = found.near.find((n) => n.code === code) as unknown as
      Record<string, unknown> | undefined;
    expect(near, "the pending unit among the near codes").toBeDefined();
    expect(
      [near?.["stories"], near?.["finishLevel"]],
      "the kind fields of the catalog unit",
    ).toEqual([town.stories, town.finish_level]);
  });
  // S4 round 4: a matched pending unit reads as its catalog unit; when that unit is near the typed code too, the place is
  // given once, so the draft's list has no two rows with one key.
  it("a near code close to both a matched pending unit and its catalog unit gives that place once", async () => {
    const e = await dtWorld("e2d");
    await seedLowRiseSample(e.o);
    const town = (
      await e.o.query<{ unit_key: string; upi: string; code: string }>(
        `select u.unit_key, u.upi, regexp_replace(a.value, '^[^/]*/', '') as code
           from catalog_units u join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
          where u.property_sub_type = 'Townhouse' and a.retired_at is null
          order by u.unit_key limit 1`,
      )
    ).rows[0]!;
    const id = await added(await e.add({ unit: { code: `${town.code}X` }, listPrice: "9 tỷ" }));
    await e.o.query(
      `update company_pending_units set unit_key = $2, matched_at = now()
        where id = (select pending_unit_id from listing_pending_units where listing_id = $1)`,
      [id, town.unit_key],
    );
    const found = await asPerson(e.w, "LA", e.w.A, (c) => searchUnits(c, `${town.code}Y`));
    const places = found.near.map((n) =>
      n.kind === "unit" ? `unit:${n.upi}` : `pending:${n.pendingId}`,
    );
    expect(
      places.filter((p) => p === `unit:${town.upi}`),
      `one row for the town house among ${places.join(", ")}`,
    ).toHaveLength(1);
  });
});

describe("E8 · AC-6 · unknown type adds", () => {
  it("a unit made by hand with no kind: 201, «Chưa đủ để rao», no kind, and the inventory reads it", async () => {
    const e = await dtWorld("e8");
    const res = await e.add({
      unit: { code: e.nonce(), buildingText: "[Toà] X" },
      listPrice: "3 tỷ",
    });
    expect(await addWithoutKindWrong(res.clone())).toBeNull();
    const id = await added(res);
    const row = await e.own(id);
    expect([row.standard_status, row.property_sub_type]).toEqual(["Incomplete", null]);
    const inventory = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    expect(inventory.current.some((l) => l.id === id)).toBe(true);
    const upi = inventory.listingUnits.find((u) => u.listingId === id)!.upi;
    expect(inventory.units.find((u) => u.upi === upi)?.propertySubType).toBeUndefined();
  });

  it("control: the same unit with a kind chosen keeps that kind and only its fields", async () => {
    const e = await dtWorld("e8c");
    const id = await added(
      await e.add({
        unit: { code: e.nonce(), buildingText: "[Toà] X" },
        unitAttributes: { propertySubType: "Townhouse", floor: "3" },
      }),
    );
    const row = await e.own(id);
    expect(typedKindWrong(row, "Townhouse")).toBeNull();
    expect(row.floor).toBeNull();
  });

  it("break: a door that asks for a kind is named", async () => {
    const refused = Response.json({ error: "invalid", why: "type-required" }, { status: 400 });
    expect(await addWithoutKindWrong(refused)).toBe("add without a type refused: type-required");
  });
});

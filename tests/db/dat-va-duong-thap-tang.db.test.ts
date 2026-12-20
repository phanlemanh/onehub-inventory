// Row DT-8 (dat-va-duong-thap-tang) on this lane's Postgres, migration 059: the listing's own land and road values are
// columns of `listings`, so they are the company's — row level isolation like the columns of 020 — and each own value
// keeps its source. The company never writes the shared catalog (`catalog_units`, `catalog_buildings`). Fixtures are
// written as the owner; reads and writes go through withCompany under the API role. One block per eval, named as the
// eval's runner calls it; each negative clause has its positive control in the same block.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { readCatalogUnits } from "@/modules/catalog/read-units";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { effectiveLandRoad } from "@/modules/listings/land-road";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

/** The eight land and road columns of a listing, each with its source column (migration 059). */
const LAND_ROAD_COLUMNS = [
  "lot_size_area",
  "building_area_total",
  "lot_width",
  "lot_depth",
  "lot_shape",
  "road_frontage_type",
  "road_width",
  "open_sides",
] as const;

const OWN_VALUES: Readonly<Record<(typeof LAND_ROAD_COLUMNS)[number], string | number>> = {
  lot_size_area: 90,
  building_area_total: 240.5,
  lot_width: 5.5,
  lot_depth: 16,
  lot_shape: "WidensToBack",
  road_frontage_type: "Car Alley",
  road_width: 4,
  open_sides: 2,
};

async function dtWorld(suffix: string) {
  const w = await world(`dat_duong_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  /** A listing of company A holding all eight own values, each typed by the company. */
  const listingWithLand = async (): Promise<string> => {
    const id = randomUUID();
    const columns = LAND_ROAD_COLUMNS.flatMap((c) => [c, `${c}_source`]);
    const values = LAND_ROAD_COLUMNS.flatMap((c) => [OWN_VALUES[c], "Typed"]);
    await o.query(
      `insert into listings (id, company_id, standard_status, ${columns.join(", ")})
       values ($1, $2, 'Incomplete', ${values.map((_, i) => `$${i + 3}`).join(", ")})`,
      [id, w.A, ...values],
    );
    return id;
  };
  return { w, o, listingWithLand };
}

/** Postgres rejects the statement: returns the error's message, or null when it went through. */
async function rejected(run: () => Promise<unknown>): Promise<string | null> {
  try {
    await run();
    return null;
  } catch (err) {
    return (err as Error).message;
  }
}

describe("E8 · AC-8 · land and road columns are the company's", () => {
  it("company B does not read company A's own lot width; company A does", async () => {
    const e = await dtWorld("e8_doc");
    const id = await e.listingWithLand();
    const inB = await asPerson(e.w, "Y", e.w.B, (c) =>
      c.query("select lot_width::text from listings where id = $1", [id]),
    );
    expect(inB.rows, "listings.lot_width readable across companies").toEqual([]);
    const inA = await asPerson(e.w, "CA", e.w.A, (c) =>
      c.query("select lot_width::text, lot_width_source from listings where id = $1", [id]),
    );
    expect(inA.rows).toEqual([{ lot_width: "5.5", lot_width_source: "Typed" }]);
  });

  // Company A writes these columns only through the save door (updateListing), which E9 and E3 run; here the point is
  // that company B's statement reaches no row of A, and the value stays as A left it.
  it("company B cannot write company A's own road width", async () => {
    const e = await dtWorld("e8_ghi");
    const id = await e.listingWithLand();
    const inB = await asPerson(e.w, "Y", e.w.B, (c) =>
      c.query("update listings set road_width = 9 where id = $1", [id]),
    );
    expect(inB.rowCount, "listings.road_width writable across companies").toBe(0);
    const kept = await e.o.query<{ road_width: string }>(
      "select road_width::text from listings where id = $1",
      [id],
    );
    expect(kept.rows).toEqual([{ road_width: "4" }]);
  });

  it("the company never writes the shared catalog's land or road; it reads them", async () => {
    const e = await dtWorld("e8_danh_muc");
    for (const [table, column] of [
      ["catalog_buildings", "road_width"],
      ["catalog_units", "lot_width"],
    ] as const) {
      const write = await rejected(() =>
        asPerson(e.w, "CA", e.w.A, (c) => c.query(`update ${table} set ${column} = 1`)),
      );
      expect(write, `${table} changed`).toMatch(/permission denied/);
      const read = await asPerson(e.w, "CA", e.w.A, (c) =>
        c.query(`select ${column} from ${table} limit 1`),
      );
      expect(Array.isArray(read.rows)).toBe(true);
    }
  });
});

describe("E7 · AC-7 · the database refuses a wrong land or road value", () => {
  const WRONG: readonly [string, string, unknown][] = [
    ["open sides 4", "open_sides", 4],
    ["open sides 0", "open_sides", 0],
    ["negative lot width", "lot_width", -1],
    ["negative road width", "road_width", -0.5],
    ["negative lot size area", "lot_size_area", -10],
    ["unknown lot shape", "lot_shape", "Round"],
    ["unknown road type", "road_frontage_type", "Highway"],
  ];

  it.each(WRONG)("%s is refused", async (_name, column, value) => {
    const e = await dtWorld(`e7_${column}_${String(value).replace(/\W/g, "")}`);
    const id = await e.listingWithLand();
    const why = await rejected(() =>
      e.o.query(`update listings set ${column} = $1 where id = $2`, [value, id]),
    );
    expect(why, `${column} = ${String(value)} accepted`).toMatch(/check constraint/);
  });

  it("an own value never stands without its source, nor a source without a value", async () => {
    const e = await dtWorld("e7_nguon");
    const id = await e.listingWithLand();
    for (const column of LAND_ROAD_COLUMNS) {
      const noSource = await rejected(() =>
        e.o.query(`update listings set ${column}_source = null where id = $1`, [id]),
      );
      expect(noSource, `${column} kept without a source`).toMatch(/check constraint/);
      const noValue = await rejected(() =>
        e.o.query(`update listings set ${column} = null where id = $1`, [id]),
      );
      expect(noValue, `${column}_source kept without a value`).toMatch(/check constraint/);
    }
  });

  it("control: a right value and its source, and both cleared together, are kept", async () => {
    const e = await dtWorld("e7_dung");
    const id = await e.listingWithLand();
    await e.o.query(
      "update listings set open_sides = 3, lot_shape = 'Irregular', lot_width = 0 where id = $1",
      [id],
    );
    const cleared = LAND_ROAD_COLUMNS.map((c) => `${c} = null, ${c}_source = null`).join(", ");
    await e.o.query(`update listings set ${cleared} where id = $1`, [id]);
    const row = (
      await e.o.query<{ n: string }>(
        `select count(*)::text as n from listings where id = $1 and lot_width is null and open_sides is null`,
        [id],
      )
    ).rows[0]!;
    expect(row.n).toBe("1");
  });
});

describe("E5 · AC-5 · a catalog unit reads its row's road, in the same query", () => {
  async function withCatalog(suffix: string) {
    const e = await dtWorld(suffix);
    for (const s of catalogLoadStatements(sampleCatalog())) await e.o.query(s.text, s.values);
    const pick = await e.o.query<{ upi: string; building_key: string }>(
      `select u.upi, u.building_key from catalog_units u order by u.upi limit 2`,
    );
    const [first, second] = pick.rows as [
      { upi: string; building_key: string },
      { upi: string; building_key: string },
    ];
    await e.o.query(
      `update catalog_buildings set road_frontage_type = 'Car Alley', road_width = 6
        where building_key = any($1::text[])`,
      [[first.building_key, second.building_key]],
    );
    return { ...e, first, second };
  }

  it("a unit with no road of its own reads its row's road; a unit with one keeps its own beside it", async () => {
    const e = await withCatalog("e5_day");
    await e.o.query(`update catalog_units set road_width = 4 where upi = $1`, [e.second.upi]);
    const read = await asPerson(e.w, "LA", e.w.A, (c) =>
      readCatalogUnits(c, [e.first.upi, e.second.upi]),
    );
    const first = read.find((u) => u.upi === e.first.upi)!;
    const second = read.find((u) => u.upi === e.second.upi)!;
    expect(first.roadWidth).toBeUndefined();
    expect(first.rowRoad).toEqual({ roadFrontageType: "Car Alley", roadWidth: 6 });
    expect(second.roadWidth).toBe(4);
    expect(second.rowRoad).toEqual({ roadFrontageType: "Car Alley", roadWidth: 6 });
    const shown = effectiveLandRoad({}, second, second.rowRoad);
    expect(shown.roadWidth, "building road shown over the unit's own").toMatchObject({
      value: 4,
      fromRow: false,
    });
    expect(effectiveLandRoad({}, first, first.rowRoad).roadWidth).toMatchObject({
      value: 6,
      source: "Catalog",
      fromRow: true,
    });
  });

  it("control: a row with no road gives no road", async () => {
    const e = await withCatalog("e5_day_trong");
    await e.o.query(
      `update catalog_buildings set road_frontage_type = null, road_width = null where building_key = $1`,
      [e.first.building_key],
    );
    const [read] = await asPerson(e.w, "LA", e.w.A, (c) => readCatalogUnits(c, [e.first.upi]));
    expect(read!.rowRoad).toBeUndefined();
  });
});

const ORIGIN = "http://127.0.0.1:3490";

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

/** The world with the shared catalog, a person signed in through the real door, and the add door. */
async function apiWorld(suffix: string) {
  const e = await dtWorld(suffix);
  for (const s of catalogLoadStatements(sampleCatalog())) await e.o.query(s.text, s.values);
  const sent = captureSender();
  const deps: LoginDeps = { pool: e.w.pool, secret: "test-secret-dat-duong", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => e.w.pool, tokenFrom(r), action);
  const cookie = async (who: Person): Promise<string> => {
    const email = e.w.email[who];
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
    if (json.company?.id !== e.w.A)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: e.w.A }, c),
      );
    return c;
  };
  const add = async (body: unknown, who: Person = "LA") =>
    createAddListingHandlers({ door, withCompany }).add(
      req(`${ORIGIN}/api/v1/listings`, "POST", body, await cookie(who)),
    );
  const md5 = async (table: string) =>
    (
      await e.o.query<{ h: string }>(
        `select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) as h from ${table} t`,
      )
    ).rows[0]!.h;
  const land = async (id: string) =>
    (
      await e.o.query<Record<string, string | null>>(
        `select ${LAND_ROAD_COLUMNS.flatMap((c) => [`${c}::text`, `${c}_source`]).join(", ")}
           from listings where id = $1`,
        [id],
      )
    ).rows[0]!;
  const nonce = () => `DT8-${randomUUID().slice(0, 8)}`;
  const listings = createListingsHandlers({ door, withCompany });
  const version = async (id: string) =>
    (await e.o.query<{ version: number }>("select version from listings where id = $1", [id]))
      .rows[0]!.version;
  const patch = async (id: string, change: unknown, who: Person = "LA") =>
    listings.change(
      req(
        `${ORIGIN}/api/v1/listings/${id}`,
        "PATCH",
        { version: await version(id), change },
        await cookie(who),
      ),
      id,
    );
  return { ...e, add, md5, land, nonce, patch };
}

const TYPED_LAND = {
  lotSizeArea: 90,
  buildingAreaTotal: 240.5,
  lotWidth: 5.5,
  lotDepth: 16,
  lotShape: "WidensToBack",
  roadFrontageType: "Car Alley",
  roadWidth: 4,
  openSides: 2,
} as const;

describe("E3 · AC-2 · the add door keeps the typed land and road values", () => {
  it("a townhouse made by hand keeps all eight as own values typed by the company; the catalog does not change", async () => {
    const e = await apiWorld("e3");
    const before = [await e.md5("catalog_units"), await e.md5("catalog_buildings")];
    const res = await e.add({
      unit: { code: e.nonce(), buildingText: "[Dãy] A" },
      unitAttributes: { propertySubType: "Townhouse", ...TYPED_LAND },
    });
    expect(res.status).toBe(201);
    const id = ((await res.json()) as { id: string }).id;
    const row = await e.land(id);
    for (const c of LAND_ROAD_COLUMNS) {
      expect(row[c], `${c} not kept`).toBe(String(OWN_VALUES[c]));
      expect(row[`${c}_source`], `${c} source`).toBe("Typed");
    }
    expect(await e.md5("catalog_units")).toBe(before[0]);
    expect(await e.md5("catalog_buildings"), "catalog_buildings changed").toBe(before[1]);
  });

  it("a condominium drops them, never refuses; a wrong one is refused with nothing written", async () => {
    const e = await apiWorld("e3_can_ho");
    const condo = await e.add({
      unit: { code: e.nonce(), buildingText: "[Toà] X" },
      unitAttributes: { propertySubType: "Condominium", ...TYPED_LAND },
    });
    expect(condo.status).toBe(201);
    const row = await e.land(((await condo.json()) as { id: string }).id);
    expect(LAND_ROAD_COLUMNS.filter((c) => row[c] !== null)).toEqual([]);
    const count = async () =>
      (await e.o.query<{ n: string }>("select count(*)::text as n from listings")).rows[0]!.n;
    const n = await count();
    const wrong = await e.add({
      unit: { code: e.nonce(), buildingText: "[Dãy] A" },
      unitAttributes: { propertySubType: "Townhouse", openSides: 4 },
    });
    expect(wrong.status, "open sides 4 accepted").toBe(400);
    expect(await count()).toBe(n);
  });
});

describe("E4 · AC-3 · the save door keeps and writes the land and road values", () => {
  /** A townhouse of company A made through the add door with all eight typed. */
  const townhouse = async (e: Awaited<ReturnType<typeof apiWorld>>) => {
    const res = await e.add({
      unit: { code: e.nonce(), buildingText: "[Dãy] A" },
      unitAttributes: { propertySubType: "Townhouse", ...TYPED_LAND },
    });
    expect(res.status).toBe(201);
    return ((await res.json()) as { id: string }).id;
  };

  it("a change of another field keeps all sixteen values byte for byte", async () => {
    const e = await apiWorld("e4_giu");
    const id = await townhouse(e);
    const before = await e.land(id);
    const res = await e.patch(id, { field: "listPrice", listPrice: 7_500_000_000 });
    expect(res.status).toBe(200);
    expect(await e.land(id), "a change of the price wrote over a land value").toEqual(before);
  });

  it("a change of one land value writes it as typed, keeps the other fifteen and answers with them", async () => {
    const e = await apiWorld("e4_ghi");
    const id = await townhouse(e);
    const before = await e.land(id);
    const res = await e.patch(id, { field: "unitAttributes", lotWidth: 6 });
    expect(res.status).toBe(200);
    const after = await e.land(id);
    expect(after.lot_width, "lotWidth not written").toBe("6");
    expect(after.lot_width_source).toBe("Typed");
    expect({ ...after, lot_width: before.lot_width }).toEqual(before);
    const { listing } = (await res.json()) as { listing: Record<string, unknown> };
    expect(listing).toMatchObject({ ...TYPED_LAND, lotWidth: 6, lotWidthSource: "Typed" });
  });
});

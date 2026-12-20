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
import { readInventory } from "@/modules/listings/inventory-read";
import { LAND_ROAD_FIELDS, effectiveLandRoad } from "@/modules/listings/land-road";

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
  /** A listing of `company` (A unless given) holding all eight own values, each typed by the company. */
  const listingWithLand = async (company: string = w.A): Promise<string> => {
    const id = randomUUID();
    const columns = LAND_ROAD_COLUMNS.flatMap((c) => [c, `${c}_source`]);
    const values = LAND_ROAD_COLUMNS.flatMap((c) => [OWN_VALUES[c], "Typed"]);
    await o.query(
      `insert into listings (id, company_id, standard_status, ${columns.join(", ")})
       values ($1, $2, 'Incomplete', ${values.map((_, i) => `$${i + 3}`).join(", ")})`,
      [id, company, ...values],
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

  // Person Y works in company B only. They hold ListAgent there, so updateListing is theirs and the role alone never
  // answers the question: the same person writes B's own listing, and A's agent writes A's (the two controls).
  it("company B cannot write company A's own road width, by a person who may write B's", async () => {
    const e = await dtWorld("e8_ghi");
    await e.o.query(
      "update company_members set roles = array['ListAgent']::text[] where company_id = $1 and user_id = $2",
      [e.w.B, e.w.id.Y],
    );
    const inA = await e.listingWithLand();
    const inB = await e.listingWithLand(e.w.B);
    const write = (who: Person, company: string, id: string) =>
      asPerson(e.w, who, company, (c) =>
        c.query("update listings set road_width = 9 where id = $1", [id]),
      );
    expect((await write("LA", e.w.A, inA)).rowCount, "control: company A writes its own").toBe(1);
    expect((await write("Y", e.w.B, inB)).rowCount, "control: company B writes its own").toBe(1);
    expect(
      (await write("Y", e.w.B, inA)).rowCount,
      "listings.road_width writable across companies",
    ).toBe(0);
    const kept = await e.o.query<{ road_width: string }>(
      "select road_width::text from listings where id = $1",
      [inA],
    );
    expect(kept.rows).toEqual([{ road_width: "4" }]);
  });

  it("the company never writes the shared catalog's land or road; it reads them", async () => {
    const e = await dtWorld("e8_danh_muc");
    for (const [table, column, said] of [
      ["catalog_buildings", "road_width", "company role wrote catalog_buildings"],
      ["catalog_units", "lot_width", "company role wrote catalog_units"],
    ] as const) {
      const write = await rejected(() =>
        asPerson(e.w, "CA", e.w.A, (c) => c.query(`update ${table} set ${column} = 1`)),
      );
      expect(write, said).toMatch(/permission denied/);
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

  // S4 round 1: the matched pending unit is built field by field, so a field added to the catalog read was left out of it
  // three times (DT-7 twice, then the row's road). The check compares every field the two readings carry, not a list.
  it("a pending unit matched to a unit shows its row's road, and every field that unit's own listing shows", async () => {
    const e = await withCatalog("e5_can_cho");
    await e.o.query(
      `update catalog_units set property_sub_type = 'Townhouse', stories = 3, street_name = '[Đường] 1',
              street_number = '12', lot_size_area = 90, building_area_total = 240.5, lot_width = 5.5, lot_depth = 16,
              lot_shape = 'Regular', open_sides = 2
        where upi = $1`,
      [e.first.upi],
    );
    const listing = async (): Promise<string> => {
      const id = randomUUID();
      await e.o.query(
        "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Active', 9000000000)",
        [id, e.w.A],
      );
      return id;
    };
    const onUnit = await listing();
    await e.o.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [onUnit, e.w.A, e.first.upi],
    );
    const onPending = await listing();
    await e.o.query(
      `with p as (insert into company_pending_units (company_id, raw_code, unit_key, matched_at)
                  select $2, $3, unit_key, now() from catalog_units where upi = $4 returning id)
       insert into listing_pending_units (listing_id, company_id, pending_unit_id, open)
       select $1, $2, id, true from p`,
      [onPending, e.w.A, `DT8-${randomUUID().slice(0, 8)}`, e.first.upi],
    );
    const read = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
    const unitOf = (id: string) => {
      const upi = read.listingUnits.find((x) => x.listingId === id)!.upi;
      return read.units.find((u) => u.upi === upi)! as unknown as Record<string, unknown>;
    };
    const [catalog, pending] = [unitOf(onUnit), unitOf(onPending)];
    expect(catalog.rowRoad, "control: the catalog unit's listing shows the row's road").toEqual({
      roadFrontageType: "Car Alley",
      roadWidth: 6,
    });
    expect(Object.keys(catalog), "control: the unit carries its land values").toEqual(
      expect.arrayContaining(["lotSizeArea", "lotShape", "openSides", "stories", "streetName"]),
    );
    expect(pendingLost(catalog, pending)).toBeNull();
    // Enriched later: the same unit while it waits shows no catalog value at all, and all of them once it is matched.
    const isMatched = (on: boolean) =>
      e.o.query(
        `update company_pending_units p
            set unit_key = case when $2 then u.unit_key end, matched_at = case when $2 then now() end
           from listing_pending_units l, catalog_units u
          where l.pending_unit_id = p.id and l.listing_id = $1 and u.upi = $3`,
        [onPending, on, e.first.upi],
      );
    const reread = async () => {
      const again = await asPerson(e.w, "LA", e.w.A, (c) => readInventory(c, e.w.id.LA));
      const upi = again.listingUnits.find((x) => x.listingId === onPending)!.upi;
      return again.units.find((u) => u.upi === upi)! as unknown as Record<string, unknown>;
    };
    await isMatched(false);
    const waiting = await reread();
    for (const field of [...LAND_ROAD_FIELDS, "rowRoad", "streetName", "stories"])
      expect(waiting[field], `waiting pending unit shows ${field}`).toBeUndefined();
    await isMatched(true);
    expect(pendingLost(catalog, await reread())).toBeNull();
    // Break: the row's road left out, as before the fix, is named.
    expect(pendingLost(catalog, { ...pending, rowRoad: undefined })).toBe(
      "matched pending unit lost rowRoad",
    );
  });
});

/** Its own upi, and the codes it is found by (the typed code is one more): what the two readings may differ in. */
const PENDING_OWN = ["upi", "unitCodes"];

/** The first field a matched pending unit lacks or reads otherwise than its catalog unit; null when it has them all. */
function pendingLost(
  catalog: Readonly<Record<string, unknown>>,
  pending: Readonly<Record<string, unknown>>,
): string | null {
  const lost = Object.keys(catalog).find(
    (f) => !PENDING_OWN.includes(f) && JSON.stringify(pending[f]) !== JSON.stringify(catalog[f]),
  );
  return lost ? `matched pending unit lost ${lost}` : null;
}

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
  const signIn = async (who: Person): Promise<string> => {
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
  /** One sign-in per person: the door counts the codes one address asks for. */
  const cookies = new Map<Person, Promise<string>>();
  const cookie = (who: Person): Promise<string> => {
    const held = cookies.get(who) ?? signIn(who);
    cookies.set(who, held);
    return held;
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

/** The first of the eight a row read back from listings got wrong, in the words E3 pins; null when all eight are right. */
function landWrong(path: string, row: Record<string, string | null>): string | null {
  for (const c of LAND_ROAD_COLUMNS) {
    const want = String(OWN_VALUES[c]);
    if (row[c] !== want) return `lot field ${c} of ${path} reads ${row[c]}, expected ${want}`;
    if (row[`${c}_source`] !== "Typed")
      return `source of ${c} reads ${row[`${c}_source`]}, expected Typed`;
  }
  return null;
}

/** The catalog table whose digest changed across the adds, in the words E3 pins; null when neither changed. */
function catalogChanged(
  before: readonly [string, string],
  after: readonly [string, string],
): string | null {
  if (after[0] !== before[0]) return "catalog_units changed";
  if (after[1] !== before[1]) return "catalog_buildings changed";
  return null;
}

describe("E3 · AC-2 · the add door keeps the typed land and road values", () => {
  it("AC-2 · add keeps eight own values: a catalog unit, a pending unit and a unit made by hand as a town house", async () => {
    const e = await apiWorld("e3");
    const [{ upi }] = (
      await e.o.query<{ upi: string }>(`select upi from catalog_units order by upi limit 1`)
    ).rows as [{ upi: string }];
    await e.o.query(`update catalog_units set property_sub_type = 'Townhouse' where upi = $1`, [
      upi,
    ]);
    const [{ id: pendingUnitId }] = (
      await e.o.query<{ id: string }>(
        `insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text`,
        [e.w.A, e.nonce()],
      )
    ).rows as [{ id: string }];
    const before = [await e.md5("catalog_units"), await e.md5("catalog_buildings")] as const;
    const paths: readonly (readonly [string, Record<string, unknown>])[] = [
      ["the catalog unit", { unit: { upi }, unitAttributes: TYPED_LAND }],
      [
        "the pending unit",
        {
          unit: { pendingUnitId },
          unitAttributes: { propertySubType: "Townhouse", ...TYPED_LAND },
        },
      ],
      [
        "the unit made by hand",
        {
          unit: { code: e.nonce(), buildingText: "[Dãy] A" },
          unitAttributes: { propertySubType: "Townhouse", ...TYPED_LAND },
        },
      ],
    ];
    for (const [path, body] of paths) {
      const res = await e.add(body);
      expect(res.status, `${path}: add answered ${res.status}`).toBe(201);
      const id = ((await res.json()) as { id: string }).id;
      expect(landWrong(path, await e.land(id))).toBeNull();
    }
    const after = [await e.md5("catalog_units"), await e.md5("catalog_buildings")] as const;
    expect(catalogChanged(before, after)).toBeNull();
  });

  it("a unit offered again takes the earlier listing's eight values with their sources; a value typed now wins", async () => {
    const e = await apiWorld("e3_chao_lai");
    const [{ upi }] = (
      await e.o.query<{ upi: string }>(`select upi from catalog_units order by upi limit 1`)
    ).rows as [{ upi: string }];
    await e.o.query(`update catalog_units set property_sub_type = 'Townhouse' where upi = $1`, [
      upi,
    ]);
    const previous = await e.listingWithLand();
    await e.o.query(
      `update listings set standard_status = 'Withdrawn', withdrawn_reason = 'owner_changed_mind',
              road_width_source = 'File' where id = $1`,
      [previous],
    );
    await e.o.query(
      `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, false)`,
      [previous, e.w.A, upi],
    );
    const res = await e.add({ unit: { upi }, reuse: true, unitAttributes: { openSides: 3 } });
    expect(res.status).toBe(201);
    const again = await e.land(((await res.json()) as { id: string }).id);
    const want = { ...(await e.land(previous)), open_sides: "3", open_sides_source: "Typed" };
    expect(want).toMatchObject({ lot_width: "5.5", road_width_source: "File" });
    expect(again, "an earlier listing's land value was lost").toEqual(want);
  });

  it("break: a wrong value, a wrong source and a changed catalog are named in the eval's words", () => {
    const right = Object.fromEntries(
      LAND_ROAD_COLUMNS.flatMap((c) => [
        [c, String(OWN_VALUES[c])],
        [`${c}_source`, "Typed"],
      ]),
    ) as Record<string, string | null>;
    expect(landWrong("the pending unit", right)).toBeNull();
    expect(landWrong("the pending unit", { ...right, lot_width: "5" })).toBe(
      "lot field lot_width of the pending unit reads 5, expected 5.5",
    );
    expect(landWrong("the catalog unit", { ...right, road_width_source: "Catalog" })).toBe(
      "source of road_width reads Catalog, expected Typed",
    );
    expect(catalogChanged(["a", "b"], ["a", "c"])).toBe("catalog_buildings changed");
    expect(catalogChanged(["a", "b"], ["x", "b"])).toBe("catalog_units changed");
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

/** Values each of the eight refuses (AC-7), as they reach a door: negative, words, out of range, an unknown choice. */
const WRONG_AT_DOOR: readonly [string, unknown][] = [
  ["lotSizeArea", -10],
  ["buildingAreaTotal", -1],
  ["lotWidth", -1],
  ["lotWidth", "năm"],
  ["lotDepth", 0],
  ["roadWidth", -0.5],
  ["openSides", 0],
  ["openSides", 4],
  ["lotShape", "Round"],
  ["roadFrontageType", "Highway"],
];

describe("E7 · AC-7 · both doors answer 400 with a named reason and write nothing", () => {
  /** How many listings and pending units the company has: what a refused add must not change. */
  const counts = async (e: Awaited<ReturnType<typeof apiWorld>>) => {
    const { rows } = await e.o.query<{ listings: string; pending: string }>(
      `select (select count(*) from listings)::text as listings,
              (select count(*) from company_pending_units)::text as pending`,
    );
    return rows[0]!;
  };
  /** The trace a refused add left, in the words E7 pins; null when none. */
  const leftBehind = (
    before: { listings: string; pending: string },
    after: { listings: string; pending: string },
  ): string | null =>
    after.pending !== before.pending
      ? "refused add left a pending unit"
      : after.listings !== before.listings
        ? "refused add left a listing"
        : null;
  const body = (e: Awaited<ReturnType<typeof apiWorld>>, values: Record<string, unknown>) => ({
    unit: { code: e.nonce(), buildingText: "[Dãy] A" },
    unitAttributes: { propertySubType: "Townhouse", ...values },
  });

  it("the add door refuses each wrong value of a unit typed by hand and leaves no listing and no pending unit", async () => {
    const e = await apiWorld("e7_cua_them");
    const before = await counts(e);
    for (const [field, value] of WRONG_AT_DOOR) {
      const res = await e.add(body(e, { [field]: value }));
      if (field === "openSides" && value === 4 && res.ok) throw new Error("open sides 4 accepted");
      expect(res.status, `${field} = ${String(value)} at the add door`).toBe(400);
      expect(typeof ((await res.json()) as { error?: unknown }).error).toBe("string");
      expect(leftBehind(before, await counts(e))).toBeNull();
    }
    // Control: the same body with a right value is kept, and the two counts see it.
    expect((await e.add(body(e, { openSides: 3 }))).status).toBe(201);
    const after = await counts(e);
    expect(Number(after.listings) - Number(before.listings)).toBe(1);
    expect(leftBehind(before, after)).toBe("refused add left a pending unit");
  });

  it("the save door refuses each wrong value and the eight stay as they were", async () => {
    const e = await apiWorld("e7_cua_sua");
    const made = await e.add(body(e, TYPED_LAND));
    expect(made.status).toBe(201);
    const id = ((await made.json()) as { id: string }).id;
    const before = await e.land(id);
    for (const [field, value] of WRONG_AT_DOOR) {
      const res = await e.patch(id, { field: "unitAttributes", [field]: value });
      if (field === "openSides" && value === 4 && res.ok) throw new Error("open sides 4 accepted");
      expect(res.status, `${field} = ${String(value)} at the save door`).toBe(400);
      expect(typeof ((await res.json()) as { error?: unknown }).error).toBe("string");
      expect(await e.land(id)).toEqual(before);
    }
    expect((await e.patch(id, { field: "unitAttributes", openSides: 3 })).status).toBe(200);
    expect((await e.land(id)).open_sides, "control: a right value is written").toBe("3");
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

  it("a null takes the catalog's value again: the own value and its source are cleared together, the other fourteen kept", async () => {
    const e = await apiWorld("e4_lay_lai");
    const id = await townhouse(e);
    const before = await e.land(id);
    const res = await e.patch(id, { field: "unitAttributes", lotShape: null });
    expect(res.status).toBe(200);
    const after = await e.land(id);
    expect([after.lot_shape, after.lot_shape_source], "lot shape not taken back").toEqual([
      null,
      null,
    ]);
    expect({
      ...after,
      lot_shape: before.lot_shape,
      lot_shape_source: before.lot_shape_source,
    }).toEqual(before);
  });
});

/** The first own value or source a change of kind lost or altered, in the words E9 pins; null when all sixteen hold. */
function landKeptWrong(
  start: Record<string, string | null>,
  now: Record<string, string | null>,
): string | null {
  for (const c of LAND_ROAD_COLUMNS) {
    if (now[c] !== start[c] || now[`${c}_source`] !== start[`${c}_source`])
      return `own ${c.replaceAll("_", " ")} cleared by a type change`;
  }
  return null;
}

describe("E9 · AC-9 · a change of kind through the save door keeps the land and road values", () => {
  it("town house → apartment → town house keeps all eight own values and their sources byte for byte", async () => {
    const e = await apiWorld("e9");
    const res = await e.add({
      unit: { code: e.nonce(), buildingText: "[Dãy] A" },
      unitAttributes: { propertySubType: "Townhouse", ...TYPED_LAND },
    });
    expect(res.status).toBe(201);
    const id = ((await res.json()) as { id: string }).id;
    const start = await e.land(id);
    for (const kind of ["Condominium", "Townhouse"]) {
      const saved = await e.patch(id, { field: "unitAttributes", propertySubType: kind });
      expect(saved.status, `save as ${kind} answered ${saved.status}`).toBe(200);
      expect(landKeptWrong(start, await e.land(id))).toBeNull();
    }
  });

  it("break: a save door that clears the lot width on the way is named", async () => {
    const e = await apiWorld("e9x");
    const res = await e.add({
      unit: { code: e.nonce(), buildingText: "[Dãy] A" },
      unitAttributes: { propertySubType: "Townhouse", ...TYPED_LAND },
    });
    const id = ((await res.json()) as { id: string }).id;
    const start = await e.land(id);
    expect((await e.patch(id, { field: "unitAttributes", lotWidth: null })).status).toBe(200);
    expect(landKeptWrong(start, await e.land(id))).toBe("own lot width cleared by a type change");
  });
});

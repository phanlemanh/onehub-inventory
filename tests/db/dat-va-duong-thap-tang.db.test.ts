// Row DT-8 (dat-va-duong-thap-tang) on this lane's Postgres, migration 059: the listing's own land and road values are
// columns of `listings`, so they are the company's — row level isolation like the columns of 020 — and each own value
// keeps its source. The company never writes the shared catalog (`catalog_units`, `catalog_buildings`). Fixtures are
// written as the owner; reads and writes go through withCompany under the API role. One block per eval, named as the
// eval's runner calls it; each negative clause has its positive control in the same block.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";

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
      c.query<{ lot_width: string }>("select lot_width::text from listings where id = $1", [id]),
    );
    expect(inB.rows, "listings.lot_width readable across companies").toEqual([]);
    const inA = await asPerson(e.w, "CA", e.w.A, (c) =>
      c.query<{ lot_width: string; lot_width_source: string }>(
        "select lot_width::text, lot_width_source from listings where id = $1",
        [id],
      ),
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

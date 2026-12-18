// Row BH-2 (bang-hang-ma-can-tron), evals E1, E2, E10 in the database: the inventory read through withCompany, under the
// API role, on this lane's Postgres, with codes written by the catalog's own writers (addCompanyUnitCode,
// retireCompanyUnitCode) — never by hand in the shape the reader expects.
//   «ma tron» (E1, AC-1/2) — a catalog unit shows its original code without the project prefix; a unit with a company
//     code shows that code and still carries the original one to find it by.
//   «mot kieu» (E1, AC-3) — the current listing and the earlier listings of one unit show one code.
//   «cach ly» (E2, AC-8) — company B never sees, nor finds by, a code company A gave the same catalog unit.
//   «nhieu ma» (E10, AC-10) — two company codes, one retired: two reads show the same code, the newest active one, and
//     the retired code is no longer among the codes the unit is found by.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  mintKey,
  readCatalogFile,
  SAMPLE_ALIAS_SOURCE,
  SAMPLE_EPOCH_MS,
  SAMPLE_UPI_PREFIX,
  type KeyPrefix,
} from "@/modules/catalog";
import { addCompanyUnitCode, retireCompanyUnitCode } from "@/modules/catalog/company-alias";
import type { DbClient } from "@/modules/identity/server";
import { withCompany } from "@/modules/identity/with-company";
import type { InventoryData, InventoryUnitRead } from "@/modules/listings/inventory-data";
import { readInventory } from "@/modules/listings/inventory-read";
import { findByCode, inventoryRows, searchSuggestions } from "@/modules/listings/ui/inventory-rows";

import { writeCatalog } from "../../db/scripts/nap-danh-muc";
import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";
import { LOW_RISE_SAMPLE_FILE, seedLowRiseSample, seedSampleInventory } from "./can-mau";

// The catalog's server door is imported by the read; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

async function seeded(suffix: string): Promise<World> {
  const w = await world(`ma_tron_${suffix}`);
  worlds.push(w);
  await seedSampleInventory(w.db.owner, w.A, { id: w.id.LA, name: "[Tên] LA" });
  await seedSampleInventory(w.db.owner, w.B);
  return w;
}

/** Writes as the company admin of A through the door, and keeps what it wrote (asPerson rolls back). */
const asAdminA = <T>(w: World, fn: (c: DbClient) => Promise<T>): Promise<T> =>
  withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, fn);

const readA = (w: World) => asPerson(w, "LA", w.A, (c) => readInventory(c, w.id.LA));
const readB = (w: World) => asPerson(w, "Y", w.B, (c) => readInventory(c, w.id.Y));

/** The first catalog unit company A offers, with its unit key and its active original code without the prefix. */
async function firstUnit(w: World, read: InventoryData) {
  const unit = read.units.find((u) => !u.upi.startsWith("pending:"))!;
  const { rows } = await w.db.owner.query<{ unit_key: string; code: string }>(
    `select u.unit_key, regexp_replace(a.value, '^[^/]*/', '') as code
       from catalog_units u join catalog_aliases a on a.object_key = u.unit_key
      where u.upi = $1 and a.kind = 'ma_goc' and a.retired_at is null
      order by a.first_seen, a.id limit 1`,
    [unit.upi],
  );
  return { upi: unit.upi, unitKey: rows[0]!.unit_key, original: rows[0]!.code };
}

const unitOf = (read: InventoryData, upi: string): InventoryUnitRead =>
  read.units.find((u) => u.upi === upi)!;
/** The code the unit's current listing shows (a unit with an earlier listing has two links; the current one counts). */
const shownFor = (read: InventoryData, upi: string): string | undefined =>
  read.current.find((l) => read.listingUnits.some((x) => x.listingId === l.id && x.upi === upi))
    ?.unitNumber;

/** The catalog unit whose active original code (without the project prefix) is `code`. */
async function catalogUnit(w: World, code: string): Promise<{ upi: string; unitKey: string }> {
  const { rows } = await w.db.owner.query<{ upi: string; unit_key: string }>(
    `select u.upi, u.unit_key from catalog_units u join catalog_aliases a on a.object_key = u.unit_key
      where a.kind = 'ma_goc' and a.retired_at is null and regexp_replace(a.value, '^[^/]*/', '') = $1 limit 1`,
    [code],
  );
  if (!rows[0]) throw new Error(`no catalog unit with the original code ${code}`);
  return { upi: rows[0].upi, unitKey: rows[0].unit_key };
}

/** A listing of `company` kept by `userId`, written as the owner (a fixture). */
async function listingOf(
  w: World,
  company: string,
  userId: string,
  status: string,
): Promise<string> {
  const { rows } = await w.db.owner.query<{ id: string }>(
    `insert into listings (id, company_id, standard_status, withdrawn_reason, list_price, list_agent_user_id,
                           list_agent_full_name)
     values (gen_random_uuid(), $1, $2, case when $2 = 'Withdrawn' then 'owner_changed_mind' end, 9000000000, $3,
             '[Tên] LA') returning id::text`,
    [company, status, userId],
  );
  return rows[0]!.id;
}

/**
 * The catalog unit `code`, offered by `company`: the sample's open listing on it when there is one, otherwise a new open
 * listing. With `earlier`, also a withdrawn listing on it, so the unit has an earlier listing.
 */
async function offer(
  w: World,
  company: string,
  userId: string,
  code: string,
  opts: { earlier?: boolean } = {},
): Promise<{ upi: string; unitKey: string }> {
  return offerUnit(w, company, userId, await catalogUnit(w, code), opts);
}

/** `offer` for a catalog unit already found (two projects can hold one code). */
async function offerUnit(
  w: World,
  company: string,
  userId: string,
  unit: { upi: string; unitKey: string },
  opts: { earlier?: boolean } = {},
): Promise<{ upi: string; unitKey: string }> {
  const open = await w.db.owner.query(
    "select 1 from listing_units where company_id = $1 and upi = $2 and open",
    [company, unit.upi],
  );
  if (open.rowCount === 0) {
    const id = await listingOf(w, company, userId, "Active");
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, company, unit.upi],
    );
  }
  if (opts.earlier) {
    const id = await listingOf(w, company, userId, "Withdrawn");
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, false)",
      [id, company, unit.upi],
    );
  }
  return unit;
}

/** A pending unit of company A typed `code`, matched to `unitKey` when given, with one listing on it; returns its upi. */
async function pendingOffer(
  w: World,
  code: string,
  unitKey?: string,
  open = true,
): Promise<string> {
  const { rows } = await w.db.owner.query<{ id: string }>(
    `insert into company_pending_units (company_id, raw_code, unit_key, matched_at)
     values ($1, $2, $3::text, case when $3::text is null then null else now() end) returning id::text`,
    [w.A, code, unitKey ?? null],
  );
  const pendingId = rows[0]!.id;
  const id = await listingOf(w, w.A, w.id.LA, open ? "Active" : "Withdrawn");
  await w.db.owner.query(
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, $4)",
    [id, w.A, pendingId, open],
  );
  return `pending:${pendingId}`;
}

const MATCHED_PIN = "matched pending unit shows typed code";

describe("ma tron (E1)", () => {
  it("shows a catalog unit by its original code, without the project prefix", async () => {
    const w = await seeded("goc");
    const read = await readA(w);
    const u = await firstUnit(w, read);
    if (shownFor(read, u.upi) !== u.original) throw new Error("catalog unit shows bare number");
    expect(unitOf(read, u.upi).bareNumber).toMatch(/^\d+$/);
  });

  it("shows a company code, and carries the original code to find the unit by", async () => {
    const w = await seeded("rieng");
    const u = await firstUnit(w, await readA(w));
    await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", u.unitKey));
    const read = await readA(w);
    expect(shownFor(read, u.upi)).toBe("A-0501");
    if (!unitOf(read, u.upi).unitCodes?.includes(u.original))
      throw new Error("catalog code not carried");
  });
});

describe("ma tron tren dong that (E1, E3)", () => {
  it("the grid rows built from the real read carry the shape the unit tests use, and the finders work on them", async () => {
    const w = await seeded("dong");
    const u = await firstUnit(w, await readA(w));
    await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", u.unitKey));
    const read = await readA(w);
    const rows = inventoryRows({
      listings: read.current,
      listingUnits: read.listingUnits,
      units: read.units,
    });
    const id = read.listingUnits.find((x) => x.upi === u.upi)!.listingId;
    const row = rows.find((r) => r.id === id)!;
    expect(row["Listing.unitNumber"]).toBe("A-0501");
    expect(row.findBy).toEqual({
      codes: ["A-0501", u.original],
      bare: unitOf(read, u.upi).bareNumber,
    });
    for (const typed of ["A-0501", u.original, u.original.replace("-", " – ").toLowerCase()]) {
      const found = findByCode(rows, typed);
      if (found.kind !== "mot" || found.rows[0]!.id !== id)
        throw new Error(`unit code not found: «${typed}»`);
    }
    const bare = findByCode(rows, row.findBy!.bare!);
    expect(bare.rows.map((r) => r.id)).toContain(id);
    expect(searchSuggestions(rows, u.original).map((x) => x.value)).toContain("A-0501");
  });
});

// E3's rows (AC-4/5/10): the unit tests of tests/bang-hang-ma-can-tron.test.ts run on grid rows that this case builds
// from the real read and keeps in tests/bang-hang-ma-can-tron.dong-mau.json — never rows written by hand in the shape the
// reader gives. The case fails when the read no longer gives the kept rows ('sample rows drifted from the reader'); to
// take a deliberate change of the reader, run it once with BH2_GHI_DONG_MAU=1, which writes the file, and commit it.
const SAMPLE_ROWS_FILE = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "bang-hang-ma-can-tron.dong-mau.json",
);
const SECOND_LOW_RISE = "[MAU] Khu thấp tầng hai";

/**
 * A second MAU low-rise project, read and written by the catalog's own reader and writer: rows LK01 (unit 04, the twin
 * of the first project's LK01-04) and LK02 (unit 01). Keys from a counter after a first letter the first sample does
 * not use. Returns the upis of its units.
 */
async function seedSecondLowRise(w: World): Promise<string[]> {
  const first = JSON.parse(readFileSync(LOW_RISE_SAMPLE_FILE, "utf8")) as {
    complexes: { slug: string }[];
    rows: { code: string; complex: string; units: { number: string }[] }[];
  };
  const lk01 = first.rows.find((r) => r.code === "LK01")!;
  const file = {
    ...first,
    project: { slug: "mau-thap-tang-hai", name: SECOND_LOW_RISE },
    complexes: [{ slug: "mau-thap-tang-hai-phan-khu", name: "[MAU] Phân khu hai" }],
    rows: [
      {
        ...lk01,
        complex: "mau-thap-tang-hai-phan-khu",
        units: lk01.units.filter((u) => u.number === "04"),
      },
      {
        ...lk01,
        code: "LK02",
        complex: "mau-thap-tang-hai-phan-khu",
        units: lk01.units.filter((u) => u.number === "01"),
      },
    ],
  };
  let n = 0;
  const mint = (prefix: KeyPrefix) => {
    let left = ++n;
    const random = [30];
    for (let i = 0; i < 15; i++) {
      random.push(10 + (left % 22));
      left = Math.floor(left / 22);
    }
    return mintKey(prefix, SAMPLE_EPOCH_MS, random);
  };
  const read = readCatalogFile(file, SAMPLE_ALIAS_SOURCE, {
    mint,
    firstSeen: new Date(SAMPLE_EPOCH_MS).toISOString(),
  });
  if (!read.ok) throw new Error(`second low-rise sample refused: ${JSON.stringify(read.errors)}`);
  const upi = (u: string) => u.replace(/^urn:onehub:upi:/, SAMPLE_UPI_PREFIX);
  const catalog = {
    ...read.catalog,
    buildings: read.catalog.buildings.map((b) => ({ ...b, upi: upi(b.upi) })),
    units: read.catalog.units.map((u) => ({ ...u, upi: upi(u.upi) })),
  };
  await writeCatalog(w.db.owner, catalog);
  return catalog.units.map((u) => u.upi);
}

/** The catalog unit with the original code `code` inside (`among`) or outside the units `upis`. */
async function catalogUnitAmong(
  w: World,
  code: string,
  upis: string[],
  among: boolean,
): Promise<{ upi: string; unitKey: string }> {
  const { rows } = await w.db.owner.query<{ upi: string; unit_key: string }>(
    `select u.upi, u.unit_key from catalog_units u join catalog_aliases a on a.object_key = u.unit_key
      where a.kind = 'ma_goc' and a.retired_at is null and regexp_replace(a.value, '^[^/]*/', '') = $1
        and (u.upi = any($2::text[])) = $3 limit 1`,
    [code, upis, among],
  );
  if (!rows[0])
    throw new Error(`no catalog unit ${code} ${among ? "in" : "outside"} the second project`);
  return { upi: rows[0].upi, unitKey: rows[0].unit_key };
}

/** The fields of a grid row the unit tests read; the listing id becomes the row's role. */
const SAMPLE_FIELDS = [
  "Listing.unitNumber",
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Unit.propertySubType",
  "findBy",
] as const;

describe("ma tron, tep mau (E3)", () => {
  it("the unit tests' rows are the rows the real read gives", async () => {
    const w = await seeded("mau");
    await seedLowRiseSample(w.db.owner);
    const second = await seedSecondLowRise(w);
    const roles: [string, { upi: string; unitKey: string }][] = [
      ["r1", await offer(w, w.A, w.id.LA, "S1.01-0501")],
      ["r2", await offer(w, w.A, w.id.LA, "S1.02-0501")],
      ["r3", await offer(w, w.A, w.id.LA, "S1.03-0501")],
      ["r4", await offerUnit(w, w.A, w.id.LA, await catalogUnitAmong(w, "LK01-01", second, false))],
      ["r5", await offerUnit(w, w.A, w.id.LA, await catalogUnitAmong(w, "LK02-01", second, true))],
      ["r6", await offerUnit(w, w.A, w.id.LA, await catalogUnitAmong(w, "LK01-04", second, false))],
      ["r7", await offerUnit(w, w.A, w.id.LA, await catalogUnitAmong(w, "LK01-04", second, true))],
      ["r8", await offer(w, w.A, w.id.LA, "S1.05-1201")],
    ];
    // r3: the company code «A-0501», and a second one «B-0501» given then retired.
    const r3 = roles[2]![1];
    await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", r3.unitKey));
    const retired = await asAdminA(w, (c) => addCompanyUnitCode(c, "B-0501", r3.unitKey));
    await asAdminA(w, (c) => retireCompanyUnitCode(c, retired!));
    const read = await readA(w);
    const rows = inventoryRows({
      listings: read.current,
      listingUnits: read.listingUnits,
      units: read.units,
    });
    const sample = roles.map(([role, unit]) => {
      const id = read.current.find((l) =>
        read.listingUnits.some((x) => x.listingId === l.id && x.upi === unit.upi),
      )!.id;
      const row = rows.find((r) => r.id === id)!;
      return {
        id: role,
        ...Object.fromEntries(SAMPLE_FIELDS.map((f) => [f, row[f] ?? null])),
      };
    });
    if (process.env.BH2_GHI_DONG_MAU === "1")
      writeFileSync(SAMPLE_ROWS_FILE, `${JSON.stringify(sample, null, 2)}\n`);
    const kept: unknown = JSON.parse(readFileSync(SAMPLE_ROWS_FILE, "utf8"));
    if (JSON.stringify(kept) !== JSON.stringify(sample))
      throw new Error(
        `sample rows drifted from the reader:\n${JSON.stringify(sample)}\nkept:\n${JSON.stringify(kept)}`,
      );
  });
});

describe("mot kieu (E1)", () => {
  it("shows one code for the current and the earlier listings of a unit", async () => {
    const w = await seeded("kieu");
    const read = await readA(w);
    for (const l of read.earlier) {
      const upi = read.listingUnits.find((x) => x.listingId === l.id)!.upi;
      expect(l.unitNumber).toBe(shownFor(read, upi));
    }
  });
});

describe("cach ly (E2)", () => {
  it("company B never sees a code company A gave the same unit", async () => {
    const w = await seeded("cach_ly");
    const u = await firstUnit(w, await readA(w));
    // Round 2, finding t9 (shape 4): B offers the same unit, and A does read its own code — so «B never sees it» is
    // measured on a unit B reads, after a code that is really there.
    await offerUnit(w, w.B, w.id.Y, u);
    await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", u.unitKey));
    if (shownFor(await readA(w), u.upi) !== "A-0501") throw new Error("company code not written");
    const ofB = await readB(w);
    if (!ofB.units.some((x) => x.upi === u.upi))
      throw new Error("company B does not read the unit");
    const leaked = [...ofB.current, ...ofB.earlier].some((l) => l.unitNumber === "A-0501");
    const found = ofB.units.some(
      (x) => x.unitNumber === "A-0501" || x.unitCodes?.includes("A-0501"),
    );
    if (leaked || found) throw new Error("company code reached another company");
  });

  // The promise of E2 in full: both companies offer S1.03-0501; A reads its own code, B reads the original one and no
  // string of B's whole read holds A's code.
  it("company A reads its own code, company B the original code, on the same unit", async () => {
    const w = await seeded("cach_ly_hai");
    const a = await offer(w, w.A, w.id.LA, "S1.03-0501");
    await offer(w, w.B, w.id.Y, "S1.03-0501");
    await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", a.unitKey));
    const ofA = await readA(w);
    const ofB = await readB(w);
    expect(shownFor(ofA, a.upi)).toBe("A-0501");
    expect(shownFor(ofB, a.upi)).toBe("S1.03-0501");
    if (JSON.stringify(ofB).includes("A-0501")) throw new Error("company code leaked");
  });
});

describe("nhieu ma (E10)", () => {
  it("shows the newest active company code on every read; a retired code no longer finds", async () => {
    const w = await seeded("nhieu");
    const u = await firstUnit(w, await readA(w));
    const older = await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", u.unitKey));
    // created_at orders the codes: the second one is written later.
    await w.db.owner.query(
      "update company_catalog_aliases set created_at = now() - interval '1 day' where id::text = $1",
      [older],
    );
    await asAdminA(w, (c) => addCompanyUnitCode(c, "B-0501", u.unitKey));
    const first = await readA(w);
    const second = await readA(w);
    if (shownFor(first, u.upi) !== shownFor(second, u.upi)) throw new Error("unit code not stable");
    expect(shownFor(first, u.upi)).toBe("B-0501");
    expect(unitOf(first, u.upi).unitCodes).toContain("A-0501");
    await asAdminA(w, (c) => retireCompanyUnitCode(c, older!));
    const after = await readA(w);
    if (unitOf(after, u.upi).unitCodes?.includes("A-0501"))
      throw new Error("retired code still found");
    expect(unitOf(after, u.upi).unitCodes).toContain(u.original);
  });
});

// The six rows E1 writes before it measures (AC-1, AC-2): every kind of unit the grid shows, with the code each shows,
// the bare number the readers find in it, and the codes it is found by. E1-0501 stands for the named tower: the sample's
// floors start at 5, so no unit E1-0101 exists.
describe("ma tron, bang sau dong (E1)", () => {
  it("each kind of unit shows its whole code, read through withCompany from the real database", async () => {
    const w = await seeded("sau_dong");
    await seedLowRiseSample(w.db.owner);
    const apt = await offer(w, w.A, w.id.LA, "S1.01-0501");
    const tower = await offer(w, w.A, w.id.LA, "E1-0501");
    const low = await offer(w, w.A, w.id.LA, "LK01-01");
    const waiting = await pendingOffer(w, "Z9-77");
    const target = await catalogUnit(w, "S1.01-0502");
    const matched = await pendingOffer(w, "s1.01-0502", target.unitKey);
    const coded = await offer(w, w.A, w.id.LA, "S1.03-0501");
    await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", coded.unitKey));
    const read = await readA(w);
    const table: {
      upi: string;
      shown: string;
      bare?: string;
      codes?: string[];
      pin: string;
    }[] = [
      {
        upi: apt.upi,
        shown: "S1.01-0501",
        bare: "0501",
        codes: ["S1.01-0501"],
        pin: "catalog unit shows bare number",
      },
      { upi: tower.upi, shown: "E1-0501", bare: "0501", pin: "named tower prefixes the code" },
      { upi: low.upi, shown: "LK01-01", bare: "01", pin: "catalog unit shows bare number" },
      { upi: waiting, shown: "Z9-77", pin: "waiting pending unit lost its code" },
      { upi: matched, shown: "S1.01-0502", pin: MATCHED_PIN },
      {
        upi: coded.upi,
        shown: "A-0501",
        codes: ["A-0501", "S1.03-0501"],
        pin: "catalog code not carried",
      },
    ];
    for (const row of table) {
      const unit = unitOf(read, row.upi);
      if (shownFor(read, row.upi) !== row.shown || unit.unitNumber !== row.shown)
        throw new Error(`${row.pin}: «${shownFor(read, row.upi)}», expected «${row.shown}»`);
      if (row.bare !== undefined) expect(unit.bareNumber).toBe(row.bare);
      if (row.codes !== undefined && JSON.stringify(unit.unitCodes) !== JSON.stringify(row.codes))
        throw new Error(`${row.pin}: ${JSON.stringify(unit.unitCodes)}`);
    }
    // The matched pending unit is still found by the code the company typed, and by the catalog unit's codes.
    expect(unitOf(read, matched).unitCodes).toEqual(["S1.01-0502", "s1.01-0502"]);
  });

  it("a matched pending unit shows the company code its catalog unit carries", async () => {
    const w = await seeded("cho_rieng");
    const target = await offer(w, w.A, w.id.LA, "S1.03-0501");
    await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", target.unitKey));
    const matched = await pendingOffer(w, "S1.03 0501", target.unitKey);
    const read = await readA(w);
    if (shownFor(read, matched) !== "A-0501") throw new Error(MATCHED_PIN);
    expect(unitOf(read, matched).unitCodes).toEqual(["A-0501", "S1.03-0501", "S1.03 0501"]);
  });
});

// AC-2 on a pair the read does not build alike by construction: an earlier listing on a matched pending unit and the new
// listing on the catalog unit it matched are two units (two upis), and must still read one string.
describe("mot kieu, cap that (E1)", () => {
  it("the earlier listing on a matched pending unit and the new one on its catalog unit show one code", async () => {
    const w = await seeded("kieu_cap");
    const unit = await offer(w, w.A, w.id.LA, "S1.01-0502", { earlier: true });
    const pending = await pendingOffer(w, "s1.01-0502", unit.unitKey, false);
    const read = await readA(w);
    const earlierOnUnit = read.earlier.filter(
      (l) => read.listingUnits.find((x) => x.listingId === l.id)?.upi === unit.upi,
    );
    expect(earlierOnUnit.length).toBeGreaterThan(0);
    for (const l of earlierOnUnit) expect(l.unitNumber).toBe("S1.01-0502");
    if (shownFor(read, pending) !== shownFor(read, unit.upi))
      throw new Error(
        `${MATCHED_PIN}: «${shownFor(read, pending)}» beside «${shownFor(read, unit.upi)}»`,
      );
    expect(shownFor(read, unit.upi)).toBe("S1.01-0502");
  });
});

// E10 on the real database, not on the text of the query: two original codes from two sources, the earlier seen first;
// a retired original code no longer finds the unit.
describe("nhieu ma goc (E10)", () => {
  it("orders active original codes by first seen and drops a retired one", async () => {
    const w = await seeded("nhieu_goc");
    const u = await offer(w, w.A, w.id.LA, "S1.01-0501");
    const { rows } = await w.db.owner.query<{ id: string }>(
      `insert into catalog_aliases (object_key, kind, value, source, first_seen)
       values ($1, 'ma_goc', 'op1/S1.01-0501B', 'NGUON-HAI', now()) returning id::text`,
      [u.unitKey],
    );
    const before = await readA(w);
    expect(unitOf(before, u.upi).unitCodes).toEqual(["S1.01-0501", "S1.01-0501B"]);
    expect(shownFor(before, u.upi)).toBe("S1.01-0501");
    await w.db.owner.query("update catalog_aliases set retired_at = now() where id::text = $1", [
      rows[0]!.id,
    ]);
    const after = await readA(w);
    if (unitOf(after, u.upi).unitCodes?.includes("S1.01-0501B"))
      throw new Error("retired code still found");
    expect(unitOf(after, u.upi).unitCodes).toEqual(["S1.01-0501"]);
  });
});

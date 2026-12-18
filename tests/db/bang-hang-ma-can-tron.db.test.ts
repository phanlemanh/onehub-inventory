// Row BH-2 (bang-hang-ma-can-tron), evals E1, E2, E10 in the database: the inventory read through withCompany, under the
// API role, on this lane's Postgres, with codes written by the catalog's own writers (addCompanyUnitCode,
// retireCompanyUnitCode) — never by hand in the shape the reader expects.
//   «ma tron» (E1, AC-1/2) — a catalog unit shows its original code without the project prefix; a unit with a company
//     code shows that code and still carries the original one to find it by.
//   «mot kieu» (E1, AC-3) — the current listing and the earlier listings of one unit show one code.
//   «cach ly» (E2, AC-8) — company B never sees, nor finds by, a code company A gave the same catalog unit.
//   «nhieu ma» (E10, AC-10) — two company codes, one retired: two reads show the same code, the newest active one, and
//     the retired code is no longer among the codes the unit is found by.
import { afterEach, describe, expect, it, vi } from "vitest";

import { addCompanyUnitCode, retireCompanyUnitCode } from "@/modules/catalog/company-alias";
import type { DbClient } from "@/modules/identity/server";
import { withCompany } from "@/modules/identity/with-company";
import type { InventoryData, InventoryUnitRead } from "@/modules/listings/inventory-data";
import { readInventory } from "@/modules/listings/inventory-read";
import { findByCode, inventoryRows, searchSuggestions } from "@/modules/listings/ui/inventory-rows";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";
import { seedSampleInventory } from "./can-mau";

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
const shownFor = (read: InventoryData, upi: string): string | undefined => {
  const id = read.listingUnits.find((x) => x.upi === upi)?.listingId;
  return read.current.find((l) => l.id === id)?.unitNumber;
};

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
    await asAdminA(w, (c) => addCompanyUnitCode(c, "A-0501", u.unitKey));
    const ofB = await readB(w);
    const leaked = [...ofB.current, ...ofB.earlier].some((l) => l.unitNumber === "A-0501");
    const found = ofB.units.some(
      (x) => x.unitNumber === "A-0501" || x.unitCodes?.includes("A-0501"),
    );
    if (leaked || found) throw new Error("company code reached another company");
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

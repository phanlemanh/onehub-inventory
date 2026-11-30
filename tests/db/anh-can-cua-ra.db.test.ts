// Row 15 (anh-va-san-sang-ban), eval E8 (AC-7, SP-4): the customer page's photo door gives only Sendable photos, the cover
// first, with exactly the keys id, url, width, height and isCover — even to a team lead, who may see the Internal drawer.
// The unit has three Sendable photos (the second one the cover), two Internal and one removed. Break: a door that reads
// both drawers lets an Internal photo out, and the check says «internal photo left public door».
//   DB_LANE=n DB_PORT=5563 npx vitest run -c vitest.db.config.ts tests/db/anh-can-cua-ra.db.test.ts
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import type { DbClient } from "@/modules/identity/with-company";
import { publicPhotosOf, type PublicPhoto } from "@/modules/listings/server";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

let w: World;
let upi: string;
const ids: Record<string, string> = {};

beforeAll(async () => {
  // One database per run: a grading round runs the same file side by side, and a shared name drops the other run's.
  w = await world(`anh_can_cua_ra_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  upi = (
    await w.db.owner.query<{ upi: string }>("select upi from catalog_units order by upi limit 1")
  ).rows[0]!.upi;
  // Upload order: G1, N1, G2 (the cover), G3, N2, R (removed).
  for (const [name, drawer, cover, removed] of [
    ["G1", "Sendable", false, false],
    ["N1", "Internal", false, false],
    ["G2", "Sendable", true, false],
    ["G3", "Sendable", false, false],
    ["N2", "Internal", false, false],
    ["R", "Sendable", false, true],
  ] as const)
    ids[name] = (
      await w.db.owner.query<{ id: string }>(
        `insert into unit_photos (company_id, upi, drawer, is_cover, mime, width, height, bytes, uploaded_by,
                                  removed_by, removed_at)
         values ($1, $2, $3, $4, 'image/jpeg', 800, 600, 3, $5, $6, $7) returning id`,
        [w.A, upi, drawer, cover, w.id.TL, removed ? w.id.TL : null, removed ? new Date() : null],
      )
    ).rows[0]!.id;
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

/** What must never leave the customer page's door: the pinned message of each Internal or removed photo it gave. */
const leaks = (out: { id: string }[]) => [
  ...(out.some((p) => p.id === ids.N1 || p.id === ids.N2)
    ? ["internal photo left public door"]
    : []),
  ...(out.some((p) => p.id === ids.R) ? ["removed photo left public door"] : []),
];

/** The break: the same door reading both drawers. */
async function bothDrawers(c: DbClient, unit: { upi: string }): Promise<PublicPhoto[]> {
  const { rows } = await c.query(
    `select id, width, height, is_cover from unit_photos
      where removed_at is null and upi = $1 order by is_cover desc, seq`,
    [unit.upi],
  );
  return (rows as { id: string; width: number; height: number; is_cover: boolean }[]).map((r) => ({
    id: r.id,
    url: `/p/${r.id}`,
    width: r.width,
    height: r.height,
    isCover: r.is_cover,
  }));
}

describe("anh-can-cua-ra (E8, SP-4)", () => {
  it("gives the three Sendable photos, the cover first, with exactly id, url, width, height, isCover", async () => {
    const out = await asPerson(w, "TL", w.A, (c) => publicPhotosOf(c, { upi }, (id) => `/p/${id}`));
    expect(out.map((p) => p.id)).toEqual([ids.G2, ids.G1, ids.G3]);
    expect(leaks(out)).toEqual([]);
    for (const p of out)
      expect(Object.keys(p).sort()).toEqual(["height", "id", "isCover", "url", "width"]);
    expect(out.map((p) => p.isCover)).toEqual([true, false, false]);
  });

  it("break: a door that reads both drawers lets an Internal photo out", async () => {
    const out = await asPerson(w, "TL", w.A, (c) => bothDrawers(c, { upi }));
    expect(leaks(out)).toContain("internal photo left public door");
  });
});

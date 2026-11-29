// Row 15 (anh-va-san-sang-ban), eval E8 (AC-7, SP-4): the customer page's photo door gives only Sendable photos, the cover
// first, with exactly the keys url, width and height — even to a team lead, who may see the Internal drawer.
//   DB_LANE=n DB_PORT=5563 npx vitest run -c vitest.db.config.ts tests/db/anh-can-cua-ra.db.test.ts
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { publicPhotosOf } from "@/modules/listings/server";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

let w: World;
let upi: string;
const ids: Record<string, string> = {};

beforeAll(async () => {
  w = await world("anh_can_cua_ra");
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  upi = (
    await w.db.owner.query<{ upi: string }>("select upi from catalog_units order by upi limit 1")
  ).rows[0]!.upi;
  for (const [name, drawer, cover] of [
    ["first", "Sendable", false],
    ["paper", "Internal", false],
    ["cover", "Sendable", true],
  ] as const)
    ids[name] = (
      await w.db.owner.query<{ id: string }>(
        `insert into unit_photos (company_id, upi, drawer, is_cover, mime, width, height, bytes, uploaded_by)
         values ($1, $2, $3, $4, 'image/jpeg', 800, 600, 3, $5) returning id`,
        [w.A, upi, drawer, cover, w.id.TL],
      )
    ).rows[0]!.id;
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

describe("anh-can-cua-ra (SP-4)", () => {
  it("gives only Sendable photos, the cover first, and nothing but url, width and height", async () => {
    const out = await asPerson(w, "TL", w.A, (c) => publicPhotosOf(c, { upi }, (id) => `/p/${id}`));
    expect(
      out.map((p) => p.url),
      "anh-can-cua-ra: ảnh Nội bộ ra trang khách (SP-4)",
    ).toEqual([`/p/${ids.cover}`, `/p/${ids.first}`]);
    for (const p of out) expect(Object.keys(p).sort()).toEqual(["height", "url", "width"]);
  });
});

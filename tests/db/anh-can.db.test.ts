// Photos of a listing in the database (row 15, _acceptance/anh-va-san-sang-ban, AC-5, AC-6): the photo row and its bytes
// written through the door, withCompany, under the API role, on this lane's Postgres; the cover rules held by the table
// itself (migration 022). Company A holds the people of the permission-table world (LA, BA, TL, CA).
import { afterEach, describe, expect, it } from "vitest";

import { withCompany, type DbClient } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

async function photoWorld(suffix: string): Promise<{ w: World; listing: string }> {
  const w = await world(`anh_can_${suffix}`);
  worlds.push(w);
  const listing = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
     values ($1, $2, 'Incomplete', $3, '[Tên]')`,
    [listing, w.A, w.id.LA],
  );
  return { w, listing };
}

const as = <T>(w: World, who: Person, fn: (c: DbClient) => Promise<T>) =>
  withCompany(w.pool, { userId: w.id[who], companyId: w.A }, fn);

/** One photo the way the photo server writes it: both byte copies first, then the row, in one transaction. */
async function addPhoto(
  c: DbClient,
  w: World,
  listing: string,
  who: Person,
  tab: "Public" | "Private",
  cover: boolean,
): Promise<string> {
  const id = crypto.randomUUID();
  for (const variant of ["full", "thumb"])
    await c.query(
      "insert into photo_bytes (company_id, photo_id, variant, bytes) values ($1, $2, $3, $4)",
      [w.A, id, variant, Buffer.from([1, 2, 3])],
    );
  await c.query(
    `insert into listing_photos (id, company_id, listing_id, permission, is_cover, mime_type, width, height, thumb_width,
                                 thumb_height, full_bytes, thumb_bytes, added_by)
     values ($1, $2, $3, $4, $5, 'image/webp', 2560, 1920, 480, 360, 3, 3, $6)`,
    [id, w.A, listing, tab, cover, w.id[who]],
  );
  return id;
}

const failure = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (err) {
    const e = err as { code?: string; constraint?: string };
    return { code: e.code, constraint: e.constraint };
  }
  return null;
};

describe("anh-can (migration 022)", () => {
  it("the keeper adds a photo with its two byte copies through the door and reads them back", async () => {
    const { w, listing } = await photoWorld("them");
    const id = await as(w, "LA", (c) => addPhoto(c, w, listing, "LA", "Public", true));
    const back = await as(w, "LA", async (c) => ({
      rows: (
        await c.query("select permission, is_cover, company_id from listing_photos where id = $1", [
          id,
        ])
      ).rows,
      bytes: (
        await c.query(
          "select variant, bytes from photo_bytes where photo_id = $1 order by variant",
          [id],
        )
      ).rows as { variant: string; bytes: Buffer }[],
    }));
    expect(back.rows).toEqual([{ permission: "Public", is_cover: true, company_id: w.A }]);
    expect(back.bytes.map((b) => [b.variant, [...b.bytes]])).toEqual([
      ["full", [1, 2, 3]],
      ["thumb", [1, 2, 3]],
    ]);
  });

  it("a Private photo is never the cover: the table refuses it", async () => {
    const { w, listing } = await photoWorld("bia_noi_bo");
    expect(
      await failure(as(w, "LA", (c) => addPhoto(c, w, listing, "LA", "Private", true))),
    ).toEqual({ code: "23514", constraint: "listing_photos_cover_public" });
    // Moving the cover to Private without giving up the cover is refused the same way.
    const id = await as(w, "TL", (c) => addPhoto(c, w, listing, "TL", "Public", true));
    expect(
      await failure(
        as(w, "TL", (c) =>
          c.query("update listing_photos set permission = 'Private' where id = $1", [id]),
        ),
      ),
    ).toEqual({ code: "23514", constraint: "listing_photos_cover_public" });
  });

  it("one cover in use per listing: a second is refused, a removed cover makes room", async () => {
    const { w, listing } = await photoWorld("hai_bia");
    const first = await as(w, "LA", (c) => addPhoto(c, w, listing, "LA", "Public", true));
    expect(
      await failure(as(w, "LA", (c) => addPhoto(c, w, listing, "LA", "Public", true))),
    ).toEqual({ code: "23505", constraint: "listing_photos_one_cover" });
    // Nothing of the refused photo stayed: neither its row nor its bytes.
    const counts = await as(w, "LA", async (c) => ({
      photos: (await c.query("select 1 from listing_photos")).rowCount,
      bytes: (await c.query("select 1 from photo_bytes")).rowCount,
    }));
    expect(counts).toEqual({ photos: 1, bytes: 2 });
    // Positive control: once the first cover is removed, another photo may be the cover.
    await as(w, "LA", (c) =>
      c.query("update listing_photos set removed_at = now(), removed_by = $2 where id = $1", [
        first,
        w.id.LA,
      ]),
    );
    await expect(
      as(w, "LA", (c) => addPhoto(c, w, listing, "LA", "Public", true)),
    ).resolves.toMatch(/^[0-9a-f-]{36}$/);
  });

  it("bytes without a photo row of the same company do not outlive the transaction", async () => {
    const { w } = await photoWorld("byte_mo_coi");
    expect(
      await failure(
        as(w, "TL", (c) =>
          c.query(
            "insert into photo_bytes (company_id, photo_id, variant, bytes) values ($1, $2, 'full', $3)",
            [w.A, crypto.randomUUID(), Buffer.from([1])],
          ),
        ),
      ),
    ).toEqual({ code: "23503", constraint: "photo_bytes_photo" });
  });
});

// Photos of a listing in the database (row 15, _acceptance/anh-va-san-sang-ban, AC-5, AC-6): the photo row and its bytes
// written through the door, withCompany, under the API role, on this lane's Postgres; the cover rules held by the table
// itself (migration 022); the photo server's rules (Task 4) on top: counts, cover, undo, purge. Company A holds the
// people of the permission-table world (LA, BA, TL, CA, X).
import { afterEach, describe, expect, it } from "vitest";

import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { postgresPhotoStore, type PhotoStore } from "@/modules/listings/photo-store";
import {
  addPhoto,
  listPhotos,
  movePhoto,
  PhotoError,
  purgeRemovedPhotos,
  readPhotoBytes,
  removePhoto,
  restorePhoto,
  setCover,
  type PhotoActor,
} from "@/modules/listings/photos-server";
import { publicPhotos } from "@/modules/listings/public-photos";

import { concat, exifApp1, heic, jpeg, pdf, xmpApp1 } from "../fixtures/anh/sinh-anh";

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
async function writeRaw(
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
    const id = await as(w, "LA", (c) => writeRaw(c, w, listing, "LA", "Public", true));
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
      await failure(as(w, "LA", (c) => writeRaw(c, w, listing, "LA", "Private", true))),
    ).toEqual({ code: "23514", constraint: "listing_photos_cover_public" });
    // Moving the cover to Private without giving up the cover is refused the same way.
    const id = await as(w, "TL", (c) => writeRaw(c, w, listing, "TL", "Public", true));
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
    const first = await as(w, "LA", (c) => writeRaw(c, w, listing, "LA", "Public", true));
    expect(
      await failure(as(w, "LA", (c) => writeRaw(c, w, listing, "LA", "Public", true))),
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
      as(w, "LA", (c) => writeRaw(c, w, listing, "LA", "Public", true)),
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

// ---------- the photo server (Task 4): add, cover, tabs, remove, undo, read, purge ----------

const actorOf = (w: World, who: Person): PhotoActor => ({
  userId: w.id[who],
  scope: who === "LA" || who === "X" ? "own" : "company",
});

/** Runs a photo-server call as `who` through the door, with the Postgres store on the same transaction. */
const server = <T>(
  w: World,
  who: Person,
  fn: (c: DbClient, store: PhotoStore, actor: PhotoActor) => Promise<T>,
) => as(w, who, (c) => fn(c, postgresPhotoStore(c), actorOf(w, who)));

/** The code of a photo-server refusal, or null when the call went through. */
const refusal = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (err) {
    if (err instanceof PhotoError) return err.code;
    throw err;
  }
  return null;
};

const FULL = jpeg(64, 48, [exifApp1(), xmpApp1()]);
const THUMB = jpeg(32, 24, [exifApp1()]);

const add = (w: World, who: Person, listing: string, tab: "Public" | "Private" = "Public") =>
  server(w, who, (c, s, a) => addPhoto(c, s, a, listing, tab, FULL, THUMB));

/** Rows and bytes of the listing as the table owner sees them. */
async function stored(w: World, listing: string) {
  const photos = await w.db.owner.query<{
    id: string;
    permission: string;
    is_cover: boolean;
    removed_at: Date | null;
    purged_at: Date | null;
  }>(
    `select id, permission, is_cover, removed_at, purged_at from listing_photos where listing_id = $1
      order by added_at, id`,
    [listing],
  );
  const bytes = await w.db.owner.query<{ photo_id: string; variant: string }>(
    `select b.photo_id, b.variant from photo_bytes b join listing_photos p on p.id = b.photo_id
      where p.listing_id = $1`,
    [listing],
  );
  return { photos: photos.rows, bytes: bytes.rows };
}

const activeCovers = async (w: World, listing: string) =>
  (await stored(w, listing)).photos.filter((p) => p.is_cover && !p.removed_at).map((p) => p.id);

/** Adds `n` photos to `tab` in one transaction (fixtures for the limit cases). */
const addMany = (w: World, who: Person, listing: string, tab: "Public" | "Private", n: number) =>
  server(w, who, async (c, s, a) => {
    for (let i = 0; i < n; i++) await addPhoto(c, s, a, listing, tab, FULL, THUMB);
  });

describe("photo server (Task 4)", () => {
  it("three photos: the first Public one becomes the cover, a reload lists all three without hidden blocks", async () => {
    const { w, listing } = await photoWorld("may_chu_them");
    const first = await add(w, "LA", listing);
    await add(w, "LA", listing, "Private");
    const third = await add(w, "TL", listing);
    expect(first.isCover).toBe(true);
    expect(third.isCover).toBe(false);
    const list = await server(w, "LA", (c, s, a) => listPhotos(c, s, a, listing));
    expect(list.map((p) => [p.permission, p.isCover])).toEqual([
      ["Public", true],
      ["Private", false],
      ["Public", false],
    ]);
    expect(list[0]).toMatchObject({ width: 64, height: 48, thumbWidth: 32, thumbHeight: 24 });
    expect((await stored(w, listing)).bytes).toHaveLength(6);
    // The stored bytes carry no Exif, no XMP: the fixture did (positive control).
    const has = (b: Uint8Array, s: string) => Buffer.from(b).includes(s, 0, "latin1");
    expect(has(FULL, "Exif") && has(FULL, "http://ns.adobe.com/xap/1.0/")).toBe(true);
    for (const variant of ["full", "thumb"] as const) {
      const back = await server(w, "LA", (c, s, a) => readPhotoBytes(c, s, a, first.id, variant));
      expect(back.mime).toBe("image/jpeg");
      expect(has(back.bytes, "Exif") || has(back.bytes, "http://ns.adobe.com/xap/1.0/")).toBe(
        false,
      );
    }
  });

  it("the 31st Public and the 21st Private photo are photo-too-many: no row, no byte", async () => {
    const { w, listing } = await photoWorld("may_chu_so");
    await addMany(w, "LA", listing, "Public", 30);
    await addMany(w, "LA", listing, "Private", 20);
    expect(await refusal(add(w, "LA", listing, "Public"))).toBe("photo-too-many");
    expect(await refusal(add(w, "TL", listing, "Private"))).toBe("photo-too-many");
    const s = await stored(w, listing);
    expect([s.photos.length, s.bytes.length]).toEqual([50, 100]);
  });

  it("refuses by bytes: a PDF is photo-type, over 4 MB or over 2560 px is photo-too-large, nothing written", async () => {
    const { w, listing } = await photoWorld("may_chu_loai");
    const try_ = (full: Uint8Array, thumb = THUMB) =>
      refusal(server(w, "LA", (c, s, a) => addPhoto(c, s, a, listing, "Public", full, thumb)));
    expect(await try_(pdf())).toBe("photo-type");
    expect(await try_(FULL, heic())).toBe("photo-type");
    expect(await try_(concat(FULL, new Uint8Array(4 * 1024 ** 2)))).toBe("photo-too-large");
    expect(await try_(jpeg(2561, 16))).toBe("photo-too-large");
    expect(await try_(FULL, jpeg(481, 16))).toBe("photo-too-large");
    expect(await stored(w, listing)).toEqual({ photos: [], bytes: [] });
  });

  it("an own-scope agent who does not keep the unit cannot add: photo-not-found", async () => {
    const { w, listing } = await photoWorld("may_chu_khong_giu");
    expect(await refusal(add(w, "X", listing))).toBe("photo-not-found");
    expect(await stored(w, listing)).toEqual({ photos: [], bytes: [] });
  });

  it("when the row cannot be written, the bytes just written are removed again", async () => {
    const { w, listing } = await photoWorld("may_chu_loi_dong");
    await w.db.owner.query(
      "alter table listing_photos add constraint test_refuse_rows check (false) not valid",
    );
    const removed: string[] = [];
    const err = await as(w, "LA", async (c) => {
      const inner = postgresPhotoStore(c);
      const spy: PhotoStore = {
        put: (k, b, m) => inner.put(k, b, m),
        get: (k) => inner.get(k),
        remove: async (keys) => {
          removed.push(...keys.map((k) => k.variant));
          await inner.remove(keys);
        },
      };
      return addPhoto(c, spy, actorOf(w, "LA"), listing, "Public", FULL, THUMB).catch(
        (e: { constraint?: string }) => e.constraint,
      );
    }).catch(() => "rolled back");
    expect(err).toBe("test_refuse_rows");
    expect(removed).toEqual(["full", "thumb"]);
  });

  it("Review Focus 1: two cover changes in parallel leave exactly one cover", async () => {
    const { w, listing } = await photoWorld("may_chu_bia_song_song");
    await addMany(w, "LA", listing, "Public", 3);
    const ids = (await stored(w, listing)).photos.map((p) => p.id);
    for (let round = 0; round < 5; round++) {
      const results = await Promise.allSettled([
        server(w, "LA", (c, s, a) => setCover(c, s, a, ids[1]!)),
        server(w, "TL", (c, s, a) => setCover(c, s, a, ids[2]!)),
      ]);
      expect(results.map((r) => r.status)).toEqual(["fulfilled", "fulfilled"]);
      expect(await activeCovers(w, listing)).toHaveLength(1);
      await server(w, "TL", (c, s, a) => setCover(c, s, a, ids[0]!));
    }
  });

  it("moving the cover to Private gives the cover to the oldest Public photo left; Private never becomes cover", async () => {
    const { w, listing } = await photoWorld("may_chu_chuyen_ngan");
    await addMany(w, "LA", listing, "Public", 3);
    const [p1, p2, p3] = (await stored(w, listing)).photos.map((p) => p.id) as [
      string,
      string,
      string,
    ];
    await server(w, "LA", (c, s, a) => setCover(c, s, a, p3));
    expect(await activeCovers(w, listing)).toEqual([p3]);
    await server(w, "LA", (c, s, a) => movePhoto(c, s, a, p3, "Private"));
    expect(await activeCovers(w, listing)).toEqual([p1]);
    expect(await refusal(server(w, "LA", (c, s, a) => setCover(c, s, a, p3)))).toBe(
      "photo-private-cover",
    );
    // Back to Public: it does not take the cover from p1.
    await server(w, "LA", (c, s, a) => movePhoto(c, s, a, p3, "Public"));
    expect(await activeCovers(w, listing)).toEqual([p1]);
    // Every Public photo moved away: no cover; the first one back takes it.
    for (const id of [p1, p2, p3])
      await server(w, "LA", (c, s, a) => movePhoto(c, s, a, id, "Private"));
    expect(await activeCovers(w, listing)).toEqual([]);
    await server(w, "LA", (c, s, a) => movePhoto(c, s, a, p2, "Public"));
    expect(await activeCovers(w, listing)).toEqual([p2]);
  });

  it("a photo moved back to Public takes the last place of the tab and keeps the day it was added (E5)", async () => {
    const { w, listing } = await photoWorld("may_chu_ve_cuoi_ngan");
    await addMany(w, "LA", listing, "Public", 3);
    const [p1, p2, p3] = (await stored(w, listing)).photos.map((p) => p.id) as [
      string,
      string,
      string,
    ];
    const order = async () =>
      (await server(w, "LA", (c, s, a) => listPhotos(c, s, a, listing))).map((p) => p.id);
    const addedAt = async () =>
      (await server(w, "LA", (c, s, a) => listPhotos(c, s, a, listing))).find((p) => p.id === p2)
        ?.addedAt;
    expect(await order()).toEqual([p1, p2, p3]);
    const before = await addedAt();
    await server(w, "LA", (c, s, a) => movePhoto(c, s, a, p2, "Private"));
    await server(w, "LA", (c, s, a) => movePhoto(c, s, a, p2, "Public"));
    expect(await order()).toEqual([p1, p3, p2]);
    expect(await addedAt()).toBe(before);
    expect((await as(w, "TL", (c) => publicPhotos(c, listing))).map((p) => p.href)).toEqual(
      [p1, p3, p2].map((id) => `/api/v1/listing-photos/${id}/full`),
    );
  });

  it("removing the cover gives the cover to the oldest Public photo left; its bytes read as photo-not-found", async () => {
    const { w, listing } = await photoWorld("may_chu_xoa_bia");
    await addMany(w, "LA", listing, "Public", 3);
    const [p1, p2] = (await stored(w, listing)).photos.map((p) => p.id) as [string, string];
    await server(w, "LA", (c, s, a) => removePhoto(c, s, a, p1));
    expect(await activeCovers(w, listing)).toEqual([p2]);
    const row = (await stored(w, listing)).photos.find((p) => p.id === p1)!;
    expect(row.removed_at).not.toBeNull();
    expect(await refusal(server(w, "LA", (c, s, a) => readPhotoBytes(c, s, a, p1, "full")))).toBe(
      "photo-not-found",
    );
    expect(
      (await server(w, "LA", (c, s, a) => listPhotos(c, s, a, listing))).map((p) => p.id),
    ).not.toContain(p1);
  });

  it("Review Focus 2: undo of a removed cover returns it to its tab without taking the new cover", async () => {
    const { w, listing } = await photoWorld("may_chu_hoan_tac");
    await addMany(w, "LA", listing, "Public", 2);
    const [p1, p2] = (await stored(w, listing)).photos.map((p) => p.id) as [string, string];
    await server(w, "LA", (c, s, a) => removePhoto(c, s, a, p1));
    expect(await activeCovers(w, listing)).toEqual([p2]);
    await server(w, "TL", (c, s, a) => restorePhoto(c, s, a, p1));
    const back = (await stored(w, listing)).photos.find((p) => p.id === p1)!;
    expect([back.permission, back.removed_at]).toEqual(["Public", null]);
    expect(await activeCovers(w, listing)).toEqual([p2]);
    const bytes = await server(w, "LA", (c, s, a) => readPhotoBytes(c, s, a, p1, "thumb"));
    expect(bytes.bytes.length).toBeGreaterThan(0);
    // The only Public photo removed and undone takes the cover back: the listing had none.
    await server(w, "LA", (c, s, a) => removePhoto(c, s, a, p2));
    await server(w, "LA", (c, s, a) => removePhoto(c, s, a, p1));
    expect(await activeCovers(w, listing)).toEqual([]);
    await server(w, "LA", (c, s, a) => restorePhoto(c, s, a, p2));
    expect(await activeCovers(w, listing)).toEqual([p2]);
  });

  it("Review Focus 3: the 30th and 31st photo added at the same time, exactly one goes in", async () => {
    const { w, listing } = await photoWorld("may_chu_so_song_song");
    await addMany(w, "LA", listing, "Public", 29);
    const results = await Promise.allSettled([add(w, "LA", listing), add(w, "TL", listing)]);
    const codes = results.map((r) =>
      r.status === "fulfilled" ? "ok" : r.reason instanceof PhotoError ? r.reason.code : r.reason,
    );
    expect(codes.sort()).toEqual(["ok", "photo-too-many"]);
    const s = await stored(w, listing);
    expect([s.photos.length, s.bytes.length]).toEqual([30, 60]);
  });

  it("purge with a clock 31 days on erases both bytes and marks the row; a photo removed 29 days before stays", async () => {
    const { w, listing } = await photoWorld("may_chu_don");
    await addMany(w, "LA", listing, "Public", 3);
    const [p1, p2, p3] = (await stored(w, listing)).photos.map((p) => p.id) as [
      string,
      string,
      string,
    ];
    await server(w, "LA", (c, s, a) => removePhoto(c, s, a, p1));
    await server(w, "LA", (c, s, a) => removePhoto(c, s, a, p2));
    // p2 was removed two days after p1.
    await w.db.owner.query(
      "update listing_photos set removed_at = removed_at + interval '2 days' where id = $1",
      [p2],
    );
    // Another agent's unit with a photo due: the own-scope keeper of this listing does not see it to purge, and that
    // is no failure.
    const other = crypto.randomUUID();
    await w.db.owner.query(
      `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
       values ($1, $2, 'Incomplete', $3, '[Tên]')`,
      [other, w.A, w.id.X],
    );
    const o1 = (await add(w, "X", other)).id;
    await server(w, "X", (c, s, a) => removePhoto(c, s, a, o1));

    const clock = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000);
    const purged = await server(w, "LA", (c, s, a) => purgeRemovedPhotos(c, s, a, clock));
    expect(purged).toBe(1);
    const s = await stored(w, listing);
    expect(s.bytes.filter((b) => b.photo_id === p1)).toEqual([]);
    expect(s.photos.find((p) => p.id === p1)!.purged_at).not.toBeNull();
    expect(s.bytes.filter((b) => b.photo_id === p2)).toHaveLength(2);
    expect(s.bytes.filter((b) => b.photo_id === p3)).toHaveLength(2);
    expect((await stored(w, other)).bytes).toHaveLength(2);
    expect(await refusal(server(w, "LA", (c, s2, a) => restorePhoto(c, s2, a, p1)))).toBe(
      "photo-not-found",
    );
    // The team lead purges for the whole company.
    expect(await server(w, "TL", (c, s2, a) => purgeRemovedPhotos(c, s2, a, clock))).toBe(1);
    expect((await stored(w, other)).bytes).toEqual([]);
  });

  it("every write purges what is due for that company", async () => {
    const { w, listing } = await photoWorld("may_chu_ghi_don");
    await addMany(w, "LA", listing, "Public", 2);
    const [p1, p2] = (await stored(w, listing)).photos.map((p) => p.id) as [string, string];
    await server(w, "LA", (c, s, a) => removePhoto(c, s, a, p1));
    await w.db.owner.query(
      "update listing_photos set removed_at = now() - interval '31 days' where id = $1",
      [p1],
    );
    await server(w, "LA", (c, s, a) => setCover(c, s, a, p2));
    const s = await stored(w, listing);
    expect(s.bytes.filter((b) => b.photo_id === p1)).toEqual([]);
    expect(s.photos.find((p) => p.id === p1)!.purged_at).not.toBeNull();
  });

  it("publicPhotos on the database: only Public photos in use, the cover first, Private never", async () => {
    const { w, listing } = await photoWorld("cong_khai");
    await addMany(w, "LA", listing, "Public", 3);
    await addMany(w, "LA", listing, "Private", 2);
    const [p1, p2, p3] = (await stored(w, listing)).photos
      .filter((p) => p.permission === "Public")
      .map((p) => p.id) as [string, string, string];
    await server(w, "LA", (c, s, a) => setCover(c, s, a, p3));
    await server(w, "LA", (c, s, a) => removePhoto(c, s, a, p2));
    const out = await as(w, "TL", (c) => publicPhotos(c, listing));
    expect(out).toEqual([
      { order: 0, width: 64, height: 48, href: `/api/v1/listing-photos/${p3}/full` },
      { order: 1, width: 64, height: 48, href: `/api/v1/listing-photos/${p1}/full` },
    ]);
  });
});

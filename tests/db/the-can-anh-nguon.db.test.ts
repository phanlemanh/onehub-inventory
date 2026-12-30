// Row ZL-7, evals E5, E7 and E8 in the database (_acceptance/the-can-va-anh-chu-gui): a photo knows its source, a source
// has one photo in use per listing, and the photos of a source are erased for good. The two privileged functions of
// migration 080 (the owner's word: the-can-va-anh-chu-gui#d-20261225T001345Z-54) are read here under each role.
import { afterEach, describe, expect, it, vi } from "vitest";

import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { postgresPhotoStore, type PhotoKey, type PhotoStore } from "@/modules/listings/photo-store";
import { createPhotoHandlers } from "@/modules/listings/photos-http";
import { readPhotosOfSource } from "@/modules/listings/photos-of-source";
import {
  addPhoto,
  listPhotos,
  movePhoto,
  PhotoError,
  purgeAllDue,
  purgeRemovedPhotos,
  readPhotoBytes,
  removePhoto,
  restorePhoto,
  setCover,
  type PhotoActor,
  type PhotoTab,
} from "@/modules/listings/photos-server";

import { jpeg } from "../fixtures/anh/sinh-anh";

import { dropWorld, joinB, world, type Person, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const FULL = jpeg(64, 48);
const THUMB = jpeg(32, 24);
const ROUNDS = 50;
const newKey = () => crypto.randomUUID();

async function listingOf(w: World, company: string, keeper: Person): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
     values ($1, $2, 'Incomplete', $3, '[Tên]')`,
    [id, company, w.id[keeper]],
  );
  return id;
}

/** A world with one listing of company A, kept by LA. */
async function photoWorld(suffix: string): Promise<{ w: World; listing: string }> {
  const w = await world(`the_can_anh_${suffix}`);
  worlds.push(w);
  return { w, listing: await listingOf(w, w.A, "LA") };
}

const actorOf = (w: World, who: Person): PhotoActor => ({
  userId: w.id[who],
  scope: who === "LA" || who === "X" ? "own" : "company",
});
const as = <T>(w: World, who: Person, fn: (c: DbClient) => Promise<T>, company = w.A) =>
  withCompany(w.pool, { userId: w.id[who], companyId: company }, fn);
type Call<T> = (c: DbClient, store: PhotoStore, actor: PhotoActor) => Promise<T>;
const server = <T>(w: World, who: Person, fn: Call<T>) =>
  as(w, who, (c) => fn(c, postgresPhotoStore(c), actorOf(w, who)));

/** A Private photo of this source in a new listing of company B, written by the owner of the tables. */
async function photoInB(w: World, keeper: Person, key: string) {
  const id = crypto.randomUUID();
  const listing = await listingOf(w, w.B, keeper);
  await w.db.owner.query(
    `insert into listing_photos (id, company_id, listing_id, permission, mime_type, width, height, thumb_width,
                                 thumb_height, full_bytes, thumb_bytes, added_by, source_key)
     values ($1, $2, $3, 'Private', 'image/jpeg', 1, 1, 1, 1, 1, 1, $4, $5)`,
    [id, w.B, listing, w.id[keeper], key],
  );
  return { id, listing };
}

const nothing = async () => {};
const add = (
  w: World,
  who: Person,
  listing: string,
  key?: string,
  tab: PhotoTab = "Private",
  record: (id: string) => Promise<void> = nothing,
) =>
  server(w, who, (c, s, a) =>
    addPhoto(c, s, a, listing, tab, FULL, THUMB, key ? { key, record } : undefined),
  );
const change = {
  remove: (w: World, id: string, who: Person = "LA") =>
    server(w, who, (c, s, a) => removePhoto(c, s, a, id)),
  restore: (w: World, id: string, who: Person = "LA") =>
    server(w, who, (c, s, a) => restorePhoto(c, s, a, id)),
};

/** The code of a photo refusal, «ok» when it went through; anything else is thrown on, so a 500 is never a refusal. */
const said = async (p: Promise<unknown>): Promise<string> => {
  try {
    await p;
    return "ok";
  } catch (err) {
    if (err instanceof PhotoError) return err.code;
    throw err;
  }
};
const sqlState = async (p: Promise<unknown>) =>
  p.then(
    () => null,
    (err: { code?: string }) => err.code,
  );

type Row = {
  id: string;
  company_id: string;
  permission: PhotoTab;
  source_key: string | null;
  removed_at: Date | null;
  removed_by: string | null;
  erased_at: Date | null;
  purged_at: Date | null;
  bytes: number;
};
/** Every photo as the table owner sees it, by id, with how many byte copies it still has. */
async function rows(w: World): Promise<Map<string, Row>> {
  const { rows: all } = await w.db.owner.query<Row>(
    `select p.id, p.company_id, p.permission, p.source_key, p.removed_at, p.removed_by, p.erased_at, p.purged_at,
            (select count(*)::int from photo_bytes b where b.photo_id = p.id) as bytes
       from listing_photos p order by p.added_at, p.id`,
  );
  return new Map(all.map((r) => [r.id, r]));
}
const inUse = async (w: World, key: string) =>
  [...(await rows(w)).values()].filter((r) => r.source_key === key && !r.removed_at).length;
const erase = (w: World, keys: string[], by: string | null = null, company = w.A) =>
  w.db.owner.query("select app.erase_photos_by_source($1, $2, $3)", [company, keys, by]);

/** Waits until some statement of this database stands in line for a lock. */
async function someoneWaits(w: World): Promise<void> {
  for (let i = 0; i < 200; i++) {
    // Inside an open transaction the activity view is a snapshot until it is cleared.
    await w.db.owner.query("select pg_stat_clear_snapshot()");
    const { rows: r } = await w.db.owner.query<{ n: number }>(
      `select count(*)::int as n from pg_stat_activity
        where datname = current_database() and wait_event_type = 'Lock'`,
    );
    if (r[0]!.n > 0) return;
    await new Promise((done) => setTimeout(done, 10));
  }
  throw new Error("nobody waited for a lock");
}

describe("one photo in use for a source in a listing (E5)", () => {
  it("a second time in the same unit is refused before a byte is kept, and the transaction still reads", async () => {
    const { w, listing } = await photoWorld("mot_lan");
    const key = newKey();
    const first = await add(w, "LA", listing, key);
    const puts: PhotoKey[] = [];
    const after = await as(w, "TL", async (c) => {
      const inner = postgresPhotoStore(c);
      const store: PhotoStore = {
        get: (k) => inner.get(k),
        remove: (k) => inner.remove(k),
        put: (k, b, m) => (puts.push(k), inner.put(k, b, m)),
      };
      const actor = actorOf(w, "TL");
      const origin = { key, record: nothing };
      const code = await said(addPhoto(c, store, actor, listing, "Public", FULL, THUMB, origin));
      return { code, seen: (await listPhotos(c, store, actor, listing)).map((p) => p.id) };
    });
    expect(after).toEqual({ code: "photo-again", seen: [first.id] });
    expect(puts).toEqual([]);
    const all = [...(await rows(w)).values()];
    expect(all.map((r) => [r.source_key, r.bytes])).toEqual([[key, 2]]);
    // Another unit takes the same source, and a photo with no source goes in as often as one likes.
    const other = await listingOf(w, w.A, "LA");
    expect(await said(add(w, "LA", other, key))).toBe("ok");
    expect(await said(add(w, "LA", listing))).toBe("ok");
    expect(await said(add(w, "LA", listing))).toBe("ok");
  });

  it("removed, added again, then the first removal undone: refused, both as they were", async () => {
    const { w, listing } = await photoWorld("go_lai");
    const key = newKey();
    const first = (await add(w, "LA", listing, key)).id;
    await change.remove(w, first);
    const second = (await add(w, "LA", listing, key)).id;
    expect(await said(change.restore(w, first))).toBe("photo-again");
    const all = await rows(w);
    expect(all.get(first)!.removed_at).not.toBeNull();
    expect(all.get(second)!.removed_at).toBeNull();
    // Once the second is gone the first may come back.
    await change.remove(w, second);
    expect(await said(change.restore(w, first))).toBe("ok");
  });

  it("two people at once, over and over: one photo in use every time", async () => {
    const { w, listing } = await photoWorld("hai_nguoi");
    for (let i = 0; i < ROUNDS; i++) {
      const key = newKey();
      const got = await Promise.all([
        said(add(w, "LA", listing, key)),
        said(add(w, "TL", listing, key)),
      ]);
      expect(got.sort(), `round ${i}`).toEqual(["ok", "photo-again"]);
      expect(await inUse(w, key)).toBe(1);
      await w.db.owner.query("delete from listing_photos");
    }
  }, 60_000);

  it("an undo and a new add at once, over and over: one photo in use every time", async () => {
    const { w, listing } = await photoWorld("hoan_tac_va_them");
    for (let i = 0; i < ROUNDS; i++) {
      const key = newKey();
      const { id } = await add(w, "LA", listing, key);
      await change.remove(w, id);
      const got = await Promise.all([
        said(change.restore(w, id, "TL")),
        said(add(w, "LA", listing, key)),
      ]);
      expect(got.sort(), `round ${i}`).toEqual(["ok", "photo-again"]);
      expect(await inUse(w, key)).toBe(1);
      await w.db.owner.query("delete from listing_photos");
    }
  }, 60_000);

  it("the table itself refuses a second one in use, by whatever way it is written", async () => {
    const { w, listing } = await photoWorld("chi_muc");
    const key = newKey();
    const write = () =>
      w.db.owner.query(
        `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width,
                                     thumb_height, full_bytes, thumb_bytes, added_by, source_key)
         values ($1, $2, 'Private', 'image/jpeg', 1, 1, 1, 1, 1, 1, $3, $4)`,
        [w.A, listing, w.id.LA, key],
      );
    await write();
    expect(await sqlState(write()), "the table takes the same photo twice").toBe("23505");
  });

  it("a record that cannot be written leaves no row and no byte, in a store outside the transaction too", async () => {
    const { w, listing } = await photoWorld("ghi_dau_hong");
    const bucket = new Set<string>();
    const outside: PhotoStore = {
      put: async (k) => void bucket.add(`${k.photoId}/${k.variant}`),
      get: async () => null,
      remove: async (keys) => keys.forEach((k) => bucket.delete(`${k.photoId}/${k.variant}`)),
    };
    const seen: number[] = [];
    const record = async () => {
      seen.push(bucket.size);
      throw new Error("no line");
    };
    const origin = { key: newKey(), record };
    await expect(
      as(w, "LA", (c) =>
        addPhoto(c, outside, actorOf(w, "LA"), listing, "Private", FULL, THUMB, origin),
      ),
    ).rejects.toThrow("no line");
    expect(seen).toEqual([2]);
    expect(bucket.size).toBe(0);
    await expect(add(w, "LA", listing, newKey(), "Private", record)).rejects.toThrow("no line");
    expect((await rows(w)).size).toBe(0);
    const left = await w.db.owner.query("select 1 from photo_bytes");
    expect(left.rowCount).toBe(0);
  });

  it("the record gets the new photo's id, inside the same transaction as its row", async () => {
    const { w, listing } = await photoWorld("ghi_dau");
    const key = newKey();
    const got = await server(w, "LA", async (c, s, a) => {
      let recorded = "";
      const photo = await addPhoto(c, s, a, listing, "Private", FULL, THUMB, {
        key,
        record: async (id) => {
          const there = await c.query("select source_key from listing_photos where id = $1", [id]);
          recorded = `${id}/${(there.rows[0] as { source_key: string }).source_key}`;
        },
      });
      return { recorded, id: photo.id };
    });
    expect(got.recorded).toBe(`${got.id}/${key}`);
  });
});

describe("the photos of a source erased for good (E8)", () => {
  /** The five photos of the plan: Private in use, Public in use, removed, uploaded by hand, the same key elsewhere. */
  async function five(suffix: string) {
    const { w, listing } = await photoWorld(suffix);
    const [k1, k2, k3] = [newKey(), newKey(), newKey()];
    const secret = (await add(w, "LA", listing, k1)).id;
    const shared = (await add(w, "LA", listing, k2, "Public")).id;
    const removed = (await add(w, "LA", listing, k3, "Public")).id;
    await change.remove(w, removed);
    const byHand = (await add(w, "LA", listing)).id;
    const elsewhere = (await photoInB(w, "Y", k1)).id;
    return { w, listing, keys: [k1, k2, k3], secret, shared, removed, byHand, elsewhere };
  }

  it("by hand, five photos: the Private one and the removed one are erased, the rest stay as they were", async () => {
    const f = await five("nam_anh");
    const before = await rows(f.w);
    await erase(f.w, f.keys, f.w.id.TL);
    const after = await rows(f.w);
    expect(after.get(f.secret)).toMatchObject({
      removed_at: expect.any(Date),
      removed_by: f.w.id.TL,
      erased_at: expect.any(Date),
      source_key: null,
    });
    // Removed before: who removed it and when stay.
    expect(after.get(f.removed)).toEqual({
      ...before.get(f.removed)!,
      erased_at: expect.any(Date),
      source_key: null,
    });
    expect(after.get(f.shared)).toEqual({ ...before.get(f.shared)!, source_key: null });
    expect(after.get(f.byHand)).toEqual(before.get(f.byHand));
    expect(after.get(f.elsewhere), "a photo of another company is erased").toEqual(
      before.get(f.elsewhere),
    );
  });

  it("while it erases in one company, the photo of the same key in another is not even held", async () => {
    const f = await five("san_khac");
    await joinB(f.w, "LA");
    await f.w.db.owner.query("begin");
    await erase(f.w, f.keys);
    // A team lead there may change every photo of theirs, so the row is found, and free.
    const found = await as(
      f.w,
      "LA",
      async (c) => {
        const sql = "select id from listing_photos where source_key = any($1) for update nowait";
        return (await c.query(sql, [f.keys])).rows;
      },
      f.w.B,
    ).catch((err: { code?: string }) => (err.code === "55P03" ? "held" : err.code));
    await f.w.db.owner.query("commit");
    expect(found, "a photo of another company is held").toEqual([{ id: f.elsewhere }]);
  });

  it("without a person who asks, the photo is removed in the name of the one who added it", async () => {
    const f = await five("khong_ten");
    await erase(f.w, f.keys);
    expect((await rows(f.w)).get(f.secret)!.removed_by).toBe(f.w.id.LA);
  });

  it("erased: its bytes, its undo, its cover and its move are «photo-not-found», for the team lead too", async () => {
    const f = await five("khong_con");
    await erase(f.w, f.keys);
    for (const id of [f.secret, f.removed]) {
      const calls: Call<unknown>[] = [
        (c, s, a) => readPhotoBytes(c, s, a, id, "full"),
        (c, s, a) => restorePhoto(c, s, a, id),
        (c, s, a) => movePhoto(c, s, a, id, "Public"),
        (c, s, a) => setCover(c, s, a, id),
        (c, s, a) => removePhoto(c, s, a, id),
      ];
      for (const call of calls) expect(await said(server(f.w, "TL", call))).toBe("photo-not-found");
    }
    const seen = await server(f.w, "TL", (c, s, a) => listPhotos(c, s, a, f.listing));
    expect(seen.map((p) => p.id).sort()).toEqual([f.shared, f.byHand].sort());
  });

  it.each<[string, (id: string) => Call<unknown>, boolean]>([
    ["a move to the other tab", (id) => (c, s, a) => movePhoto(c, s, a, id, "Public"), false],
    ["a removal", (id) => (c, s, a) => removePhoto(c, s, a, id), false],
    ["an undo", (id) => (c, s, a) => restorePhoto(c, s, a, id), true],
  ])(
    "%s that waits while the erase commits: «photo-not-found», and the photo stays erased",
    async (_what, call, gone) => {
      const { w, listing } = await photoWorld("cho_nhau");
      const key = newKey();
      const { id } = await add(w, "LA", listing, key);
      if (gone) await change.remove(w, id);
      await w.db.owner.query("begin");
      await erase(w, [key]);
      const waiting = said(server(w, "LA", call(id)));
      await someoneWaits(w);
      await w.db.owner.query("commit");
      expect(await waiting).toBe("photo-not-found");
      expect((await rows(w)).get(id)).toMatchObject({
        permission: "Private",
        removed_at: expect.any(Date),
        erased_at: expect.any(Date),
      });
    },
  );

  it.each<[string, (cover: string, other: string) => Call<unknown>]>([
    [
      "moving the cover to the other tab",
      (cover) => (c, s, a) => movePhoto(c, s, a, cover, "Private"),
    ],
    ["removing the cover", (cover) => (c, s, a) => removePhoto(c, s, a, cover)],
    ["another cover", (_cover, other) => (c, s, a) => setCover(c, s, a, other)],
  ])(
    "%s takes the photos in the order the erase does, so the two never lock each other out",
    async (_what, call) => {
      const { w, listing } = await photoWorld("thu_tu_khoa");
      const ids = [
        (await add(w, "LA", listing, newKey(), "Public")).id,
        (await add(w, "LA", listing, newKey(), "Public")).id,
      ].sort();
      const [low, high] = [ids[0]!, ids[1]!];
      await server(w, "LA", (c, s, a) => setCover(c, s, a, high));
      // Someone holds the first photo in order. The write waits for it, and must hold nothing after it meanwhile.
      await w.db.owner.query("begin");
      await w.db.owner.query("select 1 from listing_photos where id = $1 for update", [low]);
      const waiting = said(server(w, "LA", call(high, low)));
      await someoneWaits(w);
      const held = await sqlState(
        as(w, "TL", (c) =>
          c.query("select 1 from listing_photos where id = $1 for update nowait", [high]),
        ),
      );
      await w.db.owner.query("commit");
      expect(await waiting).toBe("ok");
      expect(held, "the later photo is held while the write waits for the earlier one").toBeNull();
    },
  );

  it("the erase takes them in that order too", async () => {
    const { w, listing } = await photoWorld("thu_tu_xoa");
    const keys = [newKey(), newKey(), newKey()];
    const ids: string[] = [];
    for (const key of keys) ids.push((await add(w, "LA", listing, key)).id);
    ids.sort();
    let erasing: Promise<unknown> | undefined;
    const held = await as(w, "LA", async (c) => {
      await c.query("select 1 from listing_photos where id = $1 for update", [ids[0]]);
      erasing = erase(w, keys);
      // The owner's one connection is busy erasing, so nobody can be asked whether it waits yet; a slow start could
      // only hide a wrong order, never report one.
      await new Promise((done) => setTimeout(done, 500));
      return sqlState(
        as(w, "TL", (other) =>
          other.query("select 1 from listing_photos where id = any($1) for update nowait", [
            ids.slice(1),
          ]),
        ),
      );
    });
    await erasing;
    expect(held).toBeNull();
  });

  it("in a unit that was removed nobody uses the photo any more: the Public one is erased too", async () => {
    const { w, listing } = await photoWorld("can_da_xoa");
    const [k1, k2] = [newKey(), newKey()];
    const secret = (await add(w, "LA", listing, k1)).id;
    const shared = (await add(w, "LA", listing, k2, "Public")).id;
    const other = await listingOf(w, w.A, "LA");
    const kept = (await add(w, "LA", other, k2, "Public")).id;
    const gone = await as(
      w,
      "TL",
      async (c) =>
        (
          await c.query(
            "select r.code from listings l, app.remove_listing(l.id, l.version) r where l.id = $1",
            [listing],
          )
        ).rows,
    );
    expect(gone).toEqual([{ code: "ok" }]);
    const asked = await as(
      w,
      "LA",
      async (c) => (await c.query("select * from app.photos_by_source($1)", [[k1, k2]])).rows,
    );
    expect(asked).toEqual([{ source_key: k2, listing_id: other }]);
    const read = await as(w, "TL", (c) => readPhotosOfSource(c, [k1, k2]));
    expect(read.map((p) => p.photoId)).toEqual([kept]);
    await erase(w, [k1, k2]);
    const after = await rows(w);
    for (const id of [secret, shared])
      expect(after.get(id), "photo of a removed unit survived").toMatchObject({
        erased_at: expect.any(Date),
        source_key: null,
      });
    expect(after.get(kept)).toMatchObject({ erased_at: null, removed_at: null, source_key: null });
  });

  it("a photo sent to the customer's tab while the erase waits stays: the erase reads what it is now", async () => {
    const { w, listing } = await photoWorld("chuyen_truoc");
    const key = newKey();
    const { id } = await add(w, "LA", listing, key);
    let erasing: Promise<unknown> | undefined;
    await server(w, "LA", async (c, s, a) => {
      await movePhoto(c, s, a, id, "Public");
      erasing = erase(w, [key]);
      await new Promise((done) => setTimeout(done, 200));
    });
    await erasing;
    expect((await rows(w)).get(id)).toMatchObject({
      permission: "Public",
      removed_at: null,
      erased_at: null,
      source_key: null,
    });
  });
});

describe("a photo kept after its sender was erased goes with its unit (E8)", () => {
  /** app.remove_listing as this person, with the version they saw (`stale` off by one); its code. */
  const removeUnit = (w: World, listing: string, who: Person = "LA", stale = 0) =>
    as(w, who, async (c) => {
      const { rows: r } = await c.query(
        "select r.code from listings l, app.remove_listing(l.id, l.version + $2) r where l.id = $1",
        [listing, stale],
      );
      return (r[0] as { code: string } | undefined)?.code;
    });
  const marked = async (w: World) => {
    const sql = "select id from listing_photos where sender_erased";
    return (await w.db.owner.query<{ id: string }>(sql)).rows.map((r) => r.id);
  };
  const purge = (w: World) => server(w, "TL", (c, s, a) => purgeRemovedPhotos(c, s, a, new Date()));
  const GONE = { removed_at: expect.any(Date), erased_at: expect.any(Date), source_key: null };

  /** One unit with three photos for the customer: of the person erased, of another owner, and uploaded by hand. */
  async function three(suffix: string) {
    const { w, listing } = await photoWorld(suffix);
    const [key, otherKey] = [newKey(), newKey()];
    const kept = (await add(w, "LA", listing, key, "Public")).id;
    const another = (await add(w, "LA", listing, otherKey, "Public")).id;
    const byHand = (await add(w, "LA", listing, undefined, "Public")).id;
    return { w, listing, key, kept, another, byHand };
  }

  it("the person first, then the unit: that photo and its bytes go, the others stay as they were", async () => {
    const f = await three("nguoi_roi_can");
    await erase(f.w, [f.key], f.w.id.TL);
    const had = await marked(f.w);
    const read: Call<unknown> = (c, s, a) => readPhotoBytes(c, s, a, f.kept, "full");
    expect(await said(server(f.w, "LA", read))).toBe("ok");
    const before = await rows(f.w);
    expect(await removeUnit(f.w, f.listing)).toBe("ok");
    const after = await rows(f.w);
    expect(after.get(f.kept), "photo of a removed unit survived").toMatchObject({
      ...GONE,
      removed_by: f.w.id.LA,
    });
    expect(had, "another photo has the mark").toEqual([f.kept]);
    for (const id of [f.another, f.byHand])
      expect(after.get(id), "a photo of somebody else goes with the unit").toEqual(before.get(id));
    expect(await purge(f.w)).toBe(1);
    const left = await rows(f.w);
    expect([f.kept, f.another, f.byHand].map((id) => left.get(id)!.bytes)).toEqual([0, 2, 2]);
  });

  it("a store that fails then: nobody reads it, and the next purge finishes", async () => {
    const f = await three("kho_hong_khi_xoa_can");
    await erase(f.w, [f.key]);
    expect(await removeUnit(f.w, f.listing)).toBe("ok");
    await expect(
      as(f.w, "TL", (c) => {
        const broken = { ...postgresPhotoStore(c), remove: () => Promise.reject(new Error("no")) };
        return purgeRemovedPhotos(c, broken, actorOf(f.w, "TL"), new Date());
      }),
    ).rejects.toThrow("no");
    const read: Call<unknown> = (c, s, a) => readPhotoBytes(c, s, a, f.kept, "full");
    expect(await said(server(f.w, "TL", read))).toBe("photo-not-found");
    expect((await rows(f.w)).get(f.kept)).toMatchObject({ purged_at: null, bytes: 2 });
    expect(await purge(f.w)).toBe(1);
    expect((await rows(f.w)).get(f.kept)!.bytes).toBe(0);
  });

  it("taken down in between: erased with the unit, not 30 days later; who took it down stays", async () => {
    const f = await three("go_giua_chung");
    await erase(f.w, [f.key]);
    await change.remove(f.w, f.kept, "TL");
    const down = (await rows(f.w)).get(f.kept)!;
    expect(await removeUnit(f.w, f.listing)).toBe("ok");
    expect((await rows(f.w)).get(f.kept)).toEqual({ ...down, erased_at: expect.any(Date) });
  });

  it("a removal of the unit that is refused changes no photo", async () => {
    const f = await three("xoa_can_bi_tu_choi");
    await erase(f.w, [f.key]);
    const before = await rows(f.w);
    expect(await removeUnit(f.w, f.listing, "LA", 1)).toBe("conflict");
    expect(await rows(f.w)).toEqual(before);
  });

  it("another company's unit, with a photo of the same source kept there, is left alone", async () => {
    const f = await three("xoa_can_san_khac");
    await joinB(f.w, "LA");
    const there = (await photoInB(f.w, "LA", f.key)).id;
    const share = "update listing_photos set permission = 'Public' where id = $1";
    await f.w.db.owner.query(share, [there]);
    await erase(f.w, [f.key]);
    await erase(f.w, [f.key], null, f.w.B);
    expect((await marked(f.w)).sort()).toEqual([f.kept, there].sort());
    const before = (await rows(f.w)).get(there);
    expect(await removeUnit(f.w, f.listing)).toBe("ok");
    expect((await rows(f.w)).get(there)).toEqual(before);
  });

  it("the unit is being removed while the person is erased: the erase waits, and the photo goes", async () => {
    const f = await three("can_truoc_nguoi_cho");
    let erasing: Promise<unknown> | undefined;
    await as(f.w, "LA", async (c) => {
      await c.query(
        "select r.code from listings l, app.remove_listing(l.id, l.version) r where l.id = $1",
        [f.listing],
      );
      erasing = erase(f.w, [f.key]);
      await new Promise((done) => setTimeout(done, 200));
    });
    await erasing;
    expect((await rows(f.w)).get(f.kept), "photo of a removed unit survived").toMatchObject(GONE);
  });

  it("the person is being erased while the unit is removed: the removal waits, and the photo goes", async () => {
    const f = await three("nguoi_truoc_can_cho");
    await f.w.db.owner.query("begin");
    await erase(f.w, [f.key]);
    const removing = removeUnit(f.w, f.listing);
    // Over before the person is: it held no photo. One that fell over is said by its code, and is no answer either.
    const first = await Promise.race([
      someoneWaits(f.w).then(() => "waits"),
      removing.catch((err: { code?: string }) => `fell over: ${err.code}`),
    ]);
    expect(first, "the removal of the unit does not wait").toBe("waits");
    await f.w.db.owner.query("commit");
    expect(await removing).toBe("ok");
    expect((await rows(f.w)).get(f.kept), "photo of a removed unit survived").toMatchObject(GONE);
  });

  it("both at once, over and over: no deadlock, and never a photo left behind", async () => {
    const { w } = await photoWorld("nguoi_va_can_cung_luc");
    for (let i = 0; i < ROUNDS; i++) {
      const listing = await listingOf(w, w.A, "LA");
      const key = newKey();
      const { id } = await add(w, "LA", listing, key, "Public");
      const got = await Promise.all([erase(w, [key]).then(() => "ok"), removeUnit(w, listing)]);
      expect(got, `round ${i}`).toEqual(["ok", "ok"]);
      expect((await rows(w)).get(id), `round ${i}`).toMatchObject(GONE);
    }
  }, 60_000);

  it("the mark never stands beside a source, and no list of photos shows it", async () => {
    const f = await three("dau_khong_noi_ai");
    const write = "update listing_photos set sender_erased = true where id = $1";
    expect(await sqlState(f.w.db.owner.query(write, [f.kept]))).toBe("23514");
    await erase(f.w, [f.key]);
    const seen = await server(f.w, "TL", (c, s, a) => listPhotos(c, s, a, f.listing));
    expect(seen.map((p) => p.id)).toContain(f.kept);
    expect(JSON.stringify(seen)).not.toMatch(/erased/i);
  });
});

describe("the bytes of an erased photo (E8)", () => {
  it("go at the first purge, one removed yesterday stays; a store that fails leaves them for the next", async () => {
    const { w, listing } = await photoWorld("don_ngay");
    const key = newKey();
    const erased = (await add(w, "LA", listing, key)).id;
    const yesterday = (await add(w, "LA", listing)).id;
    await change.remove(w, yesterday);
    await w.db.owner.query(
      "update listing_photos set removed_at = now() - interval '1 day' where id = $1",
      [yesterday],
    );
    await erase(w, [key]);
    await expect(
      as(w, "LA", (c) => {
        const broken = { ...postgresPhotoStore(c), remove: () => Promise.reject(new Error("no")) };
        return purgeRemovedPhotos(c, broken, actorOf(w, "LA"), new Date());
      }),
    ).rejects.toThrow("no");
    const read: Call<unknown> = (c, s, a) => readPhotoBytes(c, s, a, erased, "full");
    expect(await said(server(w, "LA", read))).toBe("photo-not-found");
    expect((await rows(w)).get(erased)).toMatchObject({ purged_at: null, bytes: 2 });

    expect(await server(w, "LA", (c, s, a) => purgeRemovedPhotos(c, s, a, new Date()))).toBe(1);
    const after = await rows(w);
    expect(after.get(erased)).toMatchObject({ purged_at: expect.any(Date), bytes: 0 });
    expect(after.get(yesterday)).toMatchObject({ purged_at: null, bytes: 2 });
  });

  it("the purge of every company takes them too", async () => {
    const { w, listing } = await photoWorld("don_moi_san");
    const key = newKey();
    const { id } = await add(w, "LA", listing, key);
    await erase(w, [key]);
    const done = await purgeAllDue(
      w.db.owner,
      (companyId, userId, fn) => withCompany(w.pool, { companyId, userId }, fn),
      postgresPhotoStore,
      new Date(),
    );
    expect(done).toEqual({ purged: 1, companies: 1, skipped: [] });
    expect((await rows(w)).get(id)!.bytes).toBe(0);
  });

  it("51 erased behind 60 older ones that are due: one ask, and no byte of the 51 is left", async () => {
    const { w, listing } = await photoWorld("don_het");
    await w.db.owner.query(
      `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, thumb_height,
                                   full_bytes, thumb_bytes, added_by, removed_by, removed_at, erased_at)
       select $1, $2, 'Private', 'image/jpeg', 1, 1, 1, 1, 1, 1, $3, $3,
              case when i <= 60 then now() - interval '90 days' else now() end, case when i > 60 then now() end
         from generate_series(1, 111) i`,
      [w.A, listing, w.id.LA],
    );
    await w.db.owner.query(
      "insert into photo_bytes (company_id, photo_id, variant, bytes) select company_id, id, 'full', '\\x01' from listing_photos",
    );
    // The first page of a purge is erased photos only.
    await server(w, "LA", (c, s, a) => purgeRemovedPhotos(c, s, a, new Date()));
    const page = [...(await rows(w)).values()].filter((r) => r.purged_at);
    expect(page).toHaveLength(50);
    expect(page.every((r) => r.erased_at)).toBe(true);
    const handlers = createPhotoHandlers({
      door: async () => ({
        pool: w.pool,
        ctx: { userId: w.id.LA, companyId: w.A },
        scope: "own",
      }),
      withCompany,
      store: postgresPhotoStore,
    });
    await handlers.purgeDue(new Request("http://127.0.0.1/x", { method: "DELETE" }));
    expect([...(await rows(w)).values()].filter((r) => r.erased_at && r.bytes > 0)).toEqual([]);
  });

  it("adding and erasing at once, with an old removed photo due: no deadlock", async () => {
    const { w, listing } = await photoWorld("khong_khoa_cheo");
    for (let i = 0; i < ROUNDS; i++) {
      const [old, live] = [newKey(), newKey()];
      const due = (await add(w, "LA", listing, old)).id;
      await add(w, "LA", listing, live);
      await change.remove(w, due);
      await w.db.owner.query(
        "update listing_photos set removed_at = now() - interval '40 days' where id = $1",
        [due],
      );
      const got = await Promise.allSettled([
        add(w, "TL", listing, newKey()),
        erase(w, [old, live]),
      ]);
      expect(got.map((r) => (r.status === "rejected" ? String(r.reason) : "ok"))).toEqual([
        "ok",
        "ok",
      ]);
      await w.db.owner.query("delete from listing_photos");
    }
  }, 60_000);
});

describe("who learns where a source's photos are (E7)", () => {
  const where = (w: World, who: Person, key: string, company = w.A) =>
    as(
      w,
      who,
      async (c) => (await c.query("select * from app.photos_by_source($1)", [[key]])).rows,
      company,
    );

  it("the keeper reads the listing, a colleague only that there is one, another company nothing", async () => {
    const { w, listing } = await photoWorld("o_dau");
    const key = newKey();
    const { id } = await add(w, "LA", listing, key);
    const mine = [{ source_key: key, listing_id: listing }];
    expect(await where(w, "LA", key)).toEqual(mine);
    const hidden = [{ source_key: key, listing_id: null }];
    expect(await where(w, "BA", key)).toEqual(hidden);
    expect(await where(w, "TL", key)).toEqual(hidden);
    expect(await where(w, "X", key, w.B), "a photo of another company is found").toEqual([]);
    expect(await where(w, "Y", key, w.B), "a photo of another company is found").toEqual([]);
    // The keeper themself, in another company where they are list agent and team lead: only the company says no.
    await joinB(w, "LA");
    expect(await where(w, "LA", key, w.B), "a photo of another company is found").toEqual([]);
    const there = await photoInB(w, "LA", key);
    expect(await where(w, "LA", key, w.B)).toEqual([
      { source_key: key, listing_id: there.listing },
    ]);
    expect(await where(w, "LA", key)).toEqual(mine);
    await change.remove(w, id);
    expect(await where(w, "LA", key)).toEqual([]);
  });

  it("who keeps the unit and is no list agent any more learns only that there is one, like everybody else", async () => {
    const { w, listing } = await photoWorld("thoi_vai");
    const key = newKey();
    await add(w, "LA", listing, key);
    const now = async (roles: string) => {
      await w.db.owner.query(
        "update company_members set roles = $3::text[] where company_id = $1 and user_id = $2",
        [w.A, w.id.LA, roles],
      );
      return where(w, "LA", key);
    };
    const mine = [{ source_key: key, listing_id: listing }];
    const hidden = [{ source_key: key, listing_id: null }];
    expect(await now("{ListAgent}")).toEqual(mine);
    // These two still read every conversation of the brokerage.
    expect(await now("{TeamLead}"), "no list agent, and learns which unit").toEqual(hidden);
    expect(await now("{CompanyAdmin}"), "no list agent, and learns which unit").toEqual(hidden);
    expect(await now("{BuyerAgent}"), "no list agent, and learns which unit").toEqual(hidden);
    // With a second role beside it they are a list agent as before.
    expect(await now("{ListAgent,TeamLead}")).toEqual(mine);
    expect(await now("{ListAgent,CompanyAdmin}")).toEqual(mine);
  });

  it("neither the app nor the messaging service may call the erase; the service may not ask where either", async () => {
    const { w } = await photoWorld("ai_goi");
    const ask = "select app.erase_photos_by_source($1, $2, null)";
    expect(await sqlState(as(w, "TL", (c) => c.query(ask, [w.A, [newKey()]])))).toBe("42501");
    for (const call of [
      `app.erase_photos_by_source('${w.A}', '{}', null)`,
      "app.photos_by_source('{}')",
    ]) {
      await w.db.owner.query("begin");
      await w.db.owner.query("set local role quy_hang_messaging");
      expect(await sqlState(w.db.owner.query(`select ${call}`)), call).toBe("42501");
      await w.db.owner.query("rollback");
    }
  });

  it("the photos a person may read of a source: by the ordinary rules, with the unit's code as the grid shows it", async () => {
    const { w, listing } = await photoWorld("anh_cua_nguon");
    const [secret, shared] = [newKey(), newKey()];
    const p1 = (await add(w, "LA", listing, secret)).id;
    const p2 = (await add(w, "LA", listing, shared, "Public")).id;
    const { rows: unit } = await w.db.owner.query<{ id: string }>(
      "insert into company_pending_units (company_id, raw_code) values ($1, 'ZZ-12.03') returning id",
      [w.A],
    );
    await w.db.owner.query(
      "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
      [listing, w.A, unit[0]!.id],
    );
    const read = (who: Person, company = w.A) =>
      as(w, who, (c) => readPhotosOfSource(c, [secret, shared, newKey()]), company);
    const line = (photoId: string, key: string, tab: PhotoTab) => ({
      photoId,
      key,
      listingId: listing,
      unitCode: "ZZ-12.03",
      tab,
    });
    expect(await read("LA")).toEqual([line(p1, secret, "Private"), line(p2, shared, "Public")]);
    expect(await read("TL")).toEqual([line(p1, secret, "Private"), line(p2, shared, "Public")]);
    expect(await read("BA")).toEqual([line(p2, shared, "Public")]);
    expect(await read("Y", w.B)).toEqual([]);
    await joinB(w, "LA");
    expect(await read("LA", w.B)).toEqual([]);
    expect(await as(w, "LA", (c) => readPhotosOfSource(c, []))).toEqual([]);
  });
});

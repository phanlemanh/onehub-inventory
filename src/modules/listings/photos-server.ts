// The photo server of a listing (row 15, _acceptance/anh-va-san-sang-ban AC-1, AC-2, AC-3, AC-5, AC-6): add, list,
// set the cover, move between tabs, remove, undo, read bytes and purge, on a client already inside withCompany. Row
// level security (migration 026) decides company, tab and keeper; these functions hold the rules a row cannot: the
// byte checks, the counts per tab and which photo is the cover.
//
// Every write first locks the listing row, so two writes on one listing run one after the other: the count and the
// cover choice of the second see what the first wrote (plan Review Focus 1 and 3). Bytes are written before the row;
// when the row fails, the bytes just written are removed again. Every write also purges bytes removed over 30 days ago.
//
// Row ZL-7 (_acceptance/the-can-va-anh-chu-gui AC-6, AC-8; migration 080): a photo may know its source, and a source has
// one photo in use per listing. An erase of a source (app.erase_photos_by_source) does not take the listing's lock: it
// may land while a write here waits. So a change of a photo in use locks the listing's photos first and reads again
// (lockedActivePhoto), and every update says the photo is not erased and counts the row it changed.
import type { DbClient } from "@/modules/identity/server";

import { stripMetadata } from "./photo-metadata";
import type { PhotoKey, PhotoStore } from "./photo-store";
import { PHOTO_LIMITS, sniffImage } from "./photos";

export type PhotoTab = "Public" | "Private";
export type PhotoVariant = PhotoKey["variant"];

export type ListingPhotoView = {
  id: string;
  permission: PhotoTab;
  isCover: boolean;
  width: number;
  height: number;
  thumbWidth: number;
  thumbHeight: number;
  addedAt: string;
};

export type PhotoErrorCode =
  | "photo-type"
  | "photo-too-large"
  | "photo-too-many"
  | "photo-not-found"
  | "photo-private-cover"
  | "photo-again";

/** A refusal of the photo server, by code; the HTTP door maps it to a status and the screen to its words. */
export class PhotoError extends Error {
  override readonly name = "PhotoError";
  constructor(readonly code: PhotoErrorCode) {
    super(code);
  }
}

/** The person acting, with the scope their photo door (add, update, remove or view) gave them. */
export type PhotoActor = { userId: string; scope: "own" | "company" };

/**
 * Where a new photo comes from (row ZL-7). `record` writes the caller's own line about it, right after the photo's row
 * and before the purge of that write: when it fails, the photo and its bytes go with it.
 */
export type PhotoOrigin = { key: string; record(photoId: string): Promise<void> };

/** Bytes of a removed photo are kept this long for undo, then erased. */
export const PHOTO_KEEP_REMOVED_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const TAB_MAX: Record<PhotoTab, number> = {
  Public: PHOTO_LIMITS.maxPublic,
  Private: PHOTO_LIMITS.maxPrivate,
};

type PhotoRow = {
  id: string;
  company_id: string;
  listing_id: string;
  permission: PhotoTab;
  is_cover: boolean;
  mime_type: string;
  width: number;
  height: number;
  thumb_width: number;
  thumb_height: number;
  added_at: Date;
  removed_at: Date | null;
  purged_at: Date | null;
  source_key: string | null;
  erased_at: Date | null;
};

const PHOTO_COLUMNS = `id, company_id, listing_id, permission, is_cover, mime_type, width, height, thumb_width,
  thumb_height, added_at, removed_at, purged_at, source_key, erased_at`;

const view = (r: PhotoRow): ListingPhotoView => ({
  id: r.id,
  permission: r.permission,
  isCover: r.is_cover,
  width: r.width,
  height: r.height,
  thumbWidth: r.thumb_width,
  thumbHeight: r.thumb_height,
  addedAt: new Date(r.added_at).toISOString(),
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const notFound = () => new PhotoError("photo-not-found");

/**
 * Locks the listing row for the rest of the transaction. A listing the actor cannot see or change, or with "own" scope
 * one they do not keep, is not found.
 */
async function lockListing(
  client: DbClient,
  actor: PhotoActor,
  listingId: string,
): Promise<string> {
  if (!UUID.test(listingId)) throw notFound();
  const own = actor.scope === "own";
  const { rows } = await client.query(
    `select company_id from listings where id = $1 ${own ? "and list_agent_user_id = $2" : ""} for update`,
    own ? [listingId, actor.userId] : [listingId],
  );
  const row = rows[0] as { company_id: string } | undefined;
  if (!row) throw notFound();
  return row.company_id;
}

async function readPhoto(client: DbClient, photoId: string): Promise<PhotoRow | null> {
  if (!UUID.test(photoId)) return null;
  const { rows } = await client.query(`select ${PHOTO_COLUMNS} from listing_photos where id = $1`, [
    photoId,
  ]);
  return (rows[0] as PhotoRow | undefined) ?? null;
}

/**
 * The photo in use (not removed), with its listing locked and the row read again after the lock. The listing's photos in
 * use are locked too, by id: a change here may touch two of them (the old cover and the next), and an erase of a source
 * (migration 080), which does not take the listing's lock, takes its photos in that same order.
 */
async function lockedActivePhoto(
  client: DbClient,
  actor: PhotoActor,
  photoId: string,
): Promise<PhotoRow> {
  const first = await readPhoto(client, photoId);
  if (!first) throw notFound();
  await lockListing(client, actor, first.listing_id);
  await client.query(
    "select id from listing_photos where listing_id = $1 and removed_at is null order by id for update",
    [first.listing_id],
  );
  const photo = await readPhoto(client, photoId);
  if (!photo || photo.removed_at) throw notFound();
  return photo;
}

async function countInTab(client: DbClient, listingId: string, tab: PhotoTab): Promise<number> {
  const { rows } = await client.query(
    `select count(*)::int as n from listing_photos
      where listing_id = $1 and permission = $2 and removed_at is null`,
    [listingId, tab],
  );
  return (rows[0] as { n: number }).n;
}

/** Refuses when this source already has a photo in use in the listing; asked under the listing's lock. */
async function refuseAgain(client: DbClient, listingId: string, key: string): Promise<void> {
  const { rows } = await client.query(
    "select id from listing_photos where listing_id = $1 and source_key = $2 and removed_at is null",
    [listingId, key],
  );
  if (rows.length > 0) throw new PhotoError("photo-again");
}

/** An update of one photo the caller has read: it changed the row, or the photo was erased meanwhile. */
async function changeOne(client: DbClient, sql: string, params: unknown[]): Promise<void> {
  const { rowCount } = await client.query(sql, params);
  if (!rowCount) throw notFound();
}

async function hasActiveCover(client: DbClient, listingId: string): Promise<boolean> {
  const { rows } = await client.query(
    "select 1 from listing_photos where listing_id = $1 and is_cover and removed_at is null",
    [listingId],
  );
  return rows.length > 0;
}

/** Makes the first Public photo in use (by its place in the tab) the cover, when the listing has none. */
async function promoteOldestPublic(client: DbClient, listingId: string): Promise<void> {
  if (await hasActiveCover(client, listingId)) return;
  await client.query(
    `update listing_photos set is_cover = true
      where id = (select id from listing_photos
                   where listing_id = $1 and permission = 'Public' and removed_at is null
                   order by placed_at, id limit 1)
        and removed_at is null and erased_at is null`,
    [listingId],
  );
}

const keysOf = (companyId: string, photoId: string): PhotoKey[] => [
  { companyId, photoId, variant: "full" },
  { companyId, photoId, variant: "thumb" },
];

/** The photos in use of a listing the actor may see, the cover first, then by their place in the tab. */
export async function listPhotos(
  client: DbClient,
  _store: PhotoStore,
  _actor: PhotoActor,
  listingId: string,
): Promise<ListingPhotoView[]> {
  if (!UUID.test(listingId)) return [];
  const { rows } = await client.query(
    `select ${PHOTO_COLUMNS} from listing_photos
      where listing_id = $1 and removed_at is null
      order by (is_cover and permission = 'Public') desc, placed_at, id`,
    [listingId],
  );
  return (rows as PhotoRow[]).map(view);
}

type CheckedImage = { mime: string; width: number; height: number; bytes: Uint8Array };

/** One rendition as the server keeps it: an image by its first bytes, within the limits, without hidden blocks. */
function checkRendition(bytes: Uint8Array, maxEdge: number): CheckedImage {
  const image = sniffImage(bytes);
  if (!image) throw new PhotoError("photo-type");
  if (bytes.length > PHOTO_LIMITS.maxStoredBytes || Math.max(image.width, image.height) > maxEdge)
    throw new PhotoError("photo-too-large");
  let clean: Uint8Array;
  try {
    clean = stripMetadata(bytes, image.mime);
  } catch {
    throw new PhotoError("photo-type");
  }
  return { mime: image.mime, width: image.width, height: image.height, bytes: clean };
}

/**
 * Adds one photo to `tab` of a listing: both renditions are sniffed, size-checked and stripped of hidden blocks here,
 * whatever the browser did. The first Public photo of a listing without a cover becomes the cover. With an `origin`, a
 * source that already has a photo in use here is refused. Refusals write neither a row nor a byte.
 */
export async function addPhoto(
  client: DbClient,
  store: PhotoStore,
  actor: PhotoActor,
  listingId: string,
  tab: PhotoTab,
  full: Uint8Array,
  thumb: Uint8Array,
  origin?: PhotoOrigin,
): Promise<ListingPhotoView> {
  const big = checkRendition(full, PHOTO_LIMITS.fullEdge);
  const small = checkRendition(thumb, PHOTO_LIMITS.thumbEdge);
  if (big.mime !== small.mime) throw new PhotoError("photo-type");

  const companyId = await lockListing(client, actor, listingId);
  if (origin) await refuseAgain(client, listingId, origin.key);
  if ((await countInTab(client, listingId, tab)) >= TAB_MAX[tab])
    throw new PhotoError("photo-too-many");
  const cover = tab === "Public" && !(await hasActiveCover(client, listingId));
  const photoId = crypto.randomUUID();
  const [fullKey, thumbKey] = keysOf(companyId, photoId) as [PhotoKey, PhotoKey];

  await store.put(fullKey, big.bytes, big.mime);
  try {
    await store.put(thumbKey, small.bytes, small.mime);
    // clock_timestamp, not now(): photos added in one transaction keep the order they were added in.
    const { rows } = await client.query(
      `insert into listing_photos (id, company_id, listing_id, permission, is_cover, mime_type, width, height,
                                   thumb_width, thumb_height, full_bytes, thumb_bytes, added_by, source_key,
                                   added_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, clock_timestamp())
       returning ${PHOTO_COLUMNS}`,
      [
        photoId,
        companyId,
        listingId,
        tab,
        cover,
        big.mime,
        big.width,
        big.height,
        small.width,
        small.height,
        big.bytes.length,
        small.bytes.length,
        actor.userId,
        origin?.key ?? null,
      ],
    );
    await origin?.record(photoId);
    await purgeRemovedPhotos(client, store, actor, new Date());
    return view(rows[0] as PhotoRow);
  } catch (err) {
    // The Postgres store's bytes go with the rolled-back transaction, and its remove fails inside the aborted
    // transaction: that failure must not hide the error that caused it. The bucket store removes what it wrote.
    await store.remove([fullKey, thumbKey]).catch(() => {});
    throw err;
  }
}

/** Makes a Public photo in use the cover of its listing; the previous cover gives it up. */
export async function setCover(
  client: DbClient,
  store: PhotoStore,
  actor: PhotoActor,
  photoId: string,
): Promise<void> {
  const photo = await lockedActivePhoto(client, actor, photoId);
  if (photo.permission !== "Public") throw new PhotoError("photo-private-cover");
  if (!photo.is_cover) {
    await client.query(
      `update listing_photos set is_cover = false
        where listing_id = $1 and is_cover and removed_at is null`,
      [photo.listing_id],
    );
    await changeOne(
      client,
      "update listing_photos set is_cover = true where id = $1 and erased_at is null",
      [photo.id],
    );
  }
  await purgeRemovedPhotos(client, store, actor, new Date());
}

/**
 * Moves a photo in use to the other tab. The cover moved to Private gives up the cover and the oldest Public photo left
 * takes it; a photo moved to Public takes the cover only when the listing has none.
 */
export async function movePhoto(
  client: DbClient,
  store: PhotoStore,
  actor: PhotoActor,
  photoId: string,
  tab: PhotoTab,
): Promise<void> {
  const photo = await lockedActivePhoto(client, actor, photoId);
  if (photo.permission !== tab) {
    if ((await countInTab(client, photo.listing_id, tab)) >= TAB_MAX[tab])
      throw new PhotoError("photo-too-many");
    await changeOne(
      client,
      // It takes the last place of its new tab (E5); the day it was added stays.
      `update listing_photos set permission = $2, is_cover = false, placed_at = clock_timestamp()
        where id = $1 and erased_at is null`,
      [photo.id, tab],
    );
    await promoteOldestPublic(client, photo.listing_id);
  }
  await purgeRemovedPhotos(client, store, actor, new Date());
}

/**
 * Removes a photo at once: the row keeps who and when, the bytes stay for undo. A removed cover keeps its cover mark
 * (the one-cover index counts only photos in use) so that undo can give it back; the oldest Public photo left becomes
 * the cover meanwhile.
 */
export async function removePhoto(
  client: DbClient,
  store: PhotoStore,
  actor: PhotoActor,
  photoId: string,
): Promise<void> {
  const photo = await lockedActivePhoto(client, actor, photoId);
  await changeOne(
    client,
    "update listing_photos set removed_at = now(), removed_by = $2 where id = $1 and erased_at is null",
    [photo.id, actor.userId],
  );
  if (photo.is_cover) await promoteOldestPublic(client, photo.listing_id);
  await purgeRemovedPhotos(client, store, actor, new Date());
}

/**
 * Undo of a removal: the photo comes back to its tab. It takes the cover back only when the listing has no cover in
 * use; it never takes the cover from another photo. A photo erased, or whose bytes were purged, cannot come back, nor
 * one whose source has another photo in use by now.
 */
export async function restorePhoto(
  client: DbClient,
  store: PhotoStore,
  actor: PhotoActor,
  photoId: string,
): Promise<void> {
  const first = await readPhoto(client, photoId);
  if (!first) throw notFound();
  await lockListing(client, actor, first.listing_id);
  const photo = await readPhoto(client, photoId);
  if (!photo || photo.purged_at || photo.erased_at) throw notFound();
  if (photo.removed_at) {
    if (photo.source_key) await refuseAgain(client, photo.listing_id, photo.source_key);
    if ((await countInTab(client, photo.listing_id, photo.permission)) >= TAB_MAX[photo.permission])
      throw new PhotoError("photo-too-many");
    const cover =
      photo.permission === "Public" && !(await hasActiveCover(client, photo.listing_id));
    await changeOne(
      client,
      `update listing_photos set removed_at = null, removed_by = null, is_cover = $2
        where id = $1 and erased_at is null`,
      [photo.id, cover],
    );
  }
  await purgeRemovedPhotos(client, store, actor, new Date());
}

/** The bytes of one rendition of a photo in use the caller may see, with its type; otherwise photo-not-found. */
export async function readPhotoBytes(
  client: DbClient,
  store: PhotoStore,
  _actor: PhotoActor,
  photoId: string,
  variant: PhotoVariant,
): Promise<{ bytes: Uint8Array; mime: string }> {
  const photo = await readPhoto(client, photoId);
  if (!photo || photo.removed_at) throw notFound();
  const bytes = await store.get({ companyId: photo.company_id, photoId: photo.id, variant });
  if (!bytes) throw notFound();
  return { bytes, mime: photo.mime_type };
}

/**
 * Erases the bytes of photos removed more than 30 days before `now`, and of erased photos at once, those first, at most `limit` of them, and marks their rows
 * purged. Only rows the caller may change are taken (row level security filters the lock), so an own-scope agent purges
 * the photos of the units they keep and never fails on the rest. Returns how many photos were purged.
 */
export async function purgeRemovedPhotos(
  client: DbClient,
  store: PhotoStore,
  _actor: PhotoActor,
  now: Date,
  limit = 50,
): Promise<number> {
  const before = new Date(now.getTime() - PHOTO_KEEP_REMOVED_DAYS * DAY_MS);
  const { rows } = await client.query(
    `select id, company_id from listing_photos
      where removed_at is not null and purged_at is null and (removed_at <= $1 or erased_at is not null)
      order by (erased_at is null), removed_at limit $2
      for update skip locked`,
    [before, limit],
  );
  const due = rows as { id: string; company_id: string }[];
  if (due.length === 0) return 0;
  await store.remove(due.flatMap((r) => keysOf(r.company_id, r.id)));
  await client.query("update listing_photos set purged_at = $2 where id = any($1::uuid[])", [
    due.map((r) => r.id),
    now,
  ]);
  return due.length;
}

/** Runs `fn` in one transaction through the door, withCompany on the app's login role, as `userId` in `companyId`. */
export type RunInCompany = <T>(
  companyId: string,
  userId: string,
  fn: (client: DbClient) => Promise<T>,
) => Promise<T>;

/** What a purge over every company did. */
export type PurgeAllSummary = {
  /** Photos whose bytes were erased. */
  purged: number;
  /** Companies purged through one of their people. */
  companies: number;
  /** Companies with photos due but nobody whose role manages photos for the whole company: left as they are. */
  skipped: { companyId: string; due: number }[];
};

/** Anything that runs a statement: the database owner's connection, for the listing step only. */
type Lister = { query(text: string, params?: unknown[]): Promise<{ rows: unknown[] }> };

/**
 * Purges, for every company, the bytes of photos erased, or removed more than 30 days before `now` (`make don-anh`, decision
 * 0064). `list` is the database owner's connection and only lists, in a read-only transaction, which companies have
 * photos due and one person of each whose role removes photos for the whole company (removeListingPhoto in the
 * permission table, so it follows ontology/actions.yaml). Every purge then runs through the door as that person, in
 * that company: row level security keeps each run inside its own company (SP-1). A company is purged `limit` photos per
 * transaction until nothing is due; a company with nobody to act for it is skipped and named in the summary.
 */
export async function purgeAllDue(
  list: Lister,
  runAs: RunInCompany,
  storeFor: (client: DbClient) => PhotoStore,
  now: Date,
  limit = 50,
): Promise<PurgeAllSummary> {
  const before = new Date(now.getTime() - PHOTO_KEEP_REMOVED_DAYS * DAY_MS);
  await list.query("begin transaction read only");
  let due: { company_id: string; due: number; person: string | null }[];
  try {
    const { rows } = await list.query(
      `select p.company_id::text, count(*)::int as due,
              (select m.user_id::text from company_members m
                where m.company_id = p.company_id
                  and exists (select from app.permissions a
                               where a.action = 'removeListingPhoto' and a.scope = 'company'
                                 and a.role = any (m.roles))
                order by m.user_id limit 1) as person
         from listing_photos p
        where p.removed_at is not null and p.purged_at is null
          and (p.removed_at <= $1 or p.erased_at is not null)
        group by p.company_id
        order by p.company_id`,
      [before],
    );
    due = rows as typeof due;
    await list.query("commit");
  } catch (err) {
    await list.query("rollback").catch(() => {});
    throw err;
  }
  const out: PurgeAllSummary = { purged: 0, companies: 0, skipped: [] };
  for (const company of due) {
    const person = company.person;
    if (!person) {
      out.skipped.push({ companyId: company.company_id, due: company.due });
      continue;
    }
    const actor: PhotoActor = { userId: person, scope: "company" };
    for (;;) {
      const n = await runAs(company.company_id, person, (c) =>
        purgeRemovedPhotos(c, storeFor(c), actor, now, limit),
      );
      out.purged += n;
      if (n === 0) break;
    }
    out.companies += 1;
  }
  return out;
}

// Listing photos over HTTP (row 15, _acceptance/anh-va-san-sang-ban AC-1…AC-3, AC-5…AC-8), the doors behind
//   GET   /api/v1/listings/[id]/photos                  the photos of a listing
//   POST  /api/v1/listings/[id]/photos                  add one photo: multipart parts `full`, `thumb` and field `tab`
//   PATCH /api/v1/listing-photos/[photoId]              { action: "cover" | "move" | "remove" | "restore", tab? }
//   GET   /api/v1/listing-photos/[photoId]/[variant]    the bytes of one rendition
// Plain Request in, Response out, like listings-http.ts, so the route files stay one call and tests call these directly.
//
// Every write opens the door of its own action: addListingPhoto for a new photo, updateListingPhoto for the cover and
// the tab, removeListingPhoto for remove and undo. A door that refuses answers before a malformed body does. Own scope
// then holds only on the unit one keeps, checked on the listing row (a unit nobody keeps is not one's own). Reads open viewListings; Private photos and
// their bytes are shown only when viewInternalPhotos opens for this person on this listing, and a Private photo one may
// not see answers exactly as a photo that does not exist. Row level security (migration 026) checks all of it again.
// Bytes of both tabs are never cached outside the page (AC-8).
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import type { PhotoStore } from "./photo-store";
import { PHOTO_LIMITS } from "./photos";
import { publicPhotos } from "./public-photos";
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
  type ListingPhotoView,
  type PhotoActor,
  type PhotoErrorCode,
  type PhotoTab,
} from "./photos-server";

/** The largest POST body read: two stored renditions at their limit, and room for the multipart framing. */
export const PHOTO_BODY_LIMIT = 2 * PHOTO_LIMITS.maxStoredBytes + 1024 ** 2;

export type PhotosErrorCode = DoorError | "not-found" | "bad-request" | PhotoErrorCode;

const STATUS: Record<PhotosErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "bad-request": 400,
  "photo-type": 400,
  "photo-too-large": 400,
  "photo-too-many": 400,
  "photo-private-cover": 400,
  "photo-again": 409,
  "photo-not-found": 404,
  "server-error": 500,
};

function error(code: PhotosErrorCode): Response {
  return Response.json({ error: code }, { status: STATUS[code] });
}

/** Photo bytes may be kept by nobody but the page that shows them: no disk cache, no shared cache. */
const BYTES_CACHE = "private, no-store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const Tab = z.enum(["Public", "Private"]);
const NewPhotoFields = z.object({ tab: Tab }).strict();
const Variant = z.enum(["full", "thumb"]);
const Change = z.discriminatedUnion("action", [
  z.object({ action: z.literal("cover") }).strict(),
  z.object({ action: z.literal("move"), tab: Tab }).strict(),
  z.object({ action: z.literal("remove") }).strict(),
  z.object({ action: z.literal("restore") }).strict(),
]);

/** What the handlers need: the identity module's shared door and query door, and where bytes are kept. */
export interface PhotoDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
  /** The byte store for one transaction: the photo_bytes table on its client, or the private bucket (decision 0064). */
  store(client: DbClient): PhotoStore;
}

export interface PhotoHandlers {
  list(req: Request, listingId: string): Promise<Response>;
  add(req: Request, listingId: string): Promise<Response>;
  change(req: Request, photoId: string): Promise<Response>;
  bytes(req: Request, photoId: string, variant: string): Promise<Response>;
  /**
   * The bytes of erased photos, right after an erase that has already gone through (row ZL-7): purges what the caller
   * may, a transaction at a time, until nothing is due. Never throws: what is left goes with a later purge.
   */
  purgeDue(req: Request): Promise<void>;
}

const INSUFFICIENT_PRIVILEGE = "42501";

/**
 * The action a PATCH asks for: remove and undo are removeListingPhoto, the cover and the tab updateListingPhoto. A body
 * that is not a change opens updateListingPhoto, so a person without that door hears 401 or 403 before 400.
 */
export function changeAction(input: { action: string } | null): ActionName {
  return input?.action === "remove" || input?.action === "restore"
    ? "removeListingPhoto"
    : "updateListingPhoto";
}

const actorOf = (door: OpenedDoor): PhotoActor => ({
  userId: door.ctx.userId,
  scope: door.scope,
});

/** The door's scope holds on a listing kept by `keeper`: company scope everywhere, own scope on the unit one keeps. */
const holds = (door: OpenedDoor | DoorError, keeper: string | null): boolean =>
  typeof door !== "string" &&
  (door.scope === "company" || (keeper !== null && keeper === door.ctx.userId));

/** The keeper of a listing the caller can see; null when the listing is not found. */
async function listingKeeper(
  c: DbClient,
  listingId: string,
): Promise<{ keeper: string | null } | null> {
  const { rows } = await c.query("select list_agent_user_id from listings where id = $1", [
    listingId,
  ]);
  const row = rows[0] as { list_agent_user_id: string | null } | undefined;
  return row
    ? { keeper: row.list_agent_user_id === null ? null : String(row.list_agent_user_id) }
    : null;
}

type PhotoOwner = { permission: PhotoTab; listingId: string; keeper: string | null };

/** The tab of a photo the caller can see (removed ones too, for undo) and the keeper of its listing. */
async function photoOwner(c: DbClient, photoId: string): Promise<PhotoOwner | null> {
  const { rows } = await c.query(
    `select p.permission, p.listing_id, l.list_agent_user_id
       from listing_photos p join listings l on l.id = p.listing_id
      where p.id = $1`,
    [photoId],
  );
  const row = rows[0] as
    { permission: PhotoTab; listing_id: string; list_agent_user_id: string | null } | undefined;
  if (!row) return null;
  return {
    permission: row.permission,
    listingId: row.listing_id,
    keeper: row.list_agent_user_id === null ? null : String(row.list_agent_user_id),
  };
}

/** The photos in use of a listing, without the Private ones unless `internal` holds on it. */
async function visiblePhotos(
  c: DbClient,
  store: PhotoStore,
  actor: PhotoActor,
  listingId: string,
  internal: OpenedDoor | DoorError,
  keeper: string | null,
): Promise<ListingPhotoView[]> {
  const photos = await listPhotos(c, store, actor, listingId);
  return holds(internal, keeper) ? photos : photos.filter((p) => p.permission === "Public");
}

/**
 * The body read up to `limit` bytes: a declared length over it is refused before a byte is read, and a body that goes
 * past it is cancelled there. Null when it is too big.
 */
async function readCapped(req: Request, limit: number): Promise<Uint8Array | null> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (!Number.isFinite(declared) || declared > limit) return null;
  if (!req.body) return new Uint8Array(0);
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.byteLength;
  }
  return out;
}

/**
 * The photo form of a POST: the two renditions, and the caller's own fields as text, checked by `fields` (a strict
 * object, so an unknown one is refused). Null when the body is not that form, gives a part twice, or is too big.
 */
export async function readPhotoForm<T>(
  req: Request,
  fields: z.ZodType<T>,
): Promise<(T & { full: Uint8Array; thumb: Uint8Array }) | null> {
  const type = req.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("multipart/form-data")) return null;
  const body = await readCapped(req, PHOTO_BODY_LIMIT);
  if (!body) return null;
  let form: FormData;
  try {
    form = await new Response(body as BodyInit, { headers: { "content-type": type } }).formData();
  } catch {
    return null;
  }
  const parts = new Map<string, FormDataEntryValue>();
  for (const [name, value] of form) {
    if (parts.has(name)) return null;
    parts.set(name, value);
  }
  const [full, thumb] = [parts.get("full"), parts.get("thumb")];
  if (!(full instanceof Blob) || !(thumb instanceof Blob)) return null;
  parts.delete("full");
  parts.delete("thumb");
  const own = fields.safeParse(Object.fromEntries(parts));
  if (!own.success) return null;
  return {
    ...own.data,
    full: new Uint8Array(await full.arrayBuffer()),
    thumb: new Uint8Array(await thumb.arrayBuffer()),
  };
}

/** A refusal the handler knows by name, or a logged 500. */
function failure(err: unknown): Response {
  if (err instanceof PhotoError) return error(err.code);
  if ((err as { code?: string }).code === INSUFFICIENT_PRIVILEGE) return error("forbidden");
  console.error("[anh-can] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
  return error("server-error");
}

export function createPhotoHandlers(deps: PhotoDeps): PhotoHandlers {
  return {
    async list(req, listingId) {
      try {
        if (!UUID.test(listingId)) return error("not-found");
        const door = await deps.door(req, "viewListings");
        if (typeof door === "string") return error(door);
        // Row 16a (_acceptance/chep-cho-khach AC-3, SP-4): photos that go to a customer are chosen here, by the public
        // photo rule, so the browser never receives a Private photo on this path — whoever asks.
        if (new URL(req.url).searchParams.get("for") === "share") {
          const shared = await deps.withCompany(door.pool, door.ctx, async (c) =>
            (await listingKeeper(c, listingId)) ? publicPhotos(c, listingId) : null,
          );
          if (!shared) return error("not-found");
          return Response.json({ photos: shared.map(({ order, href }) => ({ order, href })) });
        }
        const internal = await deps.door(req, "viewInternalPhotos");
        const photos = await deps.withCompany(door.pool, door.ctx, async (c) => {
          const listing = await listingKeeper(c, listingId);
          if (!listing) return null;
          return visiblePhotos(
            c,
            deps.store(c),
            actorOf(door),
            listingId,
            internal,
            listing.keeper,
          );
        });
        if (!photos) return error("not-found");
        return Response.json({ photos });
      } catch (err) {
        return failure(err);
      }
    },

    async add(req, listingId) {
      try {
        if (!UUID.test(listingId)) return error("not-found");
        const door = await deps.door(req, "addListingPhoto");
        if (typeof door === "string") return error(door);
        const input = await readPhotoForm(req, NewPhotoFields);
        if (!input) return error("bad-request");
        const outcome = await deps.withCompany(door.pool, door.ctx, async (c) => {
          const listing = await listingKeeper(c, listingId);
          if (!listing) return "not-found" as const;
          if (!holds(door, listing.keeper)) return "forbidden" as const;
          const store = deps.store(c);
          return addPhoto(c, store, actorOf(door), listingId, input.tab, input.full, input.thumb);
        });
        if (typeof outcome === "string") return error(outcome);
        return Response.json({ photo: outcome }, { status: 201 });
      } catch (err) {
        return failure(err);
      }
    },

    async change(req, photoId) {
      try {
        if (!UUID.test(photoId)) return error("photo-not-found");
        let input: z.infer<typeof Change> | null = null;
        try {
          const parsed = Change.safeParse(await req.json());
          if (parsed.success) input = parsed.data;
        } catch {
          input = null;
        }
        const door = await deps.door(req, changeAction(input));
        if (typeof door === "string") return error(door);
        if (!input) return error("bad-request");
        const change = input;
        const internal = await deps.door(req, "viewInternalPhotos");
        const outcome = await deps.withCompany(door.pool, door.ctx, async (c) => {
          const owner = await photoOwner(c, photoId);
          if (!owner) return "photo-not-found" as const;
          if (!holds(door, owner.keeper)) return "forbidden" as const;
          const store = deps.store(c);
          const actor = actorOf(door);
          if (change.action === "cover") await setCover(c, store, actor, photoId);
          else if (change.action === "move") await movePhoto(c, store, actor, photoId, change.tab);
          else if (change.action === "remove") await removePhoto(c, store, actor, photoId);
          else await restorePhoto(c, store, actor, photoId);
          return visiblePhotos(c, store, actor, owner.listingId, internal, owner.keeper);
        });
        if (typeof outcome === "string") return error(outcome);
        return Response.json({ photos: outcome });
      } catch (err) {
        return failure(err);
      }
    },

    async bytes(req, photoId, variant) {
      try {
        const v = Variant.safeParse(variant);
        if (!v.success || !UUID.test(photoId)) return error("photo-not-found");
        const [door, internal] = await Promise.all([
          deps.door(req, "viewListings"),
          deps.door(req, "viewInternalPhotos"),
        ]);
        if (typeof door === "string") return error(door);
        const read = await deps.withCompany(door.pool, door.ctx, async (c) => {
          const owner = await photoOwner(c, photoId);
          // A Private photo one may not see is not found, never forbidden: its existence stays hidden.
          if (!owner || (owner.permission === "Private" && !holds(internal, owner.keeper)))
            return null;
          return readPhotoBytes(c, deps.store(c), actorOf(door), photoId, v.data);
        });
        if (!read) return error("photo-not-found");
        return new Response(read.bytes as BodyInit, {
          headers: {
            "content-type": read.mime,
            "content-length": String(read.bytes.byteLength),
            "cache-control": BYTES_CACHE,
            "x-content-type-options": "nosniff",
          },
        });
      } catch (err) {
        return failure(err);
      }
    },

    async purgeDue(req) {
      try {
        const door = await deps.door(req, "removeListingPhoto");
        if (typeof door === "string") return;
        const purge = () =>
          deps.withCompany(door.pool, door.ctx, (c) =>
            purgeRemovedPhotos(c, deps.store(c), actorOf(door), new Date()),
          );
        while ((await purge()) > 0);
      } catch (err) {
        // The code alone: a store's message may carry an address.
        const { code } = err as { code?: unknown };
        console.error("[anh-can] chưa dọn được byte ảnh:", typeof code === "string" ? code : "?");
      }
    },
  };
}

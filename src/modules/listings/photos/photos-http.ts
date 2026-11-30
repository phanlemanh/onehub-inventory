// A unit's photos over HTTP (row 15, design §4–§6): list, upload, set the cover or move between drawers, remove, and read
// one file — under /api/v1/listings/[id]/photos, by the listing id the record holds. The server finds the listing's unit
// (a catalog unit, a pending unit, or the catalog unit a pending unit was matched to) and acts on the unit's photos.
// The door opens with viewUnitPhotos or manageUnitPhotos; the database decides each row again (migration 024): who sees
// the Internal drawer, who changes which drawer, one company only. A listing or photo of another company answers 404
// with the same body as one that does not exist. Upload, cover and order run in one transaction holding a lock on the
// unit, so three photos at once into an empty unit give exactly one cover.
import { z } from "zod";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import { afterPhotoChange, photoEventDrafts, type PhotoChange } from "./photo-events";
import {
  checkPhotoFile,
  nextCover,
  PHOTO_DRAWERS,
  PHOTO_MIME,
  sniffImage,
  type CoverPhoto,
  type PhotoDrawer,
  type PhotoRefusal,
} from "./rules";
import { PHOTO_SIZES, type PhotoSize, type PhotoStore } from "./store";

export type PhotosErrorCode =
  | DoorError
  | "not-found"
  | "bad-request"
  | "refused"
  | "confirm"
  | "internal-cover"
  | "store-not-ready";

const STATUS: Record<PhotosErrorCode, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "bad-request": 400,
  refused: 400,
  confirm: 400,
  "internal-cover": 400,
  "store-not-ready": 503,
  "server-error": 500,
};

const error = (code: PhotosErrorCode, extra: Record<string, unknown> = {}) =>
  Response.json({ error: code, ...extra }, { status: STATUS[code] });

export interface PhotosDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
  store(): PhotoStore;
}

/** One photo as the screens read it: no uploader, no file path. */
export interface PhotoView {
  id: string;
  drawer: PhotoDrawer;
  isCover: boolean;
  seq: number;
  width: number;
  height: number;
  uploadedAt: string;
}

export interface PhotoList {
  photos: PhotoView[];
  /** Whether the viewer sees the Internal drawer, and may change each drawer (the database's two functions). */
  seesInternal: boolean;
  canChange: Record<PhotoDrawer, boolean>;
  storeReady: boolean;
}

export interface PhotosHandlers {
  list(req: Request, listingId: string): Promise<Response>;
  upload(req: Request, listingId: string): Promise<Response>;
  change(req: Request, listingId: string, photoId: string): Promise<Response>;
  remove(req: Request, listingId: string, photoId: string): Promise<Response>;
  file(req: Request, listingId: string, photoId: string): Promise<Response>;
}

const INSUFFICIENT_PRIVILEGE = "42501";

interface Unit {
  companyId: string;
  upi: string | null;
  pending: string | null;
}

interface PhotoRow {
  id: string;
  company_id: string;
  drawer: PhotoDrawer;
  is_cover: boolean;
  seq: string;
  mime: string;
  width: number;
  height: number;
  uploaded_at: Date;
}

const PHOTO_COLUMNS = "id, company_id, drawer, is_cover, seq, mime, width, height, uploaded_at";
const ON_UNIT =
  "((upi is not null and upi = $1) or (pending_unit_id is not null and pending_unit_id = $2))";

const view = (r: PhotoRow): PhotoView => ({
  id: r.id,
  drawer: r.drawer,
  isCover: r.is_cover,
  seq: Number(r.seq),
  width: r.width,
  height: r.height,
  uploadedAt: r.uploaded_at.toISOString(),
});
const cover = (r: PhotoRow): CoverPhoto => ({
  id: r.id,
  drawer: r.drawer,
  seq: Number(r.seq),
  isCover: r.is_cover,
});

/**
 * The unit of a listing of the session's company, as row level security lets the caller read it. A listing on a pending
 * unit that was matched since has its photos on the catalog unit (the match trigger moved them).
 */
async function unitOf(c: DbClient, listingId: string): Promise<Unit | null> {
  const { rows } = await c.query(
    `select l.company_id::text as company_id, coalesce(u.upi, mu.upi) as upi,
            case when u.upi is null and mu.upi is null then lp.pending_unit_id::text end as pending
       from listings l
       left join listing_units u on u.listing_id = l.id
       left join listing_pending_units lp on lp.listing_id = l.id
       left join company_pending_units cpu on cpu.id = lp.pending_unit_id
       left join catalog_units mu on mu.unit_key = cpu.unit_key
      where l.id = $1`,
    [listingId],
  );
  const r = rows[0] as
    { company_id: string; upi: string | null; pending: string | null } | undefined;
  if (!r || (r.upi === null && r.pending === null)) return null;
  return { companyId: r.company_id, upi: r.upi, pending: r.pending };
}

/** Holds the unit for the rest of the transaction: uploads, cover choice and removal on one unit run one at a time. */
async function lockUnit(c: DbClient, unit: Unit): Promise<void> {
  await c.query("select pg_advisory_xact_lock(hashtextextended($1, 0))", [
    `unit-photos:${unit.companyId}:${unit.upi ?? `pending:${unit.pending}`}`,
  ]);
}

async function photosOf(c: DbClient, unit: Unit): Promise<PhotoRow[]> {
  const { rows } = await c.query(
    `select ${PHOTO_COLUMNS} from unit_photos where ${ON_UNIT} and removed_at is null
      order by is_cover desc, seq`,
    [unit.upi, unit.pending],
  );
  return rows as PhotoRow[];
}

async function rights(c: DbClient, unit: Unit) {
  const { rows } = await c.query(
    `select app.can_see_unit_internal($1, $2, $3) as internal,
            app.can_change_unit_photos($1, $2, $3, 'Sendable') as sendable,
            app.can_change_unit_photos($1, $2, $3, 'Internal') as change_internal`,
    [unit.companyId, unit.upi, unit.pending],
  );
  const r = rows[0] as { internal: boolean; sendable: boolean; change_internal: boolean };
  return {
    // A function may answer null (no keeper, Internal): the row rules read it as no, and so does the screen.
    seesInternal: r.internal === true,
    canChange: { Sendable: r.sendable === true, Internal: r.change_internal === true } as Record<
      PhotoDrawer,
      boolean
    >,
  };
}

/** Sets the cover of the unit to `id` (null: no cover), the others off, in one statement per side. */
async function setCover(c: DbClient, unit: Unit, id: string | null): Promise<void> {
  await c.query(
    `update unit_photos set is_cover = false where ${ON_UNIT} and is_cover and id is distinct from $3`,
    [unit.upi, unit.pending, id],
  );
  if (id)
    await c.query("update unit_photos set is_cover = true where id = $1 and not is_cover", [id]);
}

type Outcome =
  | { kind: "ok"; body: unknown; status?: number }
  | { kind: "error"; code: PhotosErrorCode; extra?: Record<string, unknown> };

const Upload = z.object({
  drawer: z.enum(PHOTO_DRAWERS as [PhotoDrawer, ...PhotoDrawer[]]),
  width: z.coerce.number().int().min(1).max(8192),
  height: z.coerce.number().int().min(1).max(8192),
});
const Change = z.union([
  z.object({ cover: z.literal(true) }).strict(),
  z
    .object({
      drawer: z.enum(PHOTO_DRAWERS as [PhotoDrawer, ...PhotoDrawer[]]),
      confirmPublish: z.boolean().optional(),
    })
    .strict(),
]);

export function createPhotosHandlers(deps: PhotosDeps): PhotosHandlers {
  /** Opens the door, runs `fn` on the listing's unit, answers. */
  async function run<B = undefined>(
    req: Request,
    listingId: string,
    action: ActionName,
    fn: (c: DbClient, unit: Unit, by: string, body: B) => Promise<Outcome>,
    /** Reads the request body after the door opened, so a refused role gets 403 whatever it sent. */
    read?: () => Promise<B | null>,
  ): Promise<Response> {
    try {
      if (!z.uuid().safeParse(listingId).success) return error("not-found");
      const door = await deps.door(req, action);
      if (typeof door === "string") return error(door);
      const body = read ? await read() : (undefined as B);
      if (body === null) return error("bad-request");
      const out = await deps.withCompany<Outcome>(door.pool, door.ctx, async (c) => {
        const unit = await unitOf(c, listingId);
        if (!unit) return { kind: "error", code: "not-found" };
        return fn(c, unit, door.ctx.userId, body as B);
      });
      if (out.kind === "error") return error(out.code, out.extra);
      if (out.body instanceof Response) return out.body;
      return Response.json(out.body, { status: out.status ?? 200 });
    } catch (err) {
      if ((err as { code?: string }).code === INSUFFICIENT_PRIVILEGE) return error("forbidden");
      console.error("[anh-can] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
      return error("server-error");
    }
  }

  /** The photo `photoId` of the unit, as the caller may see it; another unit's or company's photo is not found. */
  async function photoOn(c: DbClient, unit: Unit, photoId: string): Promise<PhotoRow | null> {
    if (!z.uuid().safeParse(photoId).success) return null;
    const { rows } = await c.query(
      `select ${PHOTO_COLUMNS} from unit_photos where ${ON_UNIT} and id = $3 and removed_at is null`,
      [unit.upi, unit.pending, photoId],
    );
    return (rows[0] as PhotoRow | undefined) ?? null;
  }

  return {
    list: (req, listingId) =>
      run(req, listingId, "viewUnitPhotos", async (c, unit) => {
        const body: PhotoList = {
          photos: (await photosOf(c, unit)).map(view),
          ...(await rights(c, unit)),
          storeReady: deps.store().ready,
        };
        return { kind: "ok", body };
      }),

    upload(req, listingId) {
      const store = deps.store();
      type Upload = {
        drawer: PhotoDrawer;
        width: number;
        height: number;
        name: string;
        bytes: Uint8Array;
        small: Uint8Array;
      };
      const read = async (): Promise<Upload | null> => {
        let form: FormData;
        try {
          form = await req.formData();
        } catch {
          return null;
        }
        const fields = Upload.safeParse(Object.fromEntries(form.entries()));
        const original = form.get("original");
        const thumb = form.get("thumb");
        if (!fields.success || !(original instanceof Blob) || !(thumb instanceof Blob)) return null;
        const name = form.get("name");
        return {
          ...fields.data,
          name: typeof name === "string" ? name.slice(0, 200) : "",
          bytes: new Uint8Array(await original.arrayBuffer()),
          small: new Uint8Array(await thumb.arrayBuffer()),
        };
      };
      return run<Upload>(
        req,
        listingId,
        "manageUnitPhotos",
        async (c, unit, by, { drawer, width, height, name, bytes, small }) => {
          if (!store.ready) return { kind: "error", code: "store-not-ready" };
          await lockUnit(c, unit);
          const photos = await photosOf(c, unit);
          const count = photos.filter((p) => p.drawer === drawer).length;
          const checked = checkPhotoFile(bytes, count);
          const why: PhotoRefusal | null = !checked.ok
            ? checked.why
            : sniffImage(small) === null
              ? "not-image"
              : null;
          if (why || !checked.ok) return { kind: "error", code: "refused", extra: { why, name } };
          const isCover = drawer === "Sendable" && !photos.some((p) => p.is_cover);
          const { rows } = await c.query(
            `insert into unit_photos (company_id, upi, pending_unit_id, drawer, is_cover, mime, width, height, bytes,
                                      uploaded_by)
             values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) returning ${PHOTO_COLUMNS}`,
            [
              unit.companyId,
              unit.upi,
              unit.pending,
              drawer,
              isCover,
              PHOTO_MIME[checked.kind],
              width,
              height,
              bytes.length,
              by,
            ],
          );
          const row = rows[0] as PhotoRow;
          const stored = { id: row.id, companyId: row.company_id, mime: row.mime };
          await store.put(c, stored, "original", bytes);
          await store.put(c, stored, "thumb", small);
          await afterPhotoChange(
            c,
            listingId,
            photoEventDrafts({ kind: "added", drawer: row.drawer }),
          );
          return { kind: "ok", body: { photo: view(row) }, status: 201 };
        },
        read,
      );
    },

    change(req, listingId, photoId) {
      const read = async (): Promise<z.infer<typeof Change> | null> => {
        try {
          const parsed = Change.safeParse(await req.json());
          return parsed.success ? parsed.data : null;
        } catch {
          return null;
        }
      };
      return run<z.infer<typeof Change>>(
        req,
        listingId,
        "manageUnitPhotos",
        async (c, unit, _by, input) => {
          await lockUnit(c, unit);
          const photo = await photoOn(c, unit, photoId);
          if (!photo) return { kind: "error", code: "not-found" };
          const photos = (await photosOf(c, unit)).map(cover);
          let event: PhotoChange;
          if ("cover" in input) {
            // An Internal paper is never the cover: the cover is what the customer page shows first.
            if (photo.drawer !== "Sendable") return { kind: "error", code: "internal-cover" };
            if (!(await rights(c, unit)).canChange.Sendable)
              return { kind: "error", code: "forbidden" };
            await setCover(c, unit, photo.id);
            event = { kind: "cover" };
          } else {
            const to = input.drawer;
            if (to === photo.drawer) return { kind: "ok", body: { photo: view(photo) } };
            // Moving into Sendable is the one step that takes a paper to the customer page: it needs the confirm.
            if (to === "Sendable" && input.confirmPublish !== true)
              return { kind: "error", code: "confirm" };
            const r = await c.query(
              "update unit_photos set drawer = $2, is_cover = false where id = $1",
              [photo.id, to],
            );
            if (r.rowCount !== 1) return { kind: "error", code: "forbidden" };
            const moved = photos.map((p) =>
              p.id === photo.id ? { ...p, drawer: to, isCover: false } : p,
            );
            if (photo.is_cover || !moved.some((p) => p.isCover))
              await setCover(c, unit, nextCover(moved, to === "Internal" ? photo.id : ""));
            event = { kind: "moved", from: photo.drawer, to };
          }
          await afterPhotoChange(c, listingId, photoEventDrafts(event));
          const after = (await photosOf(c, unit)).find((p) => p.id === photo.id)!;
          return { kind: "ok", body: { photo: view(after) } };
        },
        read,
      );
    },

    remove: (req, listingId, photoId) =>
      run(req, listingId, "manageUnitPhotos", async (c, unit, by) => {
        await lockUnit(c, unit);
        const photo = await photoOn(c, unit, photoId);
        if (!photo) return { kind: "error", code: "not-found" };
        const store = deps.store();
        if (!store.ready) return { kind: "error", code: "store-not-ready" };
        // The bytes go first, and only for a drawer the caller may change: once the row is marked removed its bytes are
        // no longer visible, and a store outside the database cannot ask the row rules.
        if (!(await rights(c, unit)).canChange[photo.drawer])
          return { kind: "error", code: "forbidden" };
        // Both copies go for good (Hỏi-7); a copy that could not be deleted fails the removal, so nothing says it is gone.
        await store.remove(c, { id: photo.id, companyId: photo.company_id, mime: photo.mime });
        const r = await c.query(
          "update unit_photos set removed_by = $2, removed_at = now(), is_cover = false where id = $1",
          [photo.id, by],
        );
        if (r.rowCount !== 1) return { kind: "error", code: "forbidden" };
        if (photo.is_cover)
          await setCover(c, unit, nextCover((await photosOf(c, unit)).map(cover), photo.id));
        await afterPhotoChange(
          c,
          listingId,
          photoEventDrafts({ kind: "removed", drawer: photo.drawer }),
        );
        return { kind: "ok", body: { removed: photo.id } };
      }),

    file: (req, listingId, photoId) =>
      run(req, listingId, "viewUnitPhotos", async (c, unit) => {
        const size = (new URL(req.url).searchParams.get("size") ?? "thumb") as PhotoSize;
        if (!PHOTO_SIZES.includes(size)) return { kind: "error", code: "bad-request" };
        const photo = await photoOn(c, unit, photoId);
        if (!photo) return { kind: "error", code: "not-found" };
        const store = deps.store();
        if (!store.ready) return { kind: "error", code: "store-not-ready" };
        const read = await store.read(
          c,
          { id: photo.id, companyId: photo.company_id, mime: photo.mime },
          size,
        );
        // Internal papers are never kept by a browser or a proxy; a Sendable photo for the life of a link at most.
        const cache = photo.drawer === "Internal" ? "private, no-store" : "private, max-age=60";
        if (read.kind === "gone") return { kind: "error", code: "not-found" };
        if (read.kind === "link")
          return {
            kind: "ok",
            body: new Response(null, {
              status: 302,
              headers: { location: read.url, "cache-control": cache },
            }),
          };
        return {
          kind: "ok",
          body: new Response(Buffer.from(read.data), {
            headers: {
              "content-type": photo.mime,
              "cache-control": cache,
              "x-content-type-options": "nosniff",
            },
          }),
        };
      }),
  };
}

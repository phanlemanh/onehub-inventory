// Row 15 (_acceptance/anh-va-san-sang-ban, AC-2, AC-3, AC-7, AC-8; evals E2, E3, E7, E8), Task 5: the /api/v1 doors of
// listing photos without a database. The doors, the transaction and the byte store are fakes; the photo server behind
// the handlers is the real one (Task 4), answered by a small in-memory stand-in for the two tables. The same doors on a
// real Postgres are in tests/db/anh-can.db.test.ts.
import { describe, expect, it } from "vitest";

import type { ActionName } from "@/modules/identity";
import type { DbClient, DoorError, OpenedDoor } from "@/modules/identity/server";
import { sniffImage } from "@/modules/listings";
import type { PhotoKey, PhotoStore } from "@/modules/listings/photo-store";
import { createPhotoHandlers, PHOTO_BODY_LIMIT } from "@/modules/listings/photos-http";

import { exifApp1, jpeg, jpegHiddenSegments, pdf } from "./fixtures/anh/sinh-anh";

const LISTING = "11111111-1111-4111-8111-111111111111";
const P_PUBLIC = "22222222-2222-4222-8222-222222222222";
const P_PRIVATE = "33333333-3333-4333-8333-333333333333";
const NO_PHOTO = "44444444-4444-4444-8444-444444444444";
const KEEPER = "user-keeper";
const MB = 1024 ** 2;

// ---------- who calls: the cells of the three photo actions, viewInternalPhotos and viewListings ----------
// `coverOnly` is no role of the product: a person given updateListingPhoto alone, to show each write opens its own door.

type Who = "nobody" | "BuyerAgent" | "keeper" | "otherListAgent" | "TeamLead" | "coverOnly";
type Scope = "company" | "own";

const CELLS: Record<Exclude<Who, "nobody">, Partial<Record<ActionName, Scope>>> = {
  BuyerAgent: { viewListings: "company" },
  keeper: {
    viewListings: "company",
    addListingPhoto: "own",
    updateListingPhoto: "own",
    removeListingPhoto: "own",
    viewInternalPhotos: "own",
  },
  otherListAgent: {
    viewListings: "company",
    addListingPhoto: "own",
    updateListingPhoto: "own",
    removeListingPhoto: "own",
    viewInternalPhotos: "own",
  },
  TeamLead: {
    viewListings: "company",
    addListingPhoto: "company",
    updateListingPhoto: "company",
    removeListingPhoto: "company",
    viewInternalPhotos: "company",
  },
  coverOnly: { viewListings: "company", updateListingPhoto: "company" },
};
const USER: Record<Who, string> = {
  nobody: "",
  BuyerAgent: "user-buyer",
  keeper: KEEPER,
  otherListAgent: "user-other",
  TeamLead: "user-lead",
  coverOnly: "user-cover",
};

// ---------- an in-memory stand-in for listing_photos, photo_bytes and the listing ----------

type Row = {
  id: string;
  company_id: string;
  listing_id: string;
  permission: "Public" | "Private";
  is_cover: boolean;
  mime_type: string;
  width: number;
  height: number;
  thumb_width: number;
  thumb_height: number;
  added_at: Date;
  removed_at: Date | null;
  purged_at: Date | null;
};

function fakeWorld() {
  const stored = jpeg(16, 8);
  const photos: Row[] = [row(P_PUBLIC, "Public", true), row(P_PRIVATE, "Private", false)];
  const bytes = new Map<string, Uint8Array>();
  for (const p of photos) for (const v of ["full", "thumb"]) bytes.set(`${p.id}/${v}`, stored);
  const writes: string[] = [];

  function row(id: string, permission: Row["permission"], cover: boolean): Row {
    return {
      id,
      company_id: "c",
      listing_id: LISTING,
      permission,
      is_cover: cover,
      mime_type: "image/jpeg",
      width: 16,
      height: 8,
      thumb_width: 16,
      thumb_height: 8,
      added_at: new Date("2026-12-05T01:00:00.000Z"),
      removed_at: null,
      purged_at: null,
    };
  }

  const ok = (rows: unknown[]) => ({ rows, rowCount: rows.length });
  const client: DbClient = {
    async query(text, values) {
      const v = (values as unknown[] | undefined) ?? [];
      const sql = text.replace(/\s+/g, " ").trim();
      if (/^(insert|update|delete)/.test(sql)) writes.push(sql);
      if (sql.startsWith("select list_agent_user_id from listings"))
        return ok(v[0] === LISTING ? [{ list_agent_user_id: KEEPER }] : []);
      if (sql.startsWith("select company_id from listings")) {
        const own = v.length > 1;
        return ok(v[0] === LISTING && (!own || v[1] === KEEPER) ? [{ company_id: "c" }] : []);
      }
      if (sql.includes("from listing_photos p join listings l"))
        return ok(
          photos
            .filter((p) => p.id === v[0])
            .map((p) => ({
              permission: p.permission,
              listing_id: p.listing_id,
              list_agent_user_id: KEEPER,
            })),
        );
      if (sql.includes("count(*)::int"))
        return ok([{ n: photos.filter((p) => p.permission === v[1] && !p.removed_at).length }]);
      if (sql.startsWith("select 1 from listing_photos"))
        return ok(photos.filter((p) => p.is_cover && !p.removed_at).map(() => ({})));
      if (sql.includes("removed_at <= $1")) return ok([]);
      if (sql.startsWith("insert into listing_photos")) {
        const r: Row = {
          ...row(v[0] as string, v[3] as Row["permission"], v[4] as boolean),
          mime_type: v[5] as string,
          width: v[6] as number,
          height: v[7] as number,
          thumb_width: v[8] as number,
          thumb_height: v[9] as number,
        };
        photos.push(r);
        return ok([r]);
      }
      if (sql.includes("from listing_photos where id = $1"))
        return ok(photos.filter((p) => p.id === v[0]));
      if (sql.includes("from listing_photos where listing_id = $1 and removed_at is null"))
        return ok(photos.filter((p) => p.listing_id === v[0] && !p.removed_at));
      return { rows: [], rowCount: 1 };
    },
    release: () => {},
  };

  const store: PhotoStore = {
    async put(key: PhotoKey, b: Uint8Array) {
      bytes.set(`${key.photoId}/${key.variant}`, b);
    },
    async get(key: PhotoKey) {
      return bytes.get(`${key.photoId}/${key.variant}`) ?? null;
    },
    async remove(keys: PhotoKey[]) {
      for (const k of keys) bytes.delete(`${k.photoId}/${k.variant}`);
    },
  };

  const opened: { who: Who; action: ActionName }[] = [];
  const handlersAs = (who: Who) =>
    createPhotoHandlers({
      door: async (_req, action): Promise<OpenedDoor | DoorError> => {
        opened.push({ who, action });
        if (who === "nobody") return "unauthenticated";
        const scope = CELLS[who][action];
        if (!scope) return "forbidden";
        return {
          pool: { connect: async () => client },
          ctx: { userId: USER[who], companyId: "c" },
          scope,
        };
      },
      withCompany: async (_pool, _ctx, fn) => fn(client),
      store: () => store,
    });

  return { photos, bytes, writes, opened, handlersAs };
}

// ---------- requests ----------

const url = (path: string) => `http://127.0.0.1/api/v1/${path}`;

function form(parts: { full?: Uint8Array; thumb?: Uint8Array; tab?: string }): FormData {
  const f = new FormData();
  if (parts.full)
    f.set("full", new Blob([parts.full as BlobPart], { type: "image/jpeg" }), "a.jpg");
  if (parts.thumb)
    f.set("thumb", new Blob([parts.thumb as BlobPart], { type: "image/jpeg" }), "a.jpg");
  if (parts.tab) f.set("tab", parts.tab);
  return f;
}

const post = (body: FormData | ReadableStream<Uint8Array>, headers: HeadersInit = {}) =>
  new Request(url(`listings/${LISTING}/photos`), {
    method: "POST",
    headers,
    body,
    ...(body instanceof ReadableStream ? { duplex: "half" } : {}),
  } as RequestInit);

const patch = (id: string, body: unknown) =>
  new Request(url(`listing-photos/${id}`), {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

const get = (path: string) => new Request(url(path), { method: "GET" });

/** Every door of the four routes, called once as `who`. */
function everyDoor(h: ReturnType<ReturnType<typeof fakeWorld>["handlersAs"]>) {
  const full = jpeg(32, 16);
  return {
    list: () => h.list(get(`listings/${LISTING}/photos`), LISTING),
    add: () => h.add(post(form({ full, thumb: full, tab: "Public" })), LISTING),
    change: () => h.change(patch(P_PUBLIC, { action: "cover" }), P_PUBLIC),
    bytes: () => h.bytes(get(`listing-photos/${P_PUBLIC}/full`), P_PUBLIC, "full"),
  };
}

/** The hidden blocks of a JPEG, read by the fixture's own reader (not by the server's stripper). */
const hidden = jpegHiddenSegments;

// ---------- the cases ----------

describe("anh-can-cua: /api/v1 photo doors", () => {
  it("no session: every door answers 401 and nothing is read or written", async () => {
    const t = fakeWorld();
    const doors = everyDoor(t.handlersAs("nobody"));
    for (const call of [doors.list, doors.add, doors.change, doors.bytes]) {
      const res = await call();
      expect(res.status).toBe(401);
      expect(await res.text()).toBe('{"error":"unauthenticated"}');
    }
    expect(t.writes).toEqual([]);
  });

  it("BuyerAgent: POST is 403 through addListingPhoto, PATCH through updateListingPhoto; nothing stored", async () => {
    const t = fakeWorld();
    const doors = everyDoor(t.handlersAs("BuyerAgent"));
    const before = t.bytes.size;
    const res = await doors.add();
    expect(res.status).toBe(403);
    expect(await res.text()).toBe('{"error":"forbidden"}');
    expect((await doors.change()).status).toBe(403);
    expect(t.opened.map((o) => o.action)).toEqual(["addListingPhoto", "updateListingPhoto"]);
    expect(t.writes).toEqual([]);
    expect(t.bytes.size).toBe(before);
  });

  it("a ListAgent who does not keep the unit: PATCH is 403 and changes nothing; the keeper's passes", async () => {
    const t = fakeWorld();
    for (const action of [
      { action: "cover" },
      { action: "move", tab: "Private" },
      { action: "remove" },
      { action: "restore" },
    ]) {
      const res = await t.handlersAs("otherListAgent").change(patch(P_PUBLIC, action), P_PUBLIC);
      expect(res.status, JSON.stringify(action)).toBe(403);
      expect(await res.text()).toBe('{"error":"forbidden"}');
    }
    expect(t.writes).toEqual([]);
    // Positive control: the keeper sets the same cover, and the answer carries the listing's photos.
    const mine = await t
      .handlersAs("keeper")
      .change(patch(P_PUBLIC, { action: "cover" }), P_PUBLIC);
    expect(mine.status).toBe(200);
    const body = (await mine.json()) as { photos: { id: string }[] };
    expect(body.photos.map((p) => p.id)).toEqual([P_PUBLIC, P_PRIVATE]);
  });

  it("each PATCH opens the door of its own action: cover and move update, remove and undo remove", async () => {
    const t = fakeWorld();
    const lead = t.handlersAs("TeamLead");
    await lead.change(patch(P_PUBLIC, { action: "cover" }), P_PUBLIC);
    await lead.change(patch(P_PUBLIC, { action: "move", tab: "Private" }), P_PUBLIC);
    await lead.change(patch(P_PUBLIC, { action: "remove" }), P_PUBLIC);
    await lead.change(patch(P_PUBLIC, { action: "restore" }), P_PUBLIC);
    await lead.change(patch(P_PUBLIC, { action: "hide" }), P_PUBLIC);
    await lead.add(post(form({ full: jpeg(8, 8), thumb: jpeg(8, 8), tab: "Public" })), LISTING);
    expect(t.opened.filter((o) => o.action !== "viewInternalPhotos").map((o) => o.action)).toEqual([
      "updateListingPhoto",
      "updateListingPhoto",
      "removeListingPhoto",
      "removeListingPhoto",
      "updateListingPhoto",
      "addListingPhoto",
    ]);
  });

  it("updateListingPhoto alone sets the cover but neither removes nor adds", async () => {
    const t = fakeWorld();
    const cover = t.handlersAs("coverOnly");
    expect((await cover.change(patch(P_PUBLIC, { action: "cover" }), P_PUBLIC)).status).toBe(200);
    const writes = t.writes.length;
    for (const action of [{ action: "remove" }, { action: "restore" }]) {
      const res = await cover.change(patch(P_PUBLIC, action), P_PUBLIC);
      expect(res.status, JSON.stringify(action)).toBe(403);
    }
    expect((await everyDoor(cover).add()).status).toBe(403);
    expect(t.writes.length).toBe(writes);
  });

  it("a ListAgent who does not keep the unit cannot POST to it either", async () => {
    const t = fakeWorld();
    const res = await everyDoor(t.handlersAs("otherListAgent")).add();
    expect(res.status).toBe(403);
    expect(t.writes).toEqual([]);
  });

  it("BuyerAgent reading the bytes of a Private photo: 404, the same answer as a photo that does not exist", async () => {
    const t = fakeWorld();
    const ba = t.handlersAs("BuyerAgent");
    const hiddenRes = await ba.bytes(get(`listing-photos/${P_PRIVATE}/full`), P_PRIVATE, "full");
    const missing = await ba.bytes(get(`listing-photos/${NO_PHOTO}/full`), NO_PHOTO, "full");
    expect(hiddenRes.status).toBe(404);
    expect(await hiddenRes.text()).toBe(await missing.text());
    expect(missing.status).toBe(404);
    // The thumbnail too, and a ListAgent who does not keep the unit the same way.
    expect((await ba.bytes(get(""), P_PRIVATE, "thumb")).status).toBe(404);
    expect((await t.handlersAs("otherListAgent").bytes(get(""), P_PRIVATE, "full")).status).toBe(
      404,
    );
    // Positive controls: the Public photo for BuyerAgent, the Private one for the keeper and the team lead.
    expect((await ba.bytes(get(""), P_PUBLIC, "full")).status).toBe(200);
    expect((await t.handlersAs("keeper").bytes(get(""), P_PRIVATE, "full")).status).toBe(200);
    expect((await t.handlersAs("TeamLead").bytes(get(""), P_PRIVATE, "thumb")).status).toBe(200);
    // A variant that is not one of the two renditions is not found either.
    expect((await ba.bytes(get(""), P_PUBLIC, "original")).status).toBe(404);
  });

  it("the list shows Private photos only through viewInternalPhotos, own scope only on the unit one keeps", async () => {
    const t = fakeWorld();
    const ids = async (who: Who) => {
      const res = await t.handlersAs(who).list(get(`listings/${LISTING}/photos`), LISTING);
      expect(res.status).toBe(200);
      return ((await res.json()) as { photos: { id: string }[] }).photos.map((p) => p.id);
    };
    expect(await ids("BuyerAgent")).toEqual([P_PUBLIC]);
    expect(await ids("otherListAgent")).toEqual([P_PUBLIC]);
    expect(await ids("keeper")).toEqual([P_PUBLIC, P_PRIVATE]);
    expect(await ids("TeamLead")).toEqual([P_PUBLIC, P_PRIVATE]);
    const none = await t.handlersAs("TeamLead").list(get(""), NO_PHOTO);
    expect(none.status).toBe(404);
  });

  it(`a body over ${PHOTO_BODY_LIMIT / MB} MB is 400 bad-request before it is read to the end`, async () => {
    expect(PHOTO_BODY_LIMIT).toBe(9 * MB);
    const t = fakeWorld();
    const keeper = t.handlersAs("keeper");
    const CHUNKS = 20;
    let pulled = 0;
    const stream = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          pulled += 1;
          if (pulled > CHUNKS) controller.close();
          else controller.enqueue(new Uint8Array(MB));
        },
      },
      { highWaterMark: 0 },
    );
    const res = await keeper.add(
      post(stream, { "content-type": "multipart/form-data; boundary=x" }),
      LISTING,
    );
    expect(res.status).toBe(400);
    expect(await res.text()).toBe('{"error":"bad-request"}');
    expect(pulled, "the handler read the whole body").toBeLessThanOrEqual(11);
    // A declared length over the limit is refused without reading a byte.
    let touched = 0;
    const declared = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          touched += 1;
          controller.close();
        },
      },
      { highWaterMark: 0 },
    );
    const res2 = await keeper.add(
      post(declared, {
        "content-type": "multipart/form-data; boundary=x",
        "content-length": String(PHOTO_BODY_LIMIT + 1),
      }),
      LISTING,
    );
    expect(res2.status).toBe(400);
    expect(touched).toBe(0);
    expect(t.writes).toEqual([]);
  });

  it("the bytes of both tabs carry Cache-Control: private, no-store and their own type", async () => {
    const t = fakeWorld();
    const cases: [Who, string, "full" | "thumb"][] = [
      ["BuyerAgent", P_PUBLIC, "full"],
      ["BuyerAgent", P_PUBLIC, "thumb"],
      ["TeamLead", P_PRIVATE, "full"],
      ["keeper", P_PRIVATE, "thumb"],
    ];
    for (const [who, id, variant] of cases) {
      const res = await t.handlersAs(who).bytes(get(""), id, variant);
      expect(res.status).toBe(200);
      expect(res.headers.get("cache-control"), `${who} ${id} ${variant}`).toBe("private, no-store");
      expect(res.headers.get("content-type")).toBe("image/jpeg");
      expect(new Uint8Array(await res.arrayBuffer())).toEqual(t.bytes.get(`${id}/${variant}`));
    }
  });

  it("a direct POST of a JPEG carrying GPS: both stored renditions carry no hidden block (AC-3)", async () => {
    const t = fakeWorld();
    const full = jpeg(64, 48, [exifApp1()]);
    const thumb = jpeg(32, 24, [exifApp1()]);
    // Positive control: the test's reader sees the APP1 Exif block pointing at GPS in what is sent.
    for (const b of [full, thumb]) expect(hidden(b)).toEqual([{ marker: 0xe1, gps: true }]);
    const res = await t
      .handlersAs("keeper")
      .add(post(form({ full, thumb, tab: "Public" })), LISTING);
    expect(res.status).toBe(201);
    const { photo } = (await res.json()) as { photo: { id: string; permission: string } };
    expect(photo.permission).toBe("Public");
    const storedFull = t.bytes.get(`${photo.id}/full`)!;
    const storedThumb = t.bytes.get(`${photo.id}/thumb`)!;
    expect(hidden(storedFull), "server stored GPS from a direct POST").toEqual([]);
    expect(hidden(storedThumb), "server stored GPS from a direct POST").toEqual([]);
    expect(sniffImage(storedFull)).toMatchObject({ mime: "image/jpeg", width: 64, height: 48 });
    expect(sniffImage(storedThumb)).toMatchObject({ mime: "image/jpeg", width: 32, height: 24 });
    // No original is kept: only the two renditions of the new photo are in the store.
    expect([...t.bytes.keys()].filter((k) => k.startsWith(photo.id)).sort()).toEqual([
      `${photo.id}/full`,
      `${photo.id}/thumb`,
    ]);
  });

  it("refusals of the photo server keep their name: 400, or 404 for a photo not found", async () => {
    const t = fakeWorld();
    const keeper = t.handlersAs("keeper");
    const before = t.bytes.size;
    const bad = await keeper.add(post(form({ full: pdf(), thumb: pdf(), tab: "Public" })), LISTING);
    expect(bad.status).toBe(400);
    expect(await bad.text()).toBe('{"error":"photo-type"}');
    expect(t.bytes.size).toBe(before);
    const lead = t.handlersAs("TeamLead");
    const cover = await lead.change(patch(P_PRIVATE, { action: "cover" }), P_PRIVATE);
    expect(cover.status).toBe(400);
    expect(await cover.text()).toBe('{"error":"photo-private-cover"}');
    const gone = await lead.change(patch(NO_PHOTO, { action: "remove" }), NO_PHOTO);
    expect(gone.status).toBe(404);
    expect(await gone.text()).toBe('{"error":"photo-not-found"}');
  });

  it("a body that is not the photo form is 400 bad-request", async () => {
    const t = fakeWorld();
    const keeper = t.handlersAs("keeper");
    const full = jpeg(8, 8);
    for (const f of [form({ full, tab: "Public" }), form({ full, thumb: full, tab: "Other" })])
      expect((await keeper.add(post(f), LISTING)).status).toBe(400);
    for (const body of [{ action: "move" }, { action: "cover", extra: 1 }, { action: "hide" }])
      expect((await keeper.change(patch(P_PUBLIC, body), P_PUBLIC)).status).toBe(400);
    expect(t.writes).toEqual([]);
  });
});

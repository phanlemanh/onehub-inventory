// Row 15 (anh-va-san-sang-ban), evals E1 (AC-1), E4 (AC-3), E5 (AC-4), E6 (AC-5, API side) and E7 (AC-6, API side): a
// unit's photos through the real handlers of /api/v1/listings/[id]/photos, signed in through row 8's handlers, on this
// lane's Postgres with the database byte store (migration 024). Company A holds the permission-table world's people.
//   DB_LANE=n DB_PORT=5563 npx vitest run -c vitest.db.config.ts tests/db/anh-can.db.test.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import TABLE from "@/modules/listings/photos/bang-quyen-anh.json";
import { readInventory } from "@/modules/listings/inventory-read";
import { createPhotosHandlers, dbPhotoStore, supabasePhotoStore } from "@/modules/listings/server";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

let w: World;
const cookies = new Map<string, string>();
let units: string[] = [];
let next = 0;
const h = () =>
  createPhotosHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
    store: () => dbPhotoStore,
  });
let auth: ReturnType<typeof createAuthHandlers>;
let mail: ReturnType<typeof captureSender>;

const json = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

async function cookie(who: Person, company = w.A): Promise<string> {
  const have = cookies.get(who + company);
  if (have) return have;
  const email = w.email[who];
  await auth.requestCode(json(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const otp = [...mail.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const res = await auth.verifyCode(
    json(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
  );
  const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  const body = (await res.json()) as { company: { id: string } | null };
  if (body.company?.id !== company)
    await auth.chooseCompany(
      json(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
    );
  cookies.set(who + company, c);
  return c;
}

/** A listing of `company` on a fresh catalog unit, kept by `keeper` (null: nobody); closed when asked. */
async function listing(company: string, keeper: Person | null, closed = false) {
  const upi = units[next++]!;
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name, close_price, close_date)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      company,
      closed ? "Closed" : "Incomplete",
      keeper ? w.id[keeper] : null,
      keeper ? "[Tên]" : null,
      closed ? 1_000_000_000 : null,
      closed ? "2026-11-20" : null,
    ],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
    [id, company, upi, !closed],
  );
  return { id, upi };
}

async function upload(who: Person, listingId: string, drawer: string, bytes = JPEG, company = w.A) {
  const form = new FormData();
  form.set("drawer", drawer);
  form.set("width", "800");
  form.set("height", "600");
  form.set("name", "anh.jpg");
  form.set("original", new Blob([Buffer.from(bytes)]));
  form.set("thumb", new Blob([Buffer.from(bytes)]));
  const res = await h().upload(
    new Request(`${ORIGIN}/api/v1/listings/${listingId}/photos`, {
      method: "POST",
      headers: { cookie: await cookie(who, company) },
      body: form,
    }),
    listingId,
  );
  return {
    status: res.status,
    body: (await res.json()) as { photo?: { id: string }; error?: string; why?: string },
  };
}

const list = async (who: Person, listingId: string, company = w.A) => {
  const res = await h().list(
    json(
      `${ORIGIN}/api/v1/listings/${listingId}/photos`,
      "GET",
      undefined,
      await cookie(who, company),
    ),
    listingId,
  );
  return {
    status: res.status,
    body: (await res.json()) as Record<string, unknown> & {
      photos: { id: string; drawer: string; isCover: boolean }[];
    },
  };
};
const patch = async (who: Person, listingId: string, photoId: string, body: unknown) =>
  h().change(
    json(
      `${ORIGIN}/api/v1/listings/${listingId}/photos/${photoId}`,
      "PATCH",
      body,
      await cookie(who),
    ),
    listingId,
    photoId,
  );
const remove = async (who: Person, listingId: string, photoId: string, company = w.A) =>
  h().remove(
    json(
      `${ORIGIN}/api/v1/listings/${listingId}/photos/${photoId}`,
      "DELETE",
      undefined,
      await cookie(who, company),
    ),
    listingId,
    photoId,
  );
const file = async (
  who: Person,
  listingId: string,
  photoId: string,
  company = w.A,
  size = "thumb",
) =>
  h().file(
    json(
      `${ORIGIN}/api/v1/listings/${listingId}/photos/${photoId}/file?size=${size}`,
      "GET",
      undefined,
      await cookie(who, company),
    ),
    listingId,
    photoId,
  );
const rowsOf = async (upi: string) =>
  (
    await w.db.owner.query<{
      id: string;
      drawer: string;
      is_cover: boolean;
      removed: boolean;
      files: number;
    }>(
      `select p.id, p.drawer, p.is_cover, p.removed_at is not null as removed,
              (select count(*)::int from unit_photo_files f where f.photo_id = p.id) as files
         from unit_photos p where p.upi = $1 order by p.seq`,
      [upi],
    )
  ).rows;

beforeAll(async () => {
  // One database per run: a grading round runs the same file side by side, and a shared name drops the other run's.
  w = await world(`anh_can_${process.pid}`);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  units = (
    await w.db.owner.query<{ upi: string }>("select upi from catalog_units order by upi")
  ).rows.map((r) => r.upi);
  mail = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-anh-can", sender: mail.sender };
  auth = createAuthHandlers(() => deps);
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

/** The three placeholder files of tests/fixtures/anh-can (NGUON.md says how they were made). */
const FIXTURE = (name: string) =>
  new Uint8Array(readFileSync(join(__dirname, "../fixtures/anh-can", name)));

/** One unit's photos as the test's admin role (the database owner) reads them, in upload order. */
const readBack = async (upi: string) =>
  (
    await w.db.owner.query<{
      id: string;
      company_id: string;
      upi: string;
      drawer: string;
      rank: number;
      is_cover: boolean;
      sizes: string;
      empty: number;
    }>(
      `select p.id, p.company_id, p.upi, p.drawer, p.is_cover,
              (row_number() over (order by p.seq))::int as rank,
              (select string_agg(f.size, ',' order by f.size) from unit_photo_files f where f.photo_id = p.id) as sizes,
              (select count(*)::int from unit_photo_files f where f.photo_id = p.id and octet_length(f.data) = 0) as empty
         from unit_photos p where p.upi = $1 and p.removed_at is null order by p.seq`,
      [upi],
    )
  ).rows;

/** The pinned message of each photo of `upi` kept without one of its two copies. */
const missingCopies = async (upi: string) =>
  (await readBack(upi)).flatMap((r) =>
    r.sizes === "original,thumb"
      ? []
      : [r.sizes === "original" ? "photo saved without thumb" : `photo ${r.id} copies ${r.sizes}`],
  );

/** Uploads with handlers over another byte store (a break case). */
async function uploadWith(store: typeof dbPhotoStore, listingId: string, bytes: Uint8Array) {
  const form = new FormData();
  form.set("drawer", "Sendable");
  form.set("width", "800");
  form.set("height", "600");
  form.set("name", "anh.jpg");
  form.set("original", new Blob([Buffer.from(bytes)]));
  form.set("thumb", new Blob([Buffer.from(bytes)]));
  const handlers = createPhotosHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
    store: () => store,
  });
  return handlers.upload(
    new Request(`${ORIGIN}/x`, {
      method: "POST",
      headers: { cookie: await cookie("LA") },
      body: form,
    }),
    listingId,
  );
}

/** Thirty photos straight in the table for a full drawer, as the owner: `n` of them, the first the cover when asked. */
async function seedPhotos(
  company: string,
  unit: { upi?: string; pending?: string },
  n: number,
  cover: boolean,
) {
  await w.db.owner.query(
    `insert into unit_photos (company_id, upi, pending_unit_id, drawer, is_cover, mime, width, height, bytes, uploaded_by)
     select $1, $2, $3, 'Sendable', $5 and g = 1, 'image/jpeg', 10, 10, 3, $6 from generate_series(1, $4) g`,
    [company, unit.upi ?? null, unit.pending ?? null, n, cover, w.id.LA],
  );
}

/** A pending unit of company A with an open listing kept by LA. */
async function pendingListing(code: string) {
  const p = (
    await w.db.owner.query<{ id: string }>(
      "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
      [w.A, code],
    )
  ).rows[0]!.id;
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
     values ($1, $2, 'Incomplete', $3, '[Tên]')`,
    [id, w.A, w.id.LA],
  );
  await w.db.owner.query(
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
    [id, w.A, p],
  );
  return { pending: p, id };
}

/** Matches pending unit `p` into catalog unit `upi`, as the team lead in the door. */
async function match(p: string, upi: string) {
  const key = (
    await w.db.owner.query<{ k: string }>(
      "select unit_key as k from catalog_units where upi = $1",
      [upi],
    )
  ).rows[0]!.k;
  await withCompany(w.pool, { userId: w.id.TL, companyId: w.A }, (c) =>
    c.query("update company_pending_units set unit_key = $2, matched_at = now() where id = $1", [
      p,
      key,
    ]),
  );
}

describe("tai len (E1)", () => {
  it("keeps three files of three kinds in two drawers: three rows in order, each with an original and a thumbnail of some bytes", async () => {
    const l = await listing(w.A, "LA");
    const a = await upload("LA", l.id, "Sendable", FIXTURE("anh-mau.jpg"));
    const b = await upload("LA", l.id, "Internal", FIXTURE("anh-mau.png"));
    const c = await upload("LA", l.id, "Sendable", FIXTURE("anh-mau.webp"));
    expect([a.status, b.status, c.status]).toEqual([201, 201, 201]);
    const rows = await readBack(l.upi);
    expect(
      rows.map((r) => [r.id, r.company_id, r.upi, r.drawer, r.rank, r.sizes, r.empty]),
    ).toEqual([
      [a.body.photo!.id, w.A, l.upi, "Sendable", 1, "original,thumb", 0],
      [b.body.photo!.id, w.A, l.upi, "Internal", 2, "original,thumb", 0],
      [c.body.photo!.id, w.A, l.upi, "Sendable", 3, "original,thumb", 0],
    ]);
    expect(await missingCopies(l.upi)).toEqual([]);
  });

  it("break: a store that never writes the thumbnail is caught", async () => {
    const l = await listing(w.A, "LA");
    const noThumb = {
      ...dbPhotoStore,
      put: (
        c: Parameters<typeof dbPhotoStore.put>[0],
        p: Parameters<typeof dbPhotoStore.put>[1],
        size: Parameters<typeof dbPhotoStore.put>[2],
        d: Uint8Array,
      ) => (size === "thumb" ? Promise.resolve() : dbPhotoStore.put(c, p, size, d)),
    };
    expect((await uploadWith(noThumb, l.id, FIXTURE("anh-mau.jpg"))).status).toBe(201);
    expect(await missingCopies(l.upi)).toContain("photo saved without thumb");
  });

  it("three uploads at once to an empty unit: three rows, distinct order 1..3, one cover, no 500", async () => {
    const l = await listing(w.A, "LA");
    await cookie("LA"); // signed in once before, so the three requests race only on the unit
    const all = await Promise.all([1, 2, 3].map(() => upload("LA", l.id, "Sendable")));
    expect(
      all.filter((x) => x.status >= 500),
      "anh-can: phản hồi 500",
    ).toEqual([]);
    expect(all.map((x) => x.status)).toEqual([201, 201, 201]);
    const rows = await readBack(l.upi);
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 3]);
    expect(
      rows.filter((r) => r.is_cover),
      "anh-can: hai ảnh bìa",
    ).toHaveLength(1);
  });

  it("two uploads at once to a drawer of 29: one in, one refused section-full, thirty in all", async () => {
    const l = await listing(w.A, "LA");
    await seedPhotos(w.A, { upi: l.upi }, 29, true);
    await cookie("LA");
    const both = await Promise.all([1, 2].map(() => upload("LA", l.id, "Sendable")));
    expect(both.map((x) => x.status).sort()).toEqual([201, 400]);
    expect(both.find((x) => x.status === 400)!.body.why).toBe("section-full");
    expect(await readBack(l.upi)).toHaveLength(30);
  });

  it("follows a pending unit to the catalog unit it is matched to: readable there, no row left on the pending unit", async () => {
    const { pending, id } = await pendingListing("P-9");
    const a = (await upload("LA", id, "Sendable")).body.photo!.id;
    const target = units[next++]!;
    await match(pending, target);
    expect((await readBack(target)).map((r) => r.id)).toEqual([a]);
    expect((await list("LA", id)).body.photos.map((x) => x.id)).toEqual([a]);
    const left = await w.db.owner.query("select 1 from unit_photos where pending_unit_id = $1", [
      pending,
    ]);
    expect(left.rowCount, "anh-can: ảnh còn trỏ căn chờ").toBe(0);
  });

  it("a pending unit with a cover and 2 photos matched into a unit with a cover and 29: the unit keeps its cover, 31 readable", async () => {
    const b = await listing(w.A, "LA");
    await seedPhotos(w.A, { upi: b.upi }, 29, true);
    const bCover = (await readBack(b.upi)).find((r) => r.is_cover)!.id;
    const { pending } = await pendingListing("P-31");
    await seedPhotos(w.A, { pending }, 2, true);
    // The match itself must not fail on a full unit: the limit stops only a new upload.
    await match(pending, b.upi);
    const rows = await readBack(b.upi);
    expect(rows).toHaveLength(31);
    expect(
      rows.filter((r) => r.is_cover).map((r) => r.id),
      "anh-can: căn đích mất bìa",
    ).toEqual([bCover]);
    expect((await list("TL", b.id)).body.photos).toHaveLength(31);
  });
});

describe("anh bia (E4)", () => {
  /** The live covers of a unit, read from the table after a step. */
  const covers = async (upi: string) =>
    (await readBack(upi)).filter((r) => r.is_cover).map((r) => r.id);
  /** The pinned message when a unit with Sendable photos left has no cover. */
  const noCover = async (upi: string) => {
    const rows = (await readBack(upi)).filter((r) => r.drawer === "Sendable");
    return rows.length > 0 && !rows.some((r) => r.is_cover)
      ? ["no cover after removing cover"]
      : [];
  };

  it("six steps written before the code: the cover after each, read from the table", async () => {
    const l = await listing(w.A, "LA");
    const steps: [string, () => Promise<unknown>, () => string[]][] = [];
    const id: Record<string, string> = {};
    const up = (name: string, drawer: string) => async () => {
      id[name] = (await upload("LA", l.id, drawer)).body.photo!.id;
    };
    steps.push(["tải G1 → bìa G1", up("G1", "Sendable"), () => [id.G1!]]);
    steps.push(["tải G2 → bìa vẫn G1", up("G2", "Sendable"), () => [id.G1!]]);
    steps.push([
      "đặt bìa G2 → bìa G2",
      () => patch("LA", l.id, id.G2!, { cover: true }),
      () => [id.G2!],
    ]);
    steps.push([
      "tải N1 Nội bộ → bìa G2, đặt bìa N1 bị từ chối",
      async () => {
        await up("N1", "Internal")();
        const res = await patch("LA", l.id, id.N1!, { cover: true });
        expect([res.status, ((await res.json()) as { error: string }).error]).toEqual([
          400,
          "internal-cover",
        ]);
      },
      () => [id.G2!],
    ]);
    steps.push([
      "gỡ G2 → bìa G1",
      async () => {
        await remove("LA", l.id, id.G2!);
        expect(await noCover(l.upi)).toEqual([]);
      },
      () => [id.G1!],
    ]);
    steps.push(["gỡ G1 → không bìa", () => remove("LA", l.id, id.G1!), () => []]);
    expect(steps, "anh-bia: chuỗi viết trước sáu bước").toHaveLength(6);
    for (const [name, run, want] of steps) {
      await run();
      const now = await covers(l.upi);
      expect(now.length, `anh-bia: ${name} — số dòng bìa`).toBeLessThanOrEqual(1);
      expect(now, `anh-bia: ${name}`).toEqual(want());
    }
  });

  it("the inventory read gives each listing its unit's cover, for the phone card", async () => {
    const l = await listing(w.A, "LA");
    const none = await listing(w.A, "LA");
    await upload("LA", l.id, "Sendable");
    const second = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    expect((await patch("LA", l.id, second, { cover: true })).status).toBe(200);
    const data = await asPerson(w, "LA", w.A, (c) => readInventory(c, w.id.LA));
    expect(data.covers?.[l.id], "anh-bia: thẻ điện thoại không có bìa").toBe(second);
    expect(data.covers?.[none.id]).toBeUndefined();
  });

  it("the database refuses a second cover written straight into the table", async () => {
    const l = await listing(w.A, "LA");
    await seedPhotos(w.A, { upi: l.upi }, 2, true);
    const second = (await readBack(l.upi)).find((r) => !r.is_cover)!.id;
    await expect(
      w.db.owner.query("update unit_photos set is_cover = true where id = $1", [second]),
    ).rejects.toThrow(/unit_photos_one_cover_upi/);
  });

  it("break: a removal that does not pass the cover on leaves the unit without one", async () => {
    const l = await listing(w.A, "LA");
    await upload("LA", l.id, "Sendable");
    await upload("LA", l.id, "Sendable");
    // The removal as it would be without the cover rule: the cover's row marked, nothing passed on.
    await w.db.owner.query(
      "update unit_photos set removed_by = $2, removed_at = now(), is_cover = false where id = $1",
      [(await readBack(l.upi)).find((r) => r.is_cover)!.id, w.id.LA],
    );
    expect(await noCover(l.upi)).toContain("no cover after removing cover");
  });

  it("three cover changes at once on three photos: one cover after, no 500", async () => {
    const l = await listing(w.A, "LA");
    const ids: string[] = [];
    for (let i = 0; i < 3; i += 1) ids.push((await upload("LA", l.id, "Sendable")).body.photo!.id);
    const res = await Promise.all(ids.map((p) => patch("LA", l.id, p, { cover: true })));
    expect(
      res.filter((r) => r.status >= 500),
      "anh-bia: phản hồi 500",
    ).toEqual([]);
    expect(await covers(l.upi)).toHaveLength(1);
  });
});

describe("chuyen va go (E5)", () => {
  it("moving G1 to Internal changes exactly that row and passes the cover on by the cover rule", async () => {
    const l = await listing(w.A, "LA");
    const g1 = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    const g2 = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    const before = await readBack(l.upi);
    expect((await patch("LA", l.id, g1, { drawer: "Internal" })).status).toBe(200);
    const after = await readBack(l.upi);
    const changed = after.filter((r) => {
      const was = before.find((b) => b.id === r.id)!;
      return was.drawer !== r.drawer;
    });
    expect(
      changed.map((r) => [r.id, r.drawer]),
      "chuyen: số dòng đổi ngăn",
    ).toEqual([[g1, "Internal"]]);
    expect(after.filter((r) => r.is_cover).map((r) => r.id)).toEqual([g2]);
  });

  it("asks for the confirm to move into Sendable; without it nothing changes", async () => {
    const l = await listing(w.A, "LA");
    const i = (await upload("LA", l.id, "Internal")).body.photo!.id;
    const ask = await patch("LA", l.id, i, { drawer: "Sendable" });
    expect([ask.status, ((await ask.json()) as { error: string }).error]).toEqual([400, "confirm"]);
    expect((await readBack(l.upi)).find((r) => r.id === i)!.drawer).toBe("Internal");
    expect((await patch("LA", l.id, i, { drawer: "Sendable", confirmPublish: true })).status).toBe(
      200,
    );
    expect((await readBack(l.upi)).find((r) => r.id === i)!.drawer).toBe("Sendable");
  });

  /** After removing `id`: the pinned message when its bytes or its row are still there to read. */
  const leftAfterRemove = async (id: string) => {
    const files = await w.db.owner.query("select 1 from unit_photo_files where photo_id = $1", [
      id,
    ]);
    const row = await w.db.owner.query<{ removed_at: Date | null; removed_by: string | null }>(
      "select removed_at, removed_by from unit_photos where id = $1",
      [id],
    );
    return [
      ...((files.rowCount ?? 0) > 0 ? ["bytes kept after remove"] : []),
      ...(row.rows[0]?.removed_at && row.rows[0].removed_by ? [] : ["row not marked removed"]),
    ];
  };

  it("removing G2: no file rows, the row marked with who and when, gone from the list, its old link answers 404", async () => {
    const l = await listing(w.A, "LA");
    const g2 = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    expect((await file("LA", l.id, g2)).status).toBe(200);
    expect((await remove("LA", l.id, g2)).status).toBe(200);
    expect(await leftAfterRemove(g2)).toEqual([]);
    const by = await w.db.owner.query<{ removed_by: string }>(
      "select removed_by from unit_photos where id = $1",
      [g2],
    );
    expect(by.rows[0]!.removed_by).toBe(w.id.LA);
    expect((await list("LA", l.id)).body.photos.map((p) => p.id)).not.toContain(g2);
    expect((await file("LA", l.id, g2)).status, "chuyen-va-go: link cũ còn sống").toBe(404);
    expect((await file("LA", l.id, g2, w.A, "original")).status).toBe(404);
    expect((await remove("LA", l.id, g2)).status).toBe(404);
  });

  it("break: a removal that only marks the row keeps the bytes", async () => {
    const l = await listing(w.A, "LA");
    const g = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    const marksOnly = { ...dbPhotoStore, remove: async () => {} };
    const res = await createPhotosHandlers({
      door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
      withCompany,
      store: () => marksOnly,
    }).remove(json(`${ORIGIN}/x`, "DELETE", undefined, await cookie("LA")), l.id, g);
    expect(res.status).toBe(200);
    expect(await leftAfterRemove(g)).toContain("bytes kept after remove");
  });
});

describe("anh-can quyen (E6, API side)", () => {
  type Persona = keyof typeof TABLE.personas;
  type Action = (typeof TABLE.actions)[number];
  const PLAYS: Record<Persona, Person> = { A: "LA", B: "X", T: "TL", K: "BA", Q: "CA" };
  const ANSWERS = TABLE.answers as Record<string, Record<string, string>>;

  /** Four photos straight in the table, each with both copies: the cover, two more Sendable, one Internal. */
  async function seedCell(upi: string) {
    const one = async (drawer: string, cover: boolean) => {
      const id = (
        await w.db.owner.query<{ id: string }>(
          `insert into unit_photos (company_id, upi, drawer, is_cover, mime, width, height, bytes, uploaded_by)
           values ($1, $2, $3, $4, 'image/jpeg', 10, 10, 3, $5) returning id`,
          [w.A, upi, drawer, cover, w.id.TL],
        )
      ).rows[0]!.id;
      for (const size of ["original", "thumb"])
        await w.db.owner.query(
          "insert into unit_photo_files (photo_id, company_id, size, data) values ($1, $2, $3, $4)",
          [id, w.A, size, Buffer.from(JPEG)],
        );
      return id;
    };
    return {
      cover: await one("Sendable", true),
      second: await one("Sendable", false),
      third: await one("Sendable", false),
      internal: await one("Internal", false),
    };
  }

  it("every cell of the written table through the API: each persona does each of the eight actions in each holding state", async () => {
    const states: Record<string, () => Promise<{ id: string; upi: string }>> = {
      held: () => listing(w.A, "LA"),
      unheld: () => listing(w.A, null),
      closed: () => listing(w.A, "LA", true),
      changed: async () => {
        const l = await listing(w.A, "LA");
        await w.db.owner.query("update listings set list_agent_user_id = $2 where id = $1", [
          l.id,
          w.id.X,
        ]);
        return l;
      },
    };
    const ok = (status: number) => (status >= 200 && status < 300 ? "1" : "0");
    let cells = 0;
    for (const [state, make] of Object.entries(states))
      for (const p of Object.keys(TABLE.personas) as Persona[]) {
        const who = PLAYS[p];
        const l = await make();
        const f = await seedCell(l.upi);
        const run: Record<Action, () => Promise<number>> = {
          viewSendable: async () => (await file(who, l.id, f.second)).status,
          viewInternal: async () => (await file(who, l.id, f.internal)).status,
          uploadSendable: async () => (await upload(who, l.id, "Sendable")).status,
          uploadInternal: async () => (await upload(who, l.id, "Internal")).status,
          setCover: async () => (await patch(who, l.id, f.second, { cover: true })).status,
          moveDrawer: async () => (await patch(who, l.id, f.third, { drawer: "Internal" })).status,
          removeSendable: async () => (await remove(who, l.id, f.cover)).status,
          removeInternal: async () => (await remove(who, l.id, f.internal)).status,
        };
        // Reads first, then the writes in an order where none takes away a photo a later one needs.
        const order: Action[] = [
          "viewSendable",
          "viewInternal",
          "uploadSendable",
          "uploadInternal",
          "setCover",
          "moveDrawer",
          "removeSendable",
          "removeInternal",
        ];
        const got: Record<string, string> = {};
        for (const action of order) {
          got[action] = ok(await run[action]!());
          cells += 1;
        }
        const answer = (TABLE.actions as Action[]).map((action) => got[action]).join("");
        expect(answer, `anh-can-quyen (API): ${p} ${state}`).toBe(ANSWERS[state]![p]);
      }
    expect(cells, "anh-can-quyen (API): số ô của bảng ca").toBe(160);
  }, 300_000);
});

describe("anh-can cach-ly (E7, API side)", () => {
  it("answers 404 with one body to a listing or photo of another company, on every photo door", async () => {
    // Y is also B's team lead here, so every photo door opens for Y and what answers is the company rule, not the role.
    await w.db.owner.query(
      "update company_members set roles = '{TeamLead,CompanyAdmin}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    const mine = await listing(w.A, "LA");
    const photo = (await upload("LA", mine.id, "Sendable")).body.photo!.id;
    const theirs = await listing(w.B, null);
    const missing = "00000000-0000-4000-8000-0000000000aa";
    const bodies = async (res: Response) => [res.status, await res.text()];
    const want = [404, '{"error":"not-found"}'];
    expect(
      await bodies(
        await h().list(json(`${ORIGIN}/x`, "GET", undefined, await cookie("Y", w.B)), mine.id),
      ),
    ).toEqual(want);
    expect(
      await bodies(
        await h().list(json(`${ORIGIN}/x`, "GET", undefined, await cookie("Y", w.B)), missing),
      ),
    ).toEqual(want);
    expect(await bodies(await file("Y", theirs.id, photo, w.B))).toEqual(want);
    expect(await bodies(await remove("Y", theirs.id, photo, w.B))).toEqual(want);
    const moved = await h().change(
      json(`${ORIGIN}/x`, "PATCH", { cover: true }, await cookie("Y", w.B)),
      theirs.id,
      photo,
    );
    expect(await bodies(moved)).toEqual(want);
    expect((await rowsOf(mine.upi))[0]!.removed).toBe(false);
  });

  it("a person of company Y gets nothing of X's unit with the same code: list, upload and removal", async () => {
    const mine = await listing(w.A, "LA");
    const photo = (await upload("LA", mine.id, "Sendable")).body.photo!.id;
    // Company B has its own listing on the very same catalog unit.
    const theirs = crypto.randomUUID();
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status) values ($1, $2, 'Incomplete')",
      [theirs, w.B],
    );
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [theirs, w.B, mine.upi],
    );
    const shown = await list("Y", theirs, w.B);
    expect([shown.status, shown.body.photos], "cach-ly: sàn Y thấy ảnh sàn X").toEqual([200, []]);
    const posted = await upload("Y", mine.id, "Sendable", JPEG, w.B);
    expect([posted.status, posted.body.error]).toEqual([404, "not-found"]);
    expect((await remove("Y", theirs, photo, w.B)).status).toBe(404);
    expect((await readBack(mine.upi)).map((r) => r.id)).toEqual([photo]);
  });

  it("a viewing link of the real store opens for 60 seconds: second 61 answers 403 (a fake bucket and clock)", async () => {
    const keys = new Set<string>();
    let clock = new Date("2026-11-29T08:00:00.000Z");
    const store = supabasePhotoStore(
      {
        PHOTO_S3_ENDPOINT: "https://abc.supabase.example.test/storage/v1/s3",
        PHOTO_S3_REGION: "ap-southeast-1",
        PHOTO_S3_ACCESS_KEY_ID: "khoa-thu",
        PHOTO_S3_SECRET_ACCESS_KEY: ["gia", "tri", "thu"].join("-"),
      },
      {
        now: () => clock,
        fetch: async (url, init) => {
          const key = new URL(url).pathname.split("/unit-photos/")[1]!;
          if (init.method === "PUT") keys.add(key);
          return { ok: true, status: 200 };
        },
      },
    );
    const bucketGet = (link: string, at: Date) => {
      const u = new URL(link);
      const d = u.searchParams.get("X-Amz-Date")!;
      const signed = Date.parse(
        `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T${d.slice(9, 11)}:${d.slice(11, 13)}:${d.slice(13, 15)}Z`,
      );
      const key = u.pathname.split("/unit-photos/")[1]!;
      return at.getTime() <= signed + Number(u.searchParams.get("X-Amz-Expires")) * 1000 &&
        keys.has(key)
        ? 200
        : 403;
    };
    const real = createPhotosHandlers({
      door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
      withCompany,
      store: () => store,
    });
    const l = await listing(w.A, "LA");
    const form = new FormData();
    form.set("drawer", "Sendable");
    form.set("width", "800");
    form.set("height", "600");
    form.set("name", "anh.jpg");
    form.set("original", new Blob([Buffer.from(JPEG)]));
    form.set("thumb", new Blob([Buffer.from(JPEG)]));
    const c = await cookie("LA");
    const up = await real.upload(
      new Request(`${ORIGIN}/x`, { method: "POST", headers: { cookie: c }, body: form }),
      l.id,
    );
    const id = ((await up.json()) as { photo: { id: string } }).photo.id;
    const res = await real.file(json(`${ORIGIN}/x?size=thumb`, "GET", undefined, c), l.id, id);
    expect(res.status).toBe(302);
    const link = res.headers.get("location")!;
    const t0 = clock.getTime();
    clock = new Date(t0 + 60_000);
    expect(bucketGet(link, clock), "cach-ly: link hết hạn trước giây 60").toBe(200);
    clock = new Date(t0 + 61_000);
    expect(bucketGet(link, clock), "cach-ly: link còn sống ở giây 61").toBe(403);
  });

  it("serves an Internal file private and never kept; a Sendable one for the life of a link", async () => {
    const l = await listing(w.A, "LA");
    const s = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    const i = (await upload("LA", l.id, "Internal")).body.photo!.id;
    expect((await file("LA", l.id, i)).headers.get("cache-control")).toBe("private, no-store");
    expect((await file("LA", l.id, s)).headers.get("cache-control")).toBe("private, max-age=60");
    expect((await file("BA", l.id, i)).status, "anh-can-quyen: Đầu khách thấy Nội bộ").toBe(404);
  });
});

describe("anh-can without the photo store (G-2911-128 (3))", () => {
  it("lists with storeReady false and answers store-not-ready to every byte door; nothing is written", async () => {
    const off = createPhotosHandlers({
      door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
      withCompany,
      store: () => supabasePhotoStore({}),
    });
    const l = await listing(w.A, "LA");
    const c = await cookie("LA");
    const shown = await off.list(json(`${ORIGIN}/x`, "GET", undefined, c), l.id);
    expect([shown.status, ((await shown.json()) as { storeReady: boolean }).storeReady]).toEqual([
      200,
      false,
    ]);
    const form = new FormData();
    form.set("drawer", "Sendable");
    form.set("width", "10");
    form.set("height", "10");
    form.set("original", new Blob([Buffer.from(JPEG)]));
    form.set("thumb", new Blob([Buffer.from(JPEG)]));
    const up = await off.upload(
      new Request(`${ORIGIN}/x`, { method: "POST", headers: { cookie: c }, body: form }),
      l.id,
    );
    expect([up.status, ((await up.json()) as { error: string }).error]).toEqual([
      503,
      "store-not-ready",
    ]);
    expect(await rowsOf(l.upi)).toEqual([]);
  });
});

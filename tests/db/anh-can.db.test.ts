// Row 15 (anh-va-san-sang-ban), evals E1 (AC-1), E4 (AC-3), E5 (AC-4), E6 (AC-5, API side) and E7 (AC-6, API side): a
// unit's photos through the real handlers of /api/v1/listings/[id]/photos, signed in through row 8's handlers, on this
// lane's Postgres with the database byte store (migration 024). Company A holds the permission-table world's people.
//   DB_LANE=n DB_PORT=5563 npx vitest run -c vitest.db.config.ts tests/db/anh-can.db.test.ts
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import TABLE from "@/modules/listings/photos/bang-quyen-anh.json";
import { createPhotosHandlers, dbPhotoStore, supabasePhotoStore } from "@/modules/listings/server";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1]);
const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50, 1]);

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
  w = await world("anh_can");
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

describe("anh-can (E1, E4, E5)", () => {
  it("keeps three photos of three kinds in the right drawer, in order, each with its original and thumbnail", async () => {
    const l = await listing(w.A, "LA");
    const a = await upload("LA", l.id, "Sendable", JPEG);
    const b = await upload("LA", l.id, "Internal", PNG);
    const c = await upload("LA", l.id, "Sendable", WEBP);
    expect([a.status, b.status, c.status]).toEqual([201, 201, 201]);
    const rows = await rowsOf(l.upi);
    expect(rows.map((r) => [r.id, r.drawer, r.is_cover, r.files])).toEqual([
      [a.body.photo!.id, "Sendable", true, 2],
      [b.body.photo!.id, "Internal", false, 2],
      [c.body.photo!.id, "Sendable", false, 2],
    ]);
    const mimes = await w.db.owner.query<{ mime: string }>(
      "select mime from unit_photos where upi = $1 order by seq",
      [l.upi],
    );
    expect(mimes.rows.map((r) => r.mime)).toEqual(["image/jpeg", "image/png", "image/webp"]);
  });

  it("refuses a file by its bytes with its name and reason, and the 31st photo of a drawer", async () => {
    const l = await listing(w.A, "LA");
    const pdf = await upload(
      "LA",
      l.id,
      "Sendable",
      new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]),
    );
    expect([pdf.status, pdf.body.error, pdf.body.why]).toEqual([400, "refused", "not-image"]);
    await w.db.owner.query(
      `insert into unit_photos (company_id, upi, drawer, mime, width, height, bytes, uploaded_by)
       select $1, $2, 'Internal', 'image/jpeg', 10, 10, 3, $3 from generate_series(1, 30)`,
      [w.A, l.upi, w.id.LA],
    );
    const full = await upload("LA", l.id, "Internal");
    expect([full.status, full.body.why]).toEqual([400, "section-full"]);
    expect((await upload("LA", l.id, "Sendable")).status).toBe(201);
  });

  it("keeps exactly one cover: first Sendable, set by hand, passed on when removed, none when empty; never Internal", async () => {
    const l = await listing(w.A, "LA");
    const a = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    const i = (await upload("LA", l.id, "Internal")).body.photo!.id;
    const b = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    expect((await patch("LA", l.id, i, { cover: true })).status).toBe(400);
    expect((await patch("LA", l.id, b, { cover: true })).status).toBe(200);
    const covers = async () =>
      (await rowsOf(l.upi)).filter((r) => r.is_cover && !r.removed).map((r) => r.id);
    expect(await covers()).toEqual([b]);
    expect((await remove("LA", l.id, b)).status).toBe(200);
    expect(await covers(), "anh-can: gỡ bìa mà không chuyển bìa").toEqual([a]);
    expect((await remove("LA", l.id, a)).status).toBe(200);
    expect(await covers()).toEqual([]);
  });

  it("moves into Sendable only with the confirm, out of it without; a cancelled move changes nothing", async () => {
    const l = await listing(w.A, "LA");
    const a = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    const i = (await upload("LA", l.id, "Internal")).body.photo!.id;
    const ask = await patch("LA", l.id, i, { drawer: "Sendable" });
    expect([ask.status, ((await ask.json()) as { error: string }).error]).toEqual([400, "confirm"]);
    expect((await rowsOf(l.upi)).find((r) => r.id === i)!.drawer).toBe("Internal");
    expect((await patch("LA", l.id, i, { drawer: "Sendable", confirmPublish: true })).status).toBe(
      200,
    );
    expect((await patch("LA", l.id, a, { drawer: "Internal" })).status).toBe(200);
    const rows = await rowsOf(l.upi);
    expect(rows.map((r) => [r.id, r.drawer, r.is_cover])).toEqual([
      [a, "Internal", false],
      [i, "Sendable", true],
    ]);
  });

  it("removes for good: both copies gone, the row marked, and every later read answers 404", async () => {
    const l = await listing(w.A, "LA");
    const a = (await upload("LA", l.id, "Sendable")).body.photo!.id;
    expect((await file("LA", l.id, a)).status).toBe(200);
    expect((await remove("LA", l.id, a)).status).toBe(200);
    const [row] = await rowsOf(l.upi);
    expect([row!.removed, row!.files]).toEqual([true, 0]);
    const by = await w.db.owner.query<{ removed_by: string }>(
      "select removed_by from unit_photos where id = $1",
      [a],
    );
    expect(by.rows[0]!.removed_by).toBe(w.id.LA);
    expect((await file("LA", l.id, a)).status).toBe(404);
    expect((await file("LA", l.id, a, w.A, "original")).status).toBe(404);
    expect((await list("LA", l.id)).body.photos).toEqual([]);
    expect((await remove("LA", l.id, a)).status).toBe(404);
  });

  it("gives an empty unit exactly one cover when three photos arrive at once", async () => {
    const l = await listing(w.A, "LA");
    await cookie("LA"); // signed in once before, so the three requests race only on the unit
    const all = await Promise.all([1, 2, 3].map(() => upload("LA", l.id, "Sendable")));
    expect(all.map((x) => x.status)).toEqual([201, 201, 201]);
    const rows = await rowsOf(l.upi);
    expect(
      rows.filter((r) => r.is_cover),
      "anh-can: hai ảnh bìa",
    ).toHaveLength(1);
    const seqs = await w.db.owner.query<{ n: string }>(
      "select count(distinct seq)::text as n from unit_photos where upi = $1",
      [l.upi],
    );
    expect(seqs.rows[0]!.n).toBe("3");
  });

  it("follows a pending unit to the catalog unit it is matched to ([CE chưa kiểm chứng] of the contract)", async () => {
    const p = (
      await w.db.owner.query<{ id: string }>(
        "insert into company_pending_units (company_id, raw_code) values ($1, 'P-9') returning id",
        [w.A],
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
    const a = (await upload("LA", id, "Sendable")).body.photo!.id;
    const target = units[next++]!;
    const key = (
      await w.db.owner.query<{ k: string }>(
        "select unit_key as k from catalog_units where upi = $1",
        [target],
      )
    ).rows[0]!.k;
    await withCompany(w.pool, { userId: w.id.TL, companyId: w.A }, (c) =>
      c.query("update company_pending_units set unit_key = $2, matched_at = now() where id = $1", [
        p,
        key,
      ]),
    );
    expect((await rowsOf(target)).map((r) => r.id)).toEqual([a]);
    expect((await list("LA", id)).body.photos.map((x) => x.id)).toEqual([a]);
  });
});

describe("anh-can quyen (E6, API side)", () => {
  type Persona = keyof typeof TABLE.personas;
  const PLAYS: Record<Persona, Person> = { A: "LA", B: "X", T: "TL", K: "BA", Q: "CA" };
  const ANSWERS = TABLE.answers as Record<string, Record<string, string>>;

  it("answers what each persona sees and may change, in every holding state, as the written table", async () => {
    const states: Record<string, () => Promise<{ id: string }>> = {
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
    let cells = 0;
    for (const [state, make] of Object.entries(states)) {
      const l = await make();
      await w.db.owner.query(
        `insert into unit_photos (company_id, upi, drawer, is_cover, mime, width, height, bytes, uploaded_by)
         select $1, u.upi, d, d = 'Sendable', 'image/jpeg', 10, 10, 3, $3
           from listing_units u, unnest(array['Sendable', 'Internal']) d where u.listing_id = $2`,
        [w.A, l.id, w.id.TL],
      );
      for (const p of Object.keys(TABLE.personas) as Persona[]) {
        const want = ANSWERS[state]![p]!;
        const got = await list(PLAYS[p], l.id);
        const b = got.body as unknown as {
          seesInternal: boolean;
          canChange: Record<string, boolean>;
          photos: { drawer: string }[];
        };
        const seen = [
          got.status === 200,
          b.photos.some((x) => x.drawer === "Internal"),
          b.canChange.Sendable,
          b.canChange.Internal,
        ];
        const bits = [want[0], want[1], want[2], want[3]].map((x) => x === "1");
        expect(seen, `anh-can-quyen (API): ${p} ${state}`).toEqual(bits);
        expect(b.seesInternal).toBe(bits[1]);
        cells += 1;
      }
    }
    expect(cells).toBe(20);
  }, 120_000);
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

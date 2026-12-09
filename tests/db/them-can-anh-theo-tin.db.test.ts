// Roadmap row 12 (them-can, AC-8) × row 15 (anh-va-san-sang-ban): a listing's photos belong to the listing, so they go
// with it when it moves off a pending unit onto a catalog unit (supervisor's decision of 20:40Z on row 12b, Task 9).
// The move and the photo reading go through the real route handlers, the identity door and withCompany under the API
// role, on this lane's Postgres. Fixtures are written as the owner; the two photos as their keeper, through the door.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { sampleCatalog } from "@/modules/catalog";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { postgresPhotoStore } from "@/modules/listings/photo-store";
import { createPhotoHandlers } from "@/modules/listings/photos-http";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3487";
const PENDING_CODE = "ZZ-15.08";
const FOLLOW_FAIL = "photos left behind on the old unit";

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function moveWorld(suffix: string) {
  const w = await world(`them_can_anh_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);
  const target = (
    await o.query<{ upi: string }>(`select upi from catalog_units order by unit_key limit 1`)
  ).rows[0]!;
  const pendingId = (
    await o.query<{ id: string }>(
      `insert into company_pending_units (company_id, raw_code, building_text, unit_text)
       values ($1, $2, '[Toà] ZZ', '15.08') returning id::text`,
      [w.A, PENDING_CODE],
    )
  ).rows[0]!.id;

  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-them-can-anh", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const listings = createListingsHandlers({ door, withCompany });
  const photos = createPhotoHandlers({ door, withCompany, store: postgresPhotoStore });
  const cookies = new Map<string, string>();
  const cookie = async (who: Person): Promise<string> => {
    const have = cookies.get(who);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== w.A)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: w.A }, c),
      );
    cookies.set(who, c);
    return c;
  };
  return { w, o, target, pendingId, listings, photos, cookie, door };
}

/** One photo as the photo server writes it (both byte copies, then the row), by its keeper through the door. */
async function writePhoto(
  e: Awaited<ReturnType<typeof moveWorld>>,
  listingId: string,
  tab: "Public" | "Private",
  cover: boolean,
): Promise<string> {
  const id = crypto.randomUUID();
  await withCompany(e.w.pool, { userId: e.w.id.LA, companyId: e.w.A }, async (c) => {
    for (const variant of ["full", "thumb"])
      await c.query(
        "insert into photo_bytes (company_id, photo_id, variant, bytes) values ($1, $2, $3, $4)",
        [e.w.A, id, variant, Buffer.from([1, 2, 3])],
      );
    await c.query(
      `insert into listing_photos (id, company_id, listing_id, permission, is_cover, mime_type, width, height,
                                   thumb_width, thumb_height, full_bytes, thumb_bytes, added_by)
       values ($1, $2, $3, $4, $5, 'image/webp', 2560, 1920, 480, 360, 3, 3, $6)`,
      [id, e.w.A, listingId, tab, cover, e.w.id.LA],
    );
  });
  return id;
}

describe("anh theo tin", () => {
  it("a listing's two photos follow it from a pending unit onto a catalog unit; the new unit's record shows them", async () => {
    const e = await moveWorld("gan");
    const added = await createAddListingHandlers({ door: e.door, withCompany }).add(
      req(
        `${ORIGIN}/api/v1/listings`,
        "POST",
        { unit: { pendingUnitId: e.pendingId }, listPrice: "4 tỷ" },
        await e.cookie("LA"),
      ),
    );
    expect(added.status).toBe(201);
    const { id } = (await added.json()) as { id: string };
    const cover = await writePhoto(e, id, "Public", true);
    const inside = await writePhoto(e, id, "Private", false);

    /** The photo ids the record of the listing open on `where` shows, read through the photo route. */
    const shownOn = async (where: { upi: string } | { pendingId: string }): Promise<string[]> => {
      const open = (
        "upi" in where
          ? await e.o.query<{ id: string }>(
              `select listing_id::text as id from listing_units where upi = $1 and open`,
              [where.upi],
            )
          : await e.o.query<{ id: string }>(
              `select listing_id::text as id from listing_pending_units where pending_unit_id = $1 and open`,
              [where.pendingId],
            )
      ).rows;
      if (open.length !== 1) return [];
      const res = await e.photos.list(
        req(
          `${ORIGIN}/api/v1/listings/${open[0]!.id}/photos`,
          "GET",
          undefined,
          await e.cookie("LA"),
        ),
        open[0]!.id,
      );
      expect(res.status).toBe(200);
      return ((await res.json()) as { photos: { id: string }[] }).photos.map((p) => p.id);
    };
    /** Throws unless the unit's record shows exactly the listing's two photos, the cover first. */
    const expectFollow = async (where: { upi: string } | { pendingId: string }) => {
      const shown = await shownOn(where);
      if (shown.join() !== [cover, inside].join())
        throw new Error(`${FOLLOW_FAIL}: ${shown.join()}`);
    };

    // Control before the move: the pending unit's record shows both photos.
    await expectFollow({ pendingId: e.pendingId });

    const moved = await e.listings.change(
      req(
        `${ORIGIN}/api/v1/listings/${id}`,
        "PATCH",
        { version: 1, change: { field: "unit", upi: e.target.upi } },
        await e.cookie("LA"),
      ),
      id,
    );
    expect(moved.status).toBe(200);

    // The listing keeps its photos, read by its own id, and the catalog unit's record shows them.
    expect(
      (
        await e.o.query<{ id: string }>(
          `select id::text from listing_photos where listing_id = $1 and removed_at is null order by is_cover desc`,
          [id],
        )
      ).rows.map((r) => r.id),
    ).toEqual([cover, inside]);
    await expectFollow({ upi: e.target.upi });

    // Break case: a reader that looks for the photos by the unit the listing left finds none, and the check says so.
    await expect(expectFollow({ pendingId: e.pendingId })).rejects.toThrow(FOLLOW_FAIL);
  }, 120_000);
});

// Claim a unit nobody keeps and change who keeps a unit, on this lane's Postgres (row 18d,
// _acceptance/nhan-can-va-doi-nguoi-giu/evals.yaml E1, E3, E5, E7, E8, E10; migration 054). Each `it` carries the name
// of its case. People are the world of the permission-table tests plus R, invited by the company admin and locked;
// units are added through the real add door and made «Chưa ai giữ» through app.change_list_agent (Hỏi-1). Every call of
// the product runs under the API role, through the door or through the real /api/v1 handlers with a signed-in cookie;
// the owner writes only what no door writes: the shared catalog, a closed status, and in a matrix the row an allowed
// call changed, put back before the next cell. The five break cases are in nhan-can-doi-nguoi-giu-pha.db.test.ts; the
// scene and the checks they share in nhan-can-doi-nguoi-giu-scene.ts.
import { afterEach, describe, expect, it, vi } from "vitest";

import { ACTIONS } from "@/generated/ontology";
import { actionVisibility } from "@/modules/identity";
import type { Role } from "@/generated/ontology";
import type { HistoryWriter } from "@/modules/listings/keeper";
import { claimOffered } from "@/modules/listings";
import { openDoor } from "@/modules/identity/action-door";
import { tokenFrom } from "@/modules/identity/http";
import { withCompany } from "@/modules/identity/with-company";
import { createPeopleHandlers } from "@/modules/messaging/people-http";

import { jpeg } from "../fixtures/anh/sinh-anh";

import { connect } from "./hop-thu-world";
import { DOORS, apiReq, dropWorlds } from "./khoa-ban-giao-scene";
import {
  NAME,
  PEOPLE,
  STATUS_OF,
  callApi,
  changeAs,
  changeDb,
  checkChanSuaThang,
  checkDoiTuBanCu,
  checkHaiNguoi,
  checkNhanCan,
  checkRecipients,
  claimDb,
  codeOf,
  dbToken,
  keeperEvents,
  keeperScene,
  lastSeq,
  restoreKeeper,
  run,
  snapshot,
  unitRow,
  addUnit,
  type KeeperScene,
  type Who,
} from "./nhan-can-doi-nguoi-giu-scene";

// The handlers import server doors; outside Next.js their "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

afterEach(dropWorlds);

const LONG = 240_000;

describe("row 18d: claim a unit and change its keeper (migration 054)", () => {
  it("nhan-can", async () => {
    const s = await keeperScene("giu_nhan");
    await checkNhanCan(s);
  });

  it(
    "hai-nguoi-cung-nhan",
    async () => {
      const s = await keeperScene("giu_hai");
      await checkHaiNguoi(s);
    },
    LONG,
  );

  it("doi-nguoi-giu", async () => {
    const s = await keeperScene("giu_doi");
    const { w, user } = s;
    const { Y, removed } = s.unit;
    const v = (await unitRow(w, Y)).version;
    const since = await lastSeq(w);
    expect(await callApi(s, "T", "change", Y, { from: user.P, to: user.Q })).toEqual({
      status: 200,
      body: { keeper: { userId: user.Q, name: NAME.Q } },
    });
    expect(await unitRow(w, Y)).toMatchObject({ keeper: user.Q, name: NAME.Q, version: v + 1 });
    // Hỏi-1: to «Chưa ai giữ», and from there to a list agent again.
    expect(await callApi(s, "T", "change", Y, { from: user.Q, to: null })).toEqual({
      status: 200,
      body: { keeper: null },
    });
    expect(await unitRow(w, Y)).toMatchObject({ keeper: null, name: null, version: v + 2 });
    expect(await callApi(s, "T", "change", Y, { from: null, to: user.Q })).toMatchObject({
      status: 200,
    });
    expect(await unitRow(w, Y)).toMatchObject({ keeper: user.Q, name: NAME.Q, version: v + 3 });
    expect((await keeperEvents(w, since, Y)).length).toBe(3);
    // Review Focus 3: the keeper chosen is the keeper now — ok, the version stays, no event.
    const same = await callApi(s, "T", "change", Y, { from: user.Q, to: user.Q });
    expect(same).toEqual({ status: 200, body: { keeper: { userId: user.Q, name: NAME.Q } } });
    expect(
      (await unitRow(w, Y)).version,
      "doi-nguoi-giu: chọn đúng người đang giữ tăng version",
    ).toBe(v + 3);
    expect(
      (await keeperEvents(w, since, Y)).length,
      "doi-nguoi-giu: chọn đúng người đang giữ ghi lịch sử",
    ).toBe(3);
    // Review Focus 1: a removed unit answers not-found and nothing changes.
    const before = await snapshot(w);
    expect(await callApi(s, "T", "change", removed, { from: user.P, to: user.Q })).toEqual({
      status: 404,
      body: { error: "not-found" },
    });
    expect(await changeDb(s, "T", removed, user.P, user.Q)).toBe("not-found");
    expect(await snapshot(w), "doi-nguoi-giu: căn đã xoá đổi dòng").toBe(before);
  });

  it("doi-tu-ban-cu", async () => {
    const s = await keeperScene("giu_ban_cu");
    await checkDoiTuBanCu(s);
  });

  it(
    "quyen-theo-nguoi-giu",
    async () => {
      const s = await keeperScene("giu_quyen");
      await keeperRights(s);
    },
    LONG,
  );

  it(
    "ai-lam-duoc",
    async () => {
      const s = await keeperScene("giu_ai");
      await checkRecipients(s);
      await whoMay(s);
    },
    LONG,
  );

  it("chan-sua-thang", async () => {
    const s = await keeperScene("giu_chan");
    await checkChanSuaThang(s);
  });

  // S4-r2 #4: 18c's matrix cell «đổi người giữ căn» now meets 18d's door, which refuses a removed person (removed means
  // locked) before the guard of 050 is reached. Here that guard is met for real: a direct update, which 054 lets through
  // for any role but the API's, naming a removed person is refused with 23503; naming a working one is written.
  it("chot-050-nguoi-giu", async () => {
    const s = await keeperScene("giu_050");
    const { w } = s;
    const company = (
      await w.db.owner.query<{ c: string }>("select company_id as c from listings where id = $1", [
        s.unit.X,
      ])
    ).rows[0]!.c;
    await w.db.owner.query(
      `update company_members
          set locked_at = coalesce(locked_at, now()), locked_by = coalesce(locked_by, $3),
              removed_at = now(), removed_by = $3
        where company_id = $1 and user_id = $2`,
      [company, s.user.R, s.user.Q],
    );
    const direct = async (user: string): Promise<string> => {
      try {
        await w.db.owner.query(
          "update listings set list_agent_user_id = $1, list_agent_full_name = '[Tên] Giữ' where id = $2",
          [user, s.unit.X],
        );
        return "ok";
      } catch (err) {
        return `${(err as { code?: string }).code ?? ""} ${(err as Error).message}`;
      }
    };
    expect(await direct(s.user.R), "chot-050-nguoi-giu: gán căn cho người đã gỡ").toBe(
      "23503 member-removed",
    );
    expect(await direct(s.user.Q), "chot-050-nguoi-giu: chốt chặn cả người đang làm").toBe("ok");
  });

  it("lich-su-nguoi-giu", async () => {
    const s = await keeperScene("giu_lich_su");
    const { w, user } = s;
    const { X, Y } = s.unit;
    // A history writer that fails half way: the whole call rolls back, keeper and history alike.
    const broken: HistoryWriter = async () => {
      throw new Error("bộ ghi lịch sử hỏng");
    };
    const before = await snapshot(w);
    const mark = await lastSeq(w);
    const failedClaim = await callApi(s, "P", "claim", X, undefined, s.http.claimWith(broken));
    const failedChange = await callApi(
      s,
      "T",
      "change",
      Y,
      { from: user.P, to: user.Q },
      s.http.changeWith(broken),
    );
    expect([failedClaim.status, failedChange.status]).toEqual([500, 500]);
    expect((await keeperEvents(w, mark)).length, "lich-su-nguoi-giu: lần hỏng để lại việc").toBe(0);
    expect(await snapshot(w), "lich-su-nguoi-giu: lần hỏng để lại việc").toBe(before);
    expect((await unitRow(w, X)).keeper).toBeNull();
    expect((await unitRow(w, Y)).keeper).toBe(user.P);

    // One event for each real change: who kept it, who keeps it now, and how — ids, never names (decision 0057).
    expect((await callApi(s, "P", "claim", X)).status).toBe(200);
    expect((await callApi(s, "T", "change", Y, { from: user.P, to: user.Q })).status).toBe(200);
    const onX = await keeperEvents(w, mark, X);
    const onY = await keeperEvents(w, mark, Y);
    expect(onX.map((e) => [e.change, e.actor_user_id])).toEqual([
      [{ from: null, to: user.P, via: "claim" }, user.P],
    ]);
    expect(onY.map((e) => [e.change, e.actor_user_id])).toEqual([
      [{ from: user.P, to: user.Q, via: "change" }, user.T],
    ]);
    // A taken claim and a changed change write nothing.
    const after = await lastSeq(w);
    expect((await callApi(s, "Q", "claim", X)).body.error).toBe("taken");
    expect((await callApi(s, "T", "change", Y, { from: user.P, to: user.P })).body.error).toBe(
      "changed",
    );
    expect(
      (await keeperEvents(w, after)).length,
      "lich-su-nguoi-giu: lần bị từ chối ghi việc",
    ).toBe(0);
    for (const e of await keeperEvents(w, 0))
      for (const who of ["P", "Q", "T"] as const)
        expect(e.text, `lich-su-nguoi-giu: việc mang tên ${who}`).not.toContain(NAME[who]);
  });

  it("hoan-tac-giu-can-da-doi", async () => {
    const s = await keeperScene("giu_hoan_tac");
    const { w, user, rUnits } = s;
    expect(rUnits).toHaveLength(3);
    for (const id of rUnits) expect((await unitRow(w, id)).keeper).toBe(user.R);
    // R is locked (the scene); T hands R's units to P with the 18a function.
    const handed = await run(s, "T", (c) =>
      c.query(
        "select status, handover_id, listings, contacts from app.member_hand_over($1, $2, $3)",
        [user.R, user.P, null],
      ),
    );
    const h = handed.rows[0] as { status: string; handover_id: string; listings: number };
    expect(h).toMatchObject({ status: "ok", listings: 3 });
    // T changes one of them by hand, to Q, through the door of this row.
    const [moved, ...rest] = rUnits as [string, ...string[]];
    expect((await callApi(s, "T", "change", moved, { from: user.P, to: user.Q })).status).toBe(200);
    const undone = await run(s, "T", (c) =>
      c.query(
        "select status, restored_listings, restored_contacts, kept from app.member_hand_over_undo($1)",
        [h.handover_id],
      ),
    );
    expect(undone.rows[0]).toMatchObject({ status: "ok", restored_listings: 2, kept: 1 });
    for (const id of rest) expect((await unitRow(w, id)).keeper).toBe(user.R);
    expect(
      (await unitRow(w, moved)).keeper,
      "hoan-tac-giu-can-da-doi: hoàn tác ghi đè căn đã đổi người giữ",
    ).toBe(user.Q);
  });

  it("cach-ly-nguoi-giu", async () => {
    const s = await keeperScene("giu_cach_ly");
    const { w, user } = s;
    // A unit of company B nobody keeps: B adds it there and, leading the team there, leaves it to nobody (Hỏi-1).
    const inB = await addUnit(s, "B");
    await changeAs(s, "B", inB, user.B, null);
    const before = await snapshot(w);
    expect(await callApi(s, "P", "claim", inB)).toEqual({
      status: 404,
      body: { error: "not-found" },
    });
    expect(await callApi(s, "T", "change", inB, { from: null, to: user.P })).toEqual({
      status: 404,
      body: { error: "not-found" },
    });
    expect(await claimDb(s, "P", inB)).toBe("not-found");
    expect(await changeDb(s, "T", inB, null, user.P)).toBe("not-found");
    // And the other way: B with a unit of A.
    expect(await claimDb(s, "B", s.unit.X)).toBe("not-found");
    expect(await changeDb(s, "B", s.unit.X, null, null)).toBe("not-found");
    expect(await snapshot(w), "cach-ly-nguoi-giu: một dòng ở sàn kia đổi").toBe(before);
    expect((await unitRow(w, inB)).keeper).toBeNull();
  });
});

// ---- quyen-theo-nguoi-giu (E7) ----

const ORIGIN = "http://127.0.0.1:3486";

/** The eleven actions «of mine» by the keeper of the unit, read from the permission table at run time. */
const keeperActions = () =>
  ACTIONS.filter(
    (a) =>
      a.status === "live" &&
      a.scope.ListAgent === "own" &&
      /\bunit one keeps|a listing the person keeps/.test(a.description) &&
      !(a.name in IN_A_CONVERSATION),
  ).map((a) => a.name);
/** Those that need a conversation with the owner too: a hand-over is measured where there is one. */
const IN_A_CONVERSATION: Record<string, string> = {
  attachUnitCard: "tests/db/the-can-anh-cua.db.test.ts",
  addPhotoFromConversation: "tests/db/the-can-anh-cua.db.test.ts",
  readOwnerReply: "tests/db/goi-y-tra-loi-ghi.db.test.ts",
  recordOwnerReply: "tests/db/goi-y-tra-loi-ghi.db.test.ts",
};

interface Ready {
  version: number;
  photo: string;
  owner: string;
  phone: string;
}

interface KeeperDoor {
  /** Readies Y for one call (as T, through a real door): the version, a photo or an owner the call needs. */
  ready?: (s: KeeperScene, seed: Seed) => Promise<Partial<Ready>>;
  api: (s: KeeperScene, who: Who, r: Partial<Ready>, seed: Seed) => Promise<string>;
  db: {
    sql: string;
    params: (s: KeeperScene, who: Who, r: Partial<Ready>, seed: Seed) => unknown[];
  };
}

interface Seed {
  privatePhoto: string;
  /** An owner of Y, and their number: whoever keeps Y may look them up on Zalo (row ZL-4). */
  asked: { contactId: string; phone: string };
  dbContact: string;
  nextPhone(): string;
}

// Written before the code: the outcome of each action at each layer, for the keeper (allowed) and for a list agent
// who does not keep Y (refused). API: the status, and the error code of a refusal; the API role: «rows» when the
// statement reaches Y's row, «0 rows» when the row rule hides it, or the SQLSTATE it raises. Two API cells are not a
// plain 403: the Private photos of a unit one does not keep are left out of the list (200 without them, row 15: their
// existence stays hidden), and removeListing is called with a version one past the row, so the keeper's call passes
// the keeper rule and stops at the version (409 conflict) instead of removing Y.
const WRITTEN: Record<string, { api: [string, string]; db: [string, string] }> = {
  recordOwnerCall: { api: ["200", "403 forbidden"], db: ["rows", "42501"] },
  activateListing: { api: ["200", "403 forbidden"], db: ["rows", "42501"] },
  addListingPhoto: { api: ["201", "403 forbidden"], db: ["rows", "42501"] },
  updateListingPhoto: { api: ["200", "403 forbidden"], db: ["rows", "0 rows"] },
  removeListingPhoto: { api: ["200", "403 forbidden"], db: ["rows", "0 rows"] },
  viewInternalPhotos: { api: ["200 +Private", "200 -Private"], db: ["rows", "0 rows"] },
  viewOwnerPhone: { api: ["200", "403 forbidden"], db: ["rows", "0 rows"] },
  addListingOwner: { api: ["201", "403 forbidden"], db: ["rows", "42501"] },
  removeListingOwner: { api: ["204", "403 forbidden"], db: ["rows", "0 rows"] },
  removeListing: { api: ["409 conflict", "403 forbidden"], db: ["rows", "0 rows"] },
  findOwnerOnZalo: { api: ["200", "403 forbidden"], db: ["rows", "0 rows"] },
};

/** The status of an answer, and the error code of a refusal. */
async function answerToken(res: Response): Promise<string> {
  if (res.status < 400) return String(res.status);
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  return `${res.status} ${body.error ?? ""}`;
}

/** One photo of Y uploaded through POST /api/v1/listings/[id]/photos. */
async function upload(s: KeeperScene, who: Who, tab: "Public" | "Private"): Promise<Response> {
  const f = new FormData();
  f.set("full", new Blob([jpeg(64, 48) as BlobPart], { type: "image/jpeg" }), "a.jpg");
  f.set("thumb", new Blob([jpeg(32, 24) as BlobPart], { type: "image/jpeg" }), "a.jpg");
  f.set("tab", tab);
  const { Y } = s.unit;
  return s.http.photos.add(
    new Request(`${ORIGIN}/api/v1/listings/${Y}/photos`, {
      method: "POST",
      headers: { cookie: await s.cookie(who) },
      body: f,
    }),
    Y,
  );
}

async function photoBy(s: KeeperScene, who: Who, tab: "Public" | "Private"): Promise<string> {
  const res = await upload(s, who, tab);
  if (res.status !== 201) throw new Error(`tải ảnh của ${who} trả ${res.status}`);
  return ((await res.json()) as { photo: { id: string } }).photo.id;
}

/** An owner of Y recorded through POST /api/v1/listings/[id]/owners. */
async function addOwner(s: KeeperScene, who: Who, phone: string): Promise<Response> {
  const { Y } = s.unit;
  return s.http.owners.add(
    apiReq(
      `/api/v1/listings/${Y}/owners`,
      "POST",
      { fullName: `[Tên] Chủ ${phone.slice(-2)}`, phone, contactType: "Seller" },
      await s.cookie(who),
    ),
    Y,
  );
}

async function ownerBy(s: KeeperScene, who: Who, phone: string) {
  const res = await addOwner(s, who, phone);
  if (res.status !== 201) throw new Error(`ghi chủ nhà của ${who} trả ${res.status}`);
  return ((await res.json()) as { owner: { id: string; contactId: string } }).owner;
}

/** Y in `status`, moved by T under the API role (company scope of updateListing and activateListing). */
async function statusOfY(s: KeeperScene, status: "Active" | "Hold"): Promise<number> {
  const { Y } = s.unit;
  if ((await unitRow(s.w, Y)).status !== status) {
    const r = await dbToken(
      s,
      "T",
      "update listings set standard_status = $2, version = version + 1 where id = $1",
      [Y, status],
      true,
    );
    if (r !== "rows") throw new Error(`đưa Y sang ${status} trả ${r}`);
  }
  return (await unitRow(s.w, Y)).version;
}

const patchY = async (s: KeeperScene, who: Who, body: unknown) =>
  s.http.listings.change(
    apiReq(`/api/v1/listings/${s.unit.Y}`, "PATCH", body, await s.cookie(who)),
    s.unit.Y,
  );

const photoPatch = async (s: KeeperScene, who: Who, photo: string, action: string) =>
  s.http.photos.change(
    new Request(`${ORIGIN}/api/v1/listing-photos/${photo}`, {
      method: "PATCH",
      headers: { "content-type": "application/json", cookie: await s.cookie(who) },
      body: JSON.stringify({ action }),
    }),
    photo,
  );

// The door of each action, written before the code. The API role's statement is the one of the 18a door list
// (khoa-ban-giao-scene DOORS) where that one names Y's row; the others are narrowed to Y here.
const KEEPER_DOORS: Record<string, KeeperDoor> = {
  recordOwnerCall: {
    ready: async (s) => ({ version: await statusOfY(s, "Active") }),
    api: async (s, who, r) =>
      answerToken(
        await patchY(s, who, {
          version: r.version,
          change: { field: "call", outcome: "NoAnswer" },
        }),
      ),
    db: {
      sql: DOORS["recordOwnerCall"]!.sql,
      params: (s, who) => [s.w.A, s.unit.Y, s.user[who]],
    },
  },
  activateListing: {
    ready: async (s) => ({ version: await statusOfY(s, "Hold") }),
    api: async (s, who, r) =>
      answerToken(
        await patchY(s, who, {
          version: r.version,
          change: { field: "standardStatus", standardStatus: "Active" },
        }),
      ),
    db: {
      sql: "update listings set standard_status = 'Active', version = version + 1 where id = $1",
      params: (s) => [s.unit.Y],
    },
  },
  addListingPhoto: {
    api: async (s, who) => answerToken(await upload(s, who, "Public")),
    db: {
      sql: DOORS["addListingPhoto"]!.sql,
      params: (s, who) => [s.w.A, s.unit.Y, s.user[who]],
    },
  },
  updateListingPhoto: {
    ready: async (s) => ({ photo: await photoBy(s, "T", "Public") }),
    api: async (s, who, r) => answerToken(await photoPatch(s, who, r.photo!, "cover")),
    db: { sql: DOORS["updateListingPhoto"]!.sql, params: (_s, _who, r) => [r.photo] },
  },
  removeListingPhoto: {
    ready: async (s) => ({ photo: await photoBy(s, "T", "Public") }),
    api: async (s, who, r) => answerToken(await photoPatch(s, who, r.photo!, "remove")),
    db: { sql: DOORS["removeListingPhoto"]!.sql, params: (_s, _who, r) => [r.photo] },
  },
  viewInternalPhotos: {
    api: async (s, who, _r, seed) => {
      const { Y } = s.unit;
      const res = await s.http.photos.list(
        apiReq(`/api/v1/listings/${Y}/photos`, "GET", undefined, await s.cookie(who)),
        Y,
      );
      if (res.status !== 200) return answerToken(res);
      const { photos } = (await res.json()) as { photos: { id: string }[] };
      return photos.some((p) => p.id === seed.privatePhoto) ? "200 +Private" : "200 -Private";
    },
    db: {
      sql: "select id from listing_photos where listing_id = $1 and permission = 'Private'",
      params: (s) => [s.unit.Y],
    },
  },
  viewOwnerPhone: {
    api: async (s, who) => {
      const { Y } = s.unit;
      return answerToken(
        await s.http.owners.list(
          apiReq(`/api/v1/listings/${Y}/owners`, "GET", undefined, await s.cookie(who)),
          Y,
        ),
      );
    },
    db: {
      sql: "select id from listing_owners where listing_id = $1 and removed_at is null",
      params: (s) => [s.unit.Y],
    },
  },
  addListingOwner: {
    ready: async (_s, seed) => ({ phone: seed.nextPhone() }),
    api: async (s, who, r) => answerToken(await addOwner(s, who, r.phone!)),
    db: {
      sql: `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
            values ($1, $2, $3, 'Seller', $4)`,
      params: (s, who, _r, seed) => [s.w.A, seed.dbContact, s.unit.Y, s.user[who]],
    },
  },
  removeListingOwner: {
    ready: async (s, seed) => ({ owner: (await ownerBy(s, "T", seed.nextPhone())).id }),
    api: async (s, who, r) => {
      const { Y } = s.unit;
      return answerToken(
        await s.http.owners.remove(
          apiReq(
            `/api/v1/listings/${Y}/owners/${r.owner}`,
            "DELETE",
            undefined,
            await s.cookie(who),
          ),
          Y,
          r.owner!,
        ),
      );
    },
    db: {
      sql: "update listing_owners set removed_at = now(), removed_by = $2 where id = $1 and removed_at is null",
      params: (s, who, r) => [r.owner, s.user[who]],
    },
  },
  removeListing: {
    ready: async (s) => ({ version: (await unitRow(s.w, s.unit.Y)).version }),
    api: async (s, who, r) =>
      answerToken(
        await s.http.remove(
          apiReq(
            `/api/v1/listings/${s.unit.Y}`,
            "DELETE",
            { version: r.version! + 1 },
            await s.cookie(who),
          ),
          s.unit.Y,
        ),
      ),
    db: { sql: DOORS["removeListing"]!.sql, params: (s) => [s.unit.Y] },
  },
  // Of those the action has, the two that start a lookup; reading what an earlier one said is measured by row ZL-4.
  findOwnerOnZalo: {
    api: async (s, who, _r, seed) =>
      answerToken(
        await createPeopleHandlers({
          door: (r, action) => openDoor(() => s.w.pool, tokenFrom(r), action),
          withCompany,
        }).lookContact(
          apiReq(
            "/api/v1/messaging/lookups/contact",
            "POST",
            { requestId: crypto.randomUUID(), contactId: seed.asked.contactId },
            await s.cookie(who),
          ),
        ),
      ),
    // The caller has the right number in hand, so that only who keeps the unit decides. It answers in words, never with an error.
    db: {
      sql: "select 1 from (select app.messaging_place_task($1::jsonb) as r offset 0) said where r ->> 'taskId' is not null",
      params: (s, who, _r, seed) => [
        JSON.stringify({
          kind: "find-user",
          requestId: crypto.randomUUID(),
          author: NAME[who],
          card: true,
          ...seed.asked,
        }),
      ],
    },
  },
};

const LAYERS = ["API", "vai API"] as const;

async function keeperRights(s: KeeperScene): Promise<void> {
  const { w, user } = s;
  const { Y } = s.unit;
  const names = keeperActions();
  console.info(
    `quyen-theo-nguoi-giu: ${names.length} thao tác theo người giữ căn: ${names.join(", ")}`,
  );
  expect(
    names.length,
    `quyen-theo-nguoi-giu: số thao tác «của tôi» theo người giữ căn là ${names.length}, không phải 11`,
  ).toBe(11);
  expect([...names].sort(), "quyen-theo-nguoi-giu: bảng viết trước khác ACTIONS").toEqual(
    Object.keys(KEEPER_DOORS).sort(),
  );

  // Seeds T writes through the real doors: a Private photo of Y, an owner of Y; one contact the API role links.
  await connect(w);
  let phone = 40;
  const askedPhone = "0900000038";
  const seed: Seed = {
    asked: { contactId: (await ownerBy(s, "T", askedPhone)).contactId, phone: askedPhone },
    privatePhoto: await photoBy(s, "T", "Private"),
    dbContact: (
      await w.db.owner.query<{ id: string }>(
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
         values ($1, '[Tên] Chủ 39', '{Seller}', '0900000039', '0900000039', $2) returning id`,
        [w.A, user.T],
      )
    ).rows[0]!.id,
    nextPhone: () => {
      phone += 1;
      return `09000000${phone}`;
    },
  };
  const yOwner = await ownerBy(s, "T", seed.nextPhone());
  const ownerMember = async () =>
    (
      await w.db.owner.query<{ m: string }>(
        "select owner_member as m from contacts where id = $1",
        [yOwner.contactId],
      )
    ).rows[0]!.m;
  const memberBefore = await ownerMember();

  const failures: string[] = [];
  let asserts = 0;
  const pass = async (phase: "trước" | "sau", keeper: Who, other: Who) => {
    for (const name of names) {
      const door = KEEPER_DOORS[name]!;
      for (const who of [keeper, other]) {
        const mine = who === keeper;
        for (const layer of LAYERS) {
          const r = (await door.ready?.(s, seed)) ?? {};
          const before = await snapshot(w);
          const got =
            layer === "API"
              ? await door.api(s, who, r, seed)
              : await dbToken(s, who, door.db.sql, door.db.params(s, who, r, seed));
          const want = WRITTEN[name]![layer === "API" ? "api" : "db"][mine ? 0 : 1];
          asserts += 1;
          if (got !== want)
            failures.push(
              !mine && phase === "sau"
                ? `quyen-theo-nguoi-giu: người giữ cũ vẫn được ${name} ở ${layer}`
                : `quyen-theo-nguoi-giu: ${phase} khi đổi, ${who} ${name} ở ${layer} trả «${got}», ghi trước «${want}»`,
            );
          if (!mine && (await snapshot(w)) !== before)
            failures.push(
              `quyen-theo-nguoi-giu: ${phase} khi đổi, lời từ chối ${name} của ${who} ở ${layer} đổi dòng`,
            );
        }
      }
    }
  };
  await pass("trước", "P", "Q");
  expect(await callApi(s, "T", "change", Y, { from: user.P, to: user.Q })).toMatchObject({
    status: 200,
  });
  await pass("sau", "Q", "P");
  console.info(`quyen-theo-nguoi-giu: ${names.length} thao tác, ${asserts} assert`);
  expect(asserts).toBe(2 * 2 * names.length * LAYERS.length);
  expect(asserts).toBe(88);
  expect(failures, failures.join("\n")).toEqual([]);
  // Hỏi-4: the owner contact stays with whoever is in charge of it; the keeper change does not move it.
  expect(await ownerMember(), "quyen-theo-nguoi-giu: liên hệ chủ nhà đổi người phụ trách").toBe(
    memberBefore,
  );
}

// ---- ai-lam-duoc (E8) ----

type Act = "claim" | "change";
type UnitName = "X" | "Y" | "Z";
/** [API code, API role code] of one cell. */
type Cell = readonly [string, string];
const row3 = (x: Cell, y: Cell, z: Cell) => ({ X: x, Y: y, Z: z });
const all3 = (c: Cell) => row3(c, c, c);
const NO: Cell = ["forbidden", "forbidden"];

// Written before the code: 7 people × 2 actions × 3 units (X nobody keeps, Y of P, Z sold and nobody keeps it), the
// code at the API and under the API role. The change sent: X from nobody to P, Y from P to Q, Z from nobody to Q.
// R signed in before the lock: the API hears the session without its company (401 unauthenticated); under the API role
// R's company is gone, so both functions answer forbidden. B leads a team and keeps units in B only: the doors open,
// a claim finds no such unit there, and the change stops at the recipient, who is no list agent of B.
const MATRIX: Record<Who, Record<Act, Record<UnitName, Cell>>> = {
  P: { claim: row3(["ok", "ok"], ["taken", "taken"], ["closed", "closed"]), change: all3(NO) },
  Q: { claim: row3(["ok", "ok"], ["taken", "taken"], ["closed", "closed"]), change: all3(NO) },
  R: {
    claim: all3(["unauthenticated", "forbidden"]),
    change: all3(["unauthenticated", "forbidden"]),
  },
  K: { claim: all3(NO), change: all3(NO) },
  T: { claim: all3(NO), change: row3(["ok", "ok"], ["ok", "ok"], ["closed", "closed"]) },
  S: { claim: all3(NO), change: all3(NO) },
  B: {
    claim: all3(["not-found", "not-found"]),
    change: row3(
      ["not-member", "not-member"],
      ["recipient-not-list-agent", "recipient-not-list-agent"],
      ["recipient-not-list-agent", "recipient-not-list-agent"],
    ),
  },
};

async function whoMay(s: KeeperScene): Promise<void> {
  const { w, user } = s;
  const ids: Record<UnitName, string> = { X: s.unit.X, Y: s.unit.Y, Z: s.unit.Z };
  const body: Record<UnitName, { from: string | null; to: string | null }> = {
    X: { from: null, to: user.P },
    Y: { from: user.P, to: user.Q },
    Z: { from: null, to: user.Q },
  };
  const keeperBefore: Record<UnitName, Who | null> = { X: null, Y: "P", Z: null };
  const failures: string[] = [];
  let cells = 0;
  for (const who of PEOPLE)
    for (const act of ["claim", "change"] as const)
      for (const u of ["X", "Y", "Z"] as const) {
        const [wantApi, wantDb] = MATRIX[who][act][u];
        const at = `ai-lam-duoc: ${who} ${act === "claim" ? "nhận" : "đổi người giữ"} ${u}`;
        const before = await snapshot(w);
        const res = await callApi(s, who, act, ids[u], act === "change" ? body[u] : undefined);
        cells += 1;
        if (codeOf(res) !== wantApi || res.status !== STATUS_OF[wantApi])
          failures.push(`${at} ở API: ${res.status} ${codeOf(res)}, ghi trước ${wantApi}`);
        if (wantApi === "ok") await restoreKeeper(s, ids[u], keeperBefore[u]);
        else if ((await snapshot(w)) !== before) failures.push(`${at} ở API: lời từ chối đổi dòng`);
        // An API call that went through leaves a new version and a history line; the database layer is measured from here.
        const beforeDb = await snapshot(w);
        const db =
          act === "claim"
            ? await claimDb(s, who, ids[u])
            : await changeDb(s, who, ids[u], body[u].from, body[u].to);
        cells += 1;
        if (db !== wantDb) failures.push(`${at} ở vai API: ${db}, ghi trước ${wantDb}`);
        if ((await snapshot(w)) !== beforeDb) failures.push(`${at} ở vai API: dòng đổi`);
      }
  console.info(`ai-lam-duoc: ${cells} ô (7 người × 2 việc × 3 căn × 2 lớp)`);
  expect(cells).toBe(84);
  expect(failures, failures.join("\n")).toEqual([]);

  // Hỏi-6: the leased unit and the withdrawn one are closed to both actions, as Z is.
  for (const id of [s.unit.leased, s.unit.withdrawn]) {
    const before = await snapshot(w);
    expect(await callApi(s, "P", "claim", id)).toEqual({ status: 409, body: { error: "closed" } });
    expect(await callApi(s, "T", "change", id, { from: null, to: user.Q })).toEqual({
      status: 409,
      body: { error: "closed" },
    });
    expect(await claimDb(s, "P", id)).toBe("closed");
    expect(await changeDb(s, "T", id, null, user.Q)).toBe("closed");
    expect(await snapshot(w), "ai-lam-duoc: căn đã đóng đổi dòng").toBe(before);
  }

  // B with X's id: 404 at both doors, not-found under the API role.
  const before = await snapshot(w);
  expect(await callApi(s, "B", "claim", s.unit.X)).toEqual({
    status: 404,
    body: { error: "not-found" },
  });
  expect(await callApi(s, "B", "change", s.unit.X, { from: null, to: null })).toEqual({
    status: 404,
    body: { error: "not-found" },
  });
  expect(await changeDb(s, "B", s.unit.X, null, null)).toBe("not-found");
  expect(await snapshot(w), "ai-lam-duoc: sàn khác đổi dòng").toBe(before);

  // Review Focus 2: the locked R claiming X.
  expect(await claimDb(s, "R", s.unit.X), "ai-lam-duoc: Đầu chủ đã khoá nhận được căn").toBe(
    "forbidden",
  );

  // The permission relation, through the function the API and the button set read (identity/permissions). The own
  // scope of claimListing is what the record's foot offers the claim on (claimOffered, the rule unkeptFoot applies), read
  // from the unit's row as the database keeps it, not worked out here (S4-r2 #9).
  const rolesOfP = (
    await w.db.owner.query<{ r: Role[] }>(
      "select roles as r from company_members where company_id = $1 and user_id = $2",
      [s.company.P, user.P],
    )
  ).rows[0]!.r;
  const shown = async (id: string) => {
    const row = await unitRow(w, id);
    return actionVisibility(
      rolesOfP,
      "claimListing",
      claimOffered(row.keeper !== null, row.status),
    );
  };
  expect(await shown(s.unit.X), "ai-lam-duoc: P không được nhận X chưa ai giữ").toBe("show");
  expect(await shown(s.unit.Y), "ai-lam-duoc: P được nhận Y mình đang giữ").toBe("hide");
  expect(await shown(s.unit.Xq), "ai-lam-duoc: P được nhận X' của Q").toBe("hide");
  expect(await claimDb(s, "P", s.unit.X)).toBe("ok");
  expect(await claimDb(s, "P", s.unit.Y)).toBe("taken");
  expect(await claimDb(s, "P", s.unit.Xq)).toBe("taken");

  // The permission table: both rows live in ACTIONS, and app.permissions holds exactly their cells.
  const cellsOf = (name: string) => {
    const a = ACTIONS.find((x) => x.name === name);
    expect(a?.status, `${name} live`).toBe("live");
    return Object.entries(a?.scope ?? {})
      .map(([role, scope]) => `${role}:${scope}`)
      .sort();
  };
  expect(cellsOf("claimListing")).toEqual(["ListAgent:own"]);
  expect(cellsOf("changeListAgent")).toEqual(["TeamLead:company"]);
  for (const name of ["claimListing", "changeListAgent"]) {
    const r = await w.db.owner.query<{ c: string }>(
      "select role || ':' || scope as c from app.permissions where action = $1 order by 1",
      [name],
    );
    expect(
      r.rows.map((x) => x.c),
      `ai-lam-duoc: app.permissions khác ACTIONS ở ${name}`,
    ).toEqual(cellsOf(name));
  }
}

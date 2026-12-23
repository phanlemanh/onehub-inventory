// Shared scene of the row 18d database tests (tests/db/nhan-can-doi-nguoi-giu.db.test.ts and its break cases in
// nhan-can-doi-nguoi-giu-pha.db.test.ts, _acceptance/nhan-can-va-doi-nguoi-giu/evals.yaml): the people of the contract
// on the world of the permission-table tests, units added through the real add door, the real /api/v1 handlers with a
// signed-in cookie, and the checks a break file turns red. The contract's letters map to the world's people:
// P = LA and Q = X (list agents of A), R = a third list agent of A invited by CA and then locked, K = BA (buyer agent),
// T = TL (team lead), S = CA (company admin), B = Y (company B only). Units: X nobody keeps (made so by T through
// app.change_list_agent, Hỏi-1), Y kept by P, Z sold, a leased unit and a withdrawn one (all three nobody keeps), X'
// kept by Q, a unit P removed, and three units R kept before the lock. Sample data only: [Tên], 0900 000 0xx.
import { expect } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import { captureSender } from "@/modules/identity/sender";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { createOwnersHandlers } from "@/modules/contacts/owners-http";
import { addListing } from "@/modules/listings/add-listing";
import { readInventory } from "@/modules/listings/inventory-read";
import {
  changeListAgent,
  claimListing,
  createChangeListAgentHandler,
  createClaimHandler,
  type HistoryWriter,
  type KeeperResult,
} from "@/modules/listings/keeper";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { postgresPhotoStore } from "@/modules/listings/photo-store";
import { createPhotoHandlers } from "@/modules/listings/photos-http";
import { createRemoveListingHandler } from "@/modules/listings/remove";

import { world, type World } from "./bang-quyen-world";
import { apiReq, lock, worlds } from "./khoa-ban-giao-scene";

export const PEOPLE = ["P", "Q", "R", "K", "T", "S", "B"] as const;
export type Who = (typeof PEOPLE)[number];

/** The name of each person in their company: what a keeper's name reads. */
export const NAME: Record<Who, string> = {
  P: "[Tên] P",
  Q: "[Tên] Q",
  R: "[Tên] R",
  K: "[Tên] K",
  T: "[Tên] T",
  S: "[Tên] S",
  B: "[Tên] B",
};

const R_EMAIL = "r@example.test";

type Handler = (req: Request, id: string) => Promise<Response>;

export interface KeeperScene {
  w: World;
  user: Record<Who, string>;
  company: Record<Who, string>;
  unit: {
    X: string;
    Y: string;
    Z: string;
    leased: string;
    withdrawn: string;
    Xq: string;
    removed: string;
  };
  /** The three units R kept before the lock. */
  rUnits: string[];
  /** A catalog unit no listing of the scene stands on yet. */
  nextUpi(): string;
  cookie(who: Who): Promise<string>;
  http: {
    claim: Handler;
    change: Handler;
    claimWith(record: HistoryWriter): Handler;
    changeWith(record: HistoryWriter): Handler;
    listings: ReturnType<typeof createListingsHandlers>;
    photos: ReturnType<typeof createPhotoHandlers>;
    owners: ReturnType<typeof createOwnersHandlers>;
    remove: Handler;
  };
}

/** Runs `fn` as `who` through the door and commits. */
export function run<T>(s: KeeperScene, who: Who, fn: (c: DbClient) => Promise<T>): Promise<T> {
  return withCompany(s.w.pool, { userId: s.user[who], companyId: s.company[who] }, fn);
}

class Rollback extends Error {}

/** Runs `fn` as `who` through the door, then rolls the transaction back. */
export async function peek<T>(
  s: KeeperScene,
  who: Who,
  fn: (c: DbClient) => Promise<T>,
): Promise<T> {
  let out: T | undefined;
  try {
    await run(s, who, async (c) => {
      out = await fn(c);
      throw new Rollback();
    });
  } catch (err) {
    if (!(err instanceof Rollback)) throw err;
  }
  return out as T;
}

/** A statement under the API role as `who`: its row count as «rows» or «0 rows», or the SQLSTATE it raised. */
export async function dbToken(
  s: KeeperScene,
  who: Who,
  sql: string,
  params: unknown[],
  commit = false,
): Promise<string> {
  try {
    const go = (c: DbClient) => c.query(sql, params);
    const r = commit ? await run(s, who, go) : await peek(s, who, go);
    return (r.rowCount ?? r.rows.length) > 0 ? "rows" : "0 rows";
  } catch (err) {
    return (err as { code?: string }).code ?? "error";
  }
}

/** The code of app.claim_listing as `who`, rolled back. */
export async function claimDb(s: KeeperScene, who: Who, id: string): Promise<string> {
  return peek(s, who, async (c) => {
    const r = await c.query("select code from app.claim_listing($1)", [id]);
    return String((r.rows[0] as { code: string }).code);
  });
}

/** The code of app.change_list_agent as `who`, rolled back. */
export async function changeDb(
  s: KeeperScene,
  who: Who,
  id: string,
  from: string | null,
  to: string | null,
): Promise<string> {
  return peek(s, who, async (c) => {
    const r = await c.query("select code from app.change_list_agent($1, $2, $3)", [id, from, to]);
    return String((r.rows[0] as { code: string }).code);
  });
}

export interface Answer {
  status: number;
  body: { error?: string; keeper?: { userId?: string; name: string } | null };
}

/** The HTTP status each code of the two doors answers with. */
export const STATUS_OF: Record<string, number> = {
  ok: 200,
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  taken: 409,
  changed: 409,
  closed: 409,
  "recipient-locked": 409,
  "recipient-not-list-agent": 409,
  "not-member": 409,
};

/** The code an answer of the two doors carries: «ok» for 200, else its error. */
export const codeOf = (a: Answer): string =>
  a.status === 200 ? "ok" : (a.body.error ?? `http-${a.status}`);

/** POST /api/v1/listings/[id]/claim or PATCH /api/v1/listings/[id]/list-agent as `who`, with a signed-in cookie. */
export async function callApi(
  s: KeeperScene,
  who: Who,
  door: "claim" | "change",
  id: string,
  body?: { from: string | null; to: string | null },
  handler?: Handler,
): Promise<Answer> {
  const cookie = await s.cookie(who);
  const res =
    door === "claim"
      ? await (handler ?? s.http.claim)(
          apiReq(`/api/v1/listings/${id}/claim`, "POST", undefined, cookie),
          id,
        )
      : await (handler ?? s.http.change)(
          apiReq(`/api/v1/listings/${id}/list-agent`, "PATCH", body, cookie),
          id,
        );
  return { status: res.status, body: (await res.json()) as Answer["body"] };
}

/** Everything a refused call may not change, read as the owner: units, their history, calls, photos, owners, people. */
export async function snapshot(w: World): Promise<string> {
  const r = await w.db.owner.query<{ d: string }>(
    `select md5(concat_ws('|',
       (select string_agg(row_to_json(t)::text, ',' order by t.id) from listings t),
       (select string_agg(row_to_json(t)::text, ',' order by t.id) from listing_events t),
       (select string_agg(row_to_json(t)::text, ',' order by t.id) from owner_calls t),
       (select string_agg(row_to_json(t)::text, ',' order by t.id) from listing_photos t),
       (select string_agg(row_to_json(t)::text, ',' order by t.id) from listing_owners t),
       (select string_agg(row_to_json(t)::text, ',' order by t.id) from contacts t),
       (select string_agg(row_to_json(t)::text, ',' order by t.company_id, t.user_id) from company_members t),
       (select count(*)::text from photo_bytes))) as d`,
  );
  return r.rows[0]!.d;
}

export interface UnitRow {
  keeper: string | null;
  name: string | null;
  version: number;
  status: string;
}

/** Who keeps a unit, under which name, its version and status, read as the owner. */
export async function unitRow(w: World, id: string): Promise<UnitRow> {
  const r = await w.db.owner.query<UnitRow>(
    `select list_agent_user_id as keeper, list_agent_full_name as name, version, standard_status as status
       from listings where id = $1`,
    [id],
  );
  return r.rows[0]!;
}

/** The last history seq of the database: events written after it are the ones a case made. */
export async function lastSeq(w: World): Promise<number> {
  const r = await w.db.owner.query<{ n: number }>(
    "select coalesce(max(seq), 0)::int as n from listing_events",
  );
  return r.rows[0]!.n;
}

export interface KeeperEventRow {
  listing_id: string;
  change: { from: string | null; to: string | null; via: string };
  actor_user_id: string;
  text: string;
}

/** KeeperChanged events written after `since`, of one unit or of every unit. */
export async function keeperEvents(
  w: World,
  since: number,
  listing?: string,
): Promise<KeeperEventRow[]> {
  const r = await w.db.owner.query<KeeperEventRow>(
    `select listing_id, change, actor_user_id, row_to_json(e)::text as text from listing_events e
      where kind = 'KeeperChanged' and seq > $1 and ($2::uuid is null or listing_id = $2)
      order by seq`,
    [since, listing ?? null],
  );
  return r.rows;
}

/** Adds a unit kept by `who` through the real add door (row 12), on a catalog unit of its own. */
export async function addUnit(s: KeeperScene, who: Who): Promise<string> {
  const upi = s.nextUpi();
  const out = await run(s, who, (c) =>
    addListing(
      c,
      { userId: s.user[who], companyId: s.company[who], scope: "own" },
      { unit: { upi }, listPrice: "4 tỷ" },
      () => crypto.randomUUID(),
    ),
  );
  if (out.kind !== "added") throw new Error(`thêm căn của ${who} trả ${out.kind}`);
  return out.id;
}

/** Changes who keeps `id` through keeper.ts as `who` (the team lead), committed; throws unless it answers ok. */
export async function changeAs(
  s: KeeperScene,
  who: Who,
  id: string,
  from: string | null,
  to: string | null,
): Promise<KeeperResult> {
  const r = await run(s, who, (c) => changeListAgent(c, { id, from, to }));
  if (r.code !== "ok") throw new Error(`đổi người giữ ${id} trả ${r.code}`);
  return r;
}

/** A unit nobody keeps: added by P, then T changes it to «Chưa ai giữ» (Hỏi-1), never a null keeper written by hand. */
export async function unkeptUnit(s: KeeperScene): Promise<string> {
  const id = await addUnit(s, "P");
  await changeAs(s, "T", id, s.user.P, null);
  return id;
}

/** A unit closed as the owner: sold (Closed) or withdrawn. The database holds no lease kind: a leased unit is Closed. */
async function close(w: World, id: string, how: "Closed" | "Withdrawn"): Promise<void> {
  if (how === "Closed")
    await w.db.owner.query(
      `update listings set standard_status = 'Closed', close_price = 3900000000, close_date = current_date,
              version = version + 1 where id = $1`,
      [id],
    );
  else
    await w.db.owner.query(
      `update listings set standard_status = 'Withdrawn', withdrawn_reason = 'owner_changed_mind',
              version = version + 1 where id = $1`,
      [id],
    );
}

/** A session cookie for `email` in `company`, through the real sign-in handlers of /api/v1/auth. */
async function signIn(w: World, email: string, company: string): Promise<string> {
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-nhan-can", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  await auth.requestCode(apiReq("/api/v1/auth/code", "POST", { email }));
  const otp = [...code.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const res = await auth.verifyCode(apiReq("/api/v1/auth/session", "POST", { email, code: otp }));
  if (!res.ok) throw new Error(`đăng nhập ${email} trả ${res.status}`);
  const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  const json = (await res.json()) as { company: { id: string } | null };
  if (json.company?.id !== company) {
    const chosen = await auth.chooseCompany(
      apiReq("/api/v1/auth/session/company", "PUT", { companyId: company }, cookie),
    );
    if (!chosen.ok) throw new Error(`chọn sàn của ${email} trả ${chosen.status}`);
  }
  return cookie;
}

/** The scene of row 18d on its own scratch database; `breakFile` replaces one piece of migration 054 (pha-thu). */
export async function keeperScene(suffix: string, breakFile?: string): Promise<KeeperScene> {
  const w = await world(suffix, breakFile);
  worlds.push(w);
  const o = w.db.owner;
  const catalog = sampleCatalog();
  for (const st of catalogLoadStatements(catalog)) await o.query(st.text, st.values);
  const upis = catalog.units.map((u) => u.upi);
  let next = 0;
  const nextUpi = () => {
    const upi = upis[next];
    next += 1;
    if (!upi) throw new Error("hết căn mẫu trong danh mục");
    return upi;
  };
  const named: [string, string, string][] = [
    [w.A, w.id.LA, NAME.P],
    [w.A, w.id.X, NAME.Q],
    [w.A, w.id.BA, NAME.K],
    [w.A, w.id.TL, NAME.T],
    [w.A, w.id.CA, NAME.S],
    [w.B, w.id.Y, NAME.B],
  ];
  for (const [c, u, n] of named)
    await o.query("update company_members set name = $3 where company_id = $1 and user_id = $2", [
      c,
      u,
      n,
    ]);
  // B leads a team and keeps units in B (as the 18a isolation case gives Y a team in B): the doors open for B, so the
  // functions themselves answer for a unit of A.
  await o.query(
    "update company_members set roles = '{ListAgent,TeamLead,CompanyAdmin}' where company_id = $1 and user_id = $2",
    [w.B, w.id.Y],
  );
  // R, invited by the company admin through the real writer.
  const invited = await withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, (c) =>
    c.query("select status, user_id from app.member_invite($1, $2, '{ListAgent}')", [
      R_EMAIL,
      NAME.R,
    ]),
  );
  const R = String((invited.rows[0] as { user_id: string }).user_id);
  const user: Record<Who, string> = {
    P: w.id.LA,
    Q: w.id.X,
    R,
    K: w.id.BA,
    T: w.id.TL,
    S: w.id.CA,
    B: w.id.Y,
  };
  const company: Record<Who, string> = {
    P: w.A,
    Q: w.A,
    R: w.A,
    K: w.A,
    T: w.A,
    S: w.A,
    B: w.B,
  };
  const email: Record<Who, string> = {
    P: w.email.LA,
    Q: w.email.X,
    R: R_EMAIL,
    K: w.email.BA,
    T: w.email.TL,
    S: w.email.CA,
    B: w.email.Y,
  };
  const cookies = new Map<Who, string>();
  const cookie = async (who: Who) => {
    const known = cookies.get(who);
    if (known) return known;
    const made = await signIn(w, email[who], company[who]);
    cookies.set(who, made);
    return made;
  };
  const door = (r: Request, action: Parameters<typeof openDoor>[2]) =>
    openDoor(() => w.pool, tokenFrom(r), action);
  const deps = { door, withCompany };
  const s: KeeperScene = {
    w,
    user,
    company,
    unit: { X: "", Y: "", Z: "", leased: "", withdrawn: "", Xq: "", removed: "" },
    rUnits: [],
    nextUpi,
    cookie,
    http: {
      claim: createClaimHandler(deps),
      change: createChangeListAgentHandler(deps),
      claimWith: (record) => createClaimHandler(deps, record),
      changeWith: (record) => createChangeListAgentHandler(deps, record),
      listings: createListingsHandlers(deps),
      photos: createPhotoHandlers({ ...deps, store: postgresPhotoStore }),
      owners: createOwnersHandlers(deps),
      remove: createRemoveListingHandler(deps),
    },
  };
  const X = await unkeptUnit(s);
  const Y = await addUnit(s, "P");
  const Z = await unkeptUnit(s);
  await close(w, Z, "Closed");
  const leased = await unkeptUnit(s);
  await close(w, leased, "Closed");
  const withdrawn = await unkeptUnit(s);
  await close(w, withdrawn, "Withdrawn");
  const Xq = await addUnit(s, "Q");
  const removed = await addUnit(s, "P");
  const gone = await run(s, "P", (c) =>
    c.query(
      "select code from app.remove_listing($1, (select version from listings where id = $1))",
      [removed],
    ),
  );
  if ((gone.rows[0] as { code: string }).code !== "ok") throw new Error("xoá căn thử không được");
  s.unit = { X, Y, Z, leased, withdrawn, Xq, removed };
  for (let i = 0; i < 3; i += 1) s.rUnits.push(await addUnit(s, "R"));
  // R signs in before the lock: the page R still holds open after it.
  await cookie("R");
  const locked = await lock(w, "CA", R);
  if (locked !== "ok") throw new Error(`khoá R trả ${locked}`);
  return s;
}

/** The unit back to `keeper` as the owner, after an allowed call of a matrix: the next cell starts from the same row. */
export async function restoreKeeper(s: KeeperScene, id: string, keeper: Who | null): Promise<void> {
  await s.w.db.owner.query(
    "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
    [id, keeper ? s.user[keeper] : null, keeper ? NAME[keeper] : null],
  );
}

// ---- The checks a break file turns red (tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts) ----

/** E1, case nhan-can: P claims X through POST /api/v1/listings/[id]/claim; nobody claims over a keeper. */
export async function checkNhanCan(s: KeeperScene): Promise<void> {
  const { w, user } = s;
  const { X, removed } = s.unit;
  const before = await unitRow(w, X);
  expect(before.keeper, "đối chứng: trước lời gọi X không có người giữ").toBeNull();
  const res = await callApi(s, "P", "claim", X);
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ keeper: { userId: user.P, name: NAME.P } });
  expect(await unitRow(w, X)).toEqual({
    keeper: user.P,
    name: NAME.P,
    version: before.version + 1,
    status: before.status,
  });
  // The one read behind Bảng hàng and the unit's record.
  const inventory = await run(s, "P", (c) => readInventory(c, user.P));
  expect(inventory.current.find((l) => l.id === X)?.listAgentKey).toBe(user.P);

  const held = await snapshot(w);
  const over = await callApi(s, "Q", "claim", X);
  expect(codeOf(over), "nhan-can: nhận đè căn đã có người giữ").toBe("taken");
  expect(await snapshot(w), "nhan-can: nhận đè căn đã có người giữ").toBe(held);
  expect(over).toEqual({ status: 409, body: { error: "taken", keeper: { name: NAME.P } } });

  // Review Focus 1: a removed unit answers not-found and nothing changes.
  const kept = await snapshot(w);
  const gone = await callApi(s, "P", "claim", removed);
  expect(gone).toEqual({ status: 404, body: { error: "not-found" } });
  expect(await claimDb(s, "P", removed)).toBe("not-found");
  expect(await snapshot(w), "nhan-can: căn đã xoá đổi dòng").toBe(kept);
}

/** Polls the server until a backend of this database waits on a lock; false after `ms`. */
async function lockWaitSeen(w: World, ms = 10_000): Promise<boolean> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    const r = await w.db.owner.query<{ n: number }>(
      `select count(*)::int as n from pg_stat_activity
        where datname = current_database() and wait_event_type = 'Lock' and pid <> pg_backend_pid()`,
    );
    if (r.rows[0]!.n > 0) return true;
    await new Promise((done) => setTimeout(done, 20));
  }
  return false;
}

/**
 * One round of two claims on `id`: `first` claims and keeps its transaction open; `second` claims while it is open
 * (and waits on the row), then `first` commits.
 */
async function race(
  s: KeeperScene,
  id: string,
  first: Who,
  second: Who,
): Promise<[KeeperResult, KeeperResult, boolean]> {
  let release = () => {};
  const gate = new Promise<void>((done) => (release = done));
  let claimed = () => {};
  const firstClaimed = new Promise<void>((done) => (claimed = done));
  const a = run(s, first, async (c) => {
    const r = await claimListing(c, id);
    claimed();
    await gate;
    return r;
  });
  void a.then(claimed, claimed);
  await firstClaimed;
  const b = run(s, second, (c) => claimListing(c, id));
  const waited = await lockWaitSeen(s.w);
  release();
  const [ra, rb] = await Promise.all([a, b]);
  return [ra, rb, waited];
}

/** E3, case hai-nguoi-cung-nhan: 20 rounds on 20 units nobody keeps, P and Q in turn first. */
export async function checkHaiNguoi(s: KeeperScene, rounds = 20): Promise<void> {
  const { w, user } = s;
  const ids: string[] = [];
  for (let i = 0; i < rounds; i += 1) ids.push(await unkeptUnit(s));
  const since = await lastSeq(w);
  for (const [i, id] of ids.entries()) {
    const [first, second]: [Who, Who] = i % 2 === 0 ? ["P", "Q"] : ["Q", "P"];
    const [a, b, waited] = await race(s, id, first, second);
    const oks = [a, b].filter((r) => r.code === "ok").length;
    expect(oks, "hai-nguoi-cung-nhan: hai người cùng thành người giữ").toBe(1);
    // The second claim really ran while the first was open: it waited on the row.
    expect(waited, `vòng ${i + 1}: người đến sau không chờ dòng`).toBe(true);
    expect(a, `vòng ${i + 1}: người đến trước`).toEqual({ code: "ok", keeperName: NAME[first] });
    expect(b, `vòng ${i + 1}: người đến sau`).toEqual({ code: "taken", keeperName: NAME[first] });
    expect((await unitRow(w, id)).keeper).toBe(user[first]);
    expect((await keeperEvents(w, since, id)).length, `vòng ${i + 1}: số việc KeeperChanged`).toBe(
      1,
    );
  }
  // A unit P keeps: Q's claim is taken and changes nothing.
  const before = await snapshot(w);
  expect(await callApi(s, "Q", "claim", s.unit.Y)).toEqual({
    status: 409,
    body: { error: "taken", keeper: { name: NAME.P } },
  });
  expect(await snapshot(w), "hai-nguoi-cung-nhan: nhận căn đã có người giữ đổi dòng").toBe(before);
}

/** E5, case doi-tu-ban-cu: a box opened before the keeper changed never overwrites the new keeper. */
export async function checkDoiTuBanCu(s: KeeperScene): Promise<void> {
  const { w, user } = s;
  const { Y } = s.unit;
  expect(await callApi(s, "T", "change", Y, { from: user.P, to: user.Q })).toMatchObject({
    status: 200,
  });
  const before = await snapshot(w);
  const stale = await callApi(s, "T", "change", Y, { from: user.P, to: user.P });
  expect(codeOf(stale), "doi-tu-ban-cu: bản cũ ghi đè người giữ mới").toBe("changed");
  expect(await snapshot(w), "doi-tu-ban-cu: bản cũ ghi đè người giữ mới").toBe(before);
  expect(stale).toEqual({ status: 409, body: { error: "changed", keeper: { name: NAME.Q } } });
  // A price change between the read and the call does not break it: the condition is the keeper, not the version.
  const { version } = await unitRow(w, Y);
  const price = await s.http.listings.change(
    apiReq(
      `/api/v1/listings/${Y}`,
      "PATCH",
      { version, change: { field: "listPrice", listPrice: 4_100_000_000 } },
      await s.cookie("K"),
    ),
    Y,
  );
  expect(price.status, "đối chứng: sửa giá giữa hai lời gọi").toBe(200);
  expect(await callApi(s, "T", "change", Y, { from: user.Q, to: user.P })).toEqual({
    status: 200,
    body: { keeper: { userId: user.P, name: NAME.P } },
  });
  expect((await unitRow(w, Y)).keeper).toBe(user.P);
}

/** E8, case chan-sua-thang: the API role cannot write the keeper columns, even with updateListing company-wide. */
export async function checkChanSuaThang(s: KeeperScene): Promise<void> {
  const { w, user } = s;
  const { Y } = s.unit;
  const scope = await peek(s, "K", async (c) => {
    const r = await c.query("select app.allowed('updateListing') as s");
    return (r.rows[0] as { s: string | null }).s;
  });
  expect(scope, "đối chứng: Đầu khách sửa căn toàn sàn").toBe("company");
  const direct =
    "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1";
  const before = await snapshot(w);
  const r = await dbToken(s, "K", direct, [Y, user.Q, NAME.Q], true);
  expect(r, "chan-sua-thang: vai API đổi thẳng được người giữ").toBe("42501");
  expect(await snapshot(w), "chan-sua-thang: vai API đổi thẳng được người giữ").toBe(before);
  // Control: the same person changes the price in the same way.
  const price = await dbToken(
    s,
    "K",
    "update listings set list_price = list_price + 1000000, version = version + 1 where id = $1",
    [Y],
    true,
  );
  expect(price, "đối chứng: cùng phiên sửa giá được").toBe("rows");
  // The narrow scope chosen (design.md «Chặn sửa thẳng»): the table owner, who runs the migrations, still can.
  const owner = await w.db.owner.query(direct, [Y, user.Q, NAME.Q]);
  expect(owner.rowCount, "phạm vi hẹp: chủ bảng vẫn đổi được").toBe(1);
  expect((await unitRow(w, Y)).keeper).toBe(user.Q);
}

/** E8, the recipients of a change: a locked person, a person who is no list agent, a person of company B. */
export async function checkRecipients(s: KeeperScene): Promise<void> {
  const { w, user } = s;
  const { Y } = s.unit;
  const cases: [Who, string, string][] = [
    ["R", "recipient-locked", "ai-lam-duoc: đổi được cho người đã khoá"],
    ["K", "recipient-not-list-agent", "ai-lam-duoc: đổi được cho người không phải Đầu chủ"],
    ["B", "not-member", "ai-lam-duoc: đổi được cho người sàn khác"],
  ];
  for (const [to, want, label] of cases) {
    const before = await snapshot(w);
    const res = await callApi(s, "T", "change", Y, { from: user.P, to: user[to] });
    expect(codeOf(res), label).toBe(want);
    expect(await snapshot(w), label).toBe(before);
    expect(res).toEqual({ status: 409, body: { error: want } });
    expect(await changeDb(s, "T", Y, user.P, user[to]), `${label} (vai API)`).toBe(want);
  }
}

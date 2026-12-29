// Shared scene and cases of the row 18c database tests (tests/db/go-thanh-vien.db.test.ts and
// go-thanh-vien-pha.db.test.ts, _acceptance/go-thanh-vien/evals.yaml E1, E3, E5, E6, E8, E10, E12, E13; migration 050).
// Each case is one function: the main file runs it as written, the break file runs it on a database where one piece of
// migration 050 is taken away (tests/db/pha-thu/pha-thu-*.sql) and expects it red with its pinned message.
//
// People come from the world of the permission-table tests (bang-quyen-world) or are invited through
// app.member_invite; units and contacts are added by their keeper through the row rules (the add doors), a unit is
// removed through app.remove_listing (row 18b) and a contact through the remove door of 18a's door list; lock, handover
// and removal go through app.member_lock, app.member_hand_over and app.member_remove, or their HTTP handlers. The owner
// writes only what no door writes: the names in A (as 18a), and the import runs the import door of go-dong-ban-giao
// writes a batch for.
import { expect } from "vitest";

import { LABELS } from "@/generated/labels";
import { openDoor } from "@/modules/identity/action-door";
import { createAdminLogHandlers } from "@/modules/identity/admin-log-http";
import { tokenFrom } from "@/modules/identity/http";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { listingUnitCodes } from "@/modules/listings/unit-codes";

import { asPerson, liveRows, world, type Person, type World } from "./bang-quyen-world";
import {
  DOORS,
  TABLES,
  api,
  apiReq,
  as,
  doorsOfLA,
  handOver,
  held,
  lock,
  scene,
  sessionOf,
  signIn,
  snapshot,
  status,
  undo,
  unlock,
  worlds,
  type Scene,
} from "./khoa-ban-giao-scene";

export { dropWorlds } from "./khoa-ban-giao-scene";

const LA_NAME = "[Tên] LA";

/** Runs `sql` as the member `userId` in `company` through the door and commits (for people invited in a case). */
export function asUser(
  w: World,
  userId: string,
  company: string,
  sql: string,
  params: unknown[] = [],
) {
  return withCompany(w.pool, { userId, companyId: company }, (c) => c.query(sql, params));
}

/** app.member_remove called as `who` in `company`. */
export const remove = (w: World, who: Person, company: string, target: string) =>
  status(w, who, company, "select app.member_remove($1) as s", [target]);

/** The status a call answers, or the error it raised: a break that makes a call throw still reads as a wrong answer. */
export const answer = (p: Promise<string>): Promise<string> =>
  p.catch((err: unknown) => `lỗi: ${(err as Error).message}`);

export interface GoScene {
  w: World;
  /** The two open units LA keeps. */
  listings: string[];
  /** The one open contact LA is in charge of. */
  contacts: string[];
  /** The unit LA kept when it was removed (row 18b), and the contact LA was in charge of when it was removed. */
  removedListing: string;
  removedContact: string;
}

/** The scene of 18a's handover and undo helpers, which read only its world. */
const bare = (w: World): Scene => ({
  w,
  listings: [],
  contacts: [],
  unitKey: "",
  photo: "",
  run: "",
  talk: "",
  unknown: "",
  sent: "",
  pictured: "",
  reply: "",
});

let phone = 0;
/** A number of the test plan's range, new for each contact a case adds. */
export const nextPhone = () => `09000000${String(10 + (phone++ % 90)).padStart(2, "0")}`;

/** Adds a unit kept by `keeper` through the add door, as the member `by`. */
export async function addListing(w: World, by: string, keeper: string, name: string) {
  const id = crypto.randomUUID();
  await asUser(
    w,
    by,
    w.A,
    `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
     values ($1, $2, 'Incomplete', 3000000000, $3, $4)`,
    [id, w.A, keeper, name],
  );
  return id;
}

/** Adds a contact through the add door, as the member `by`; its owner is `by` (contact_owner_member_default, 028). */
export async function addContact(w: World, by: string, name: string) {
  const p = nextPhone();
  const r = await asUser(
    w,
    by,
    w.A,
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
     values ($1, $2, '{Buyer}', $3, $3, $4) returning id`,
    [w.A, name, p, by],
  );
  return (r.rows[0] as { id: string }).id;
}

/** Removes a unit through the door of row 18b, as the member `by`. */
export async function removeListing(w: World, by: string, id: string) {
  const r = await asUser(
    w,
    by,
    w.A,
    "select code from app.remove_listing($1, (select version from listings where id = $1))",
    [id],
  );
  expect((r.rows[0] as { code: string }).code, "đối chứng: xoá căn qua cửa xoá căn").toBe("ok");
}

/** Removes a contact through its remove door (18a's door list), as the member `by`. */
export async function removeContact(w: World, by: string, id: string) {
  const r = await asUser(
    w,
    by,
    w.A,
    "update contacts set version = version + 1, removed_at = now(), removed_by = $2 where id = $1",
    [id, by],
  );
  expect(r.rowCount, "đối chứng: gỡ liên hệ qua cửa gỡ liên hệ").toBe(1);
}

/** Invites a new person to A through app.member_invite, as CA. */
export async function invite(w: World, email: string, name: string, roles: string) {
  const r = await as(w, "CA", w.A, "select status, user_id from app.member_invite($1, $2, $3)", [
    email,
    name,
    roles,
  ]);
  const row = r.rows[0] as { status: string; user_id: string };
  expect(row.status, `đối chứng: mời ${email}`).toBe("ok");
  return row.user_id;
}

/**
 * A with the list agent LA («[Tên] LA») keeping two open units and one removed unit, and in charge of one open
 * contact and one removed contact. Receivers carry names of their own in A, as in 18a: X («[Tên A]», a list agent) and
 * BA («[Tên B]»).
 */
export async function goScene(suffix: string, breakFile?: string): Promise<GoScene> {
  const w = await world(suffix, breakFile);
  worlds.push(w);
  const o = w.db.owner;
  for (const [who, name] of [
    ["X", "[Tên A]"],
    ["BA", "[Tên B]"],
    ["LA", LA_NAME],
  ] as const)
    await o.query("update company_members set name = $3 where company_id = $1 and user_id = $2", [
      w.A,
      w.id[who],
      name,
    ]);
  const all: string[] = [];
  for (let i = 0; i < 3; i += 1) all.push(await addListing(w, w.id.LA, w.id.LA, LA_NAME));
  const contacts = [
    await addContact(w, w.id.LA, "[Tên] Khách 1"),
    await addContact(w, w.id.LA, "[Tên] Khách 2"),
  ];
  await removeListing(w, w.id.LA, all[2]!);
  await removeContact(w, w.id.LA, contacts[1]!);
  return {
    w,
    listings: all.slice(0, 2),
    contacts: contacts.slice(0, 1),
    removedListing: all[2]!,
    removedContact: contacts[1]!,
  };
}

/** Lock LA as CA and hand everything over as TL; the handover's id. */
export async function lockAndHandOver(s: GoScene, contactsTo: Person = "BA"): Promise<string> {
  const { w } = s;
  expect(await lock(w, "CA", w.id.LA), "đối chứng: khoá").toBe("ok");
  const h = await handOver(bare(w), "TL", w.A, w.id.LA, w.id.X, w.id[contactsTo]);
  expect(h.status, "đối chứng: bàn giao").toBe("ok");
  return h.handover_id!;
}

/** One member row of A, read as the owner. */
export async function memberRow(w: World, user: string, company = w.A) {
  const r = await w.db.owner.query<{
    name: string;
    roles: string[];
    locked_at: Date | null;
    locked_by: string | null;
    removed_at: Date | null;
    removed_by: string | null;
    invited_by: string | null;
    invited_at: Date | null;
  }>(
    `select name, roles, locked_at, locked_by, removed_at, removed_by, invited_by, invited_at
       from company_members where company_id = $1 and user_id = $2`,
    [company, user],
  );
  return r.rows[0];
}

/** Every row a removal could touch: members, units, contacts, handovers and their items, the admin log. */
export async function goSnapshot(w: World): Promise<string> {
  const r = await w.db.owner.query<{ v: string }>(
    `select jsonb_build_object(
       'm', (select jsonb_agg(jsonb_build_array(company_id, user_id, name, roles, locked_at, locked_by, removed_at,
                                                removed_by, invited_by, invited_at) order by company_id, user_id)
               from company_members),
       'l', (select jsonb_agg(jsonb_build_array(id, list_agent_user_id, list_agent_full_name, version, removed_at)
                              order by id) from listings),
       'c', (select jsonb_agg(jsonb_build_array(id, owner_member, version, removed_at) order by id) from contacts),
       'h', (select jsonb_agg(jsonb_build_array(id, undone_at) order by id) from member_handovers),
       'i', (select jsonb_agg(jsonb_build_array(id, undo_result) order by id) from member_handover_items),
       'e', (select count(*) from admin_events))::text as v`,
  );
  return r.rows[0]!.v;
}

export const lastEvent = async (w: World) =>
  (await w.db.owner.query<{ n: number }>("select coalesce(max(id), 0)::int as n from admin_events"))
    .rows[0]!.n;

export async function eventsSince(w: World, id: number) {
  return (
    await w.db.owner.query<{
      id: number;
      at: Date;
      kind: string;
      actor: string;
      actor_roles: string[];
      subject_user: string;
    }>(
      `select id::int as id, at, kind, actor, actor_roles, subject_user from admin_events
        where company_id = $1 and id > $2 order by id`,
      [w.A, id],
    )
  ).rows;
}

/** Open units kept by and open contacts in charge of `user` in A (removed ones are history). */
export async function heldOpen(w: World, user: string) {
  const r = await w.db.owner.query<{ l: number; c: number }>(
    `select (select count(*)::int from listings
              where company_id = $1 and list_agent_user_id = $2 and removed_at is null) as l,
            (select count(*)::int from contacts
              where company_id = $1 and owner_member = $2 and removed_at is null and merged_into is null) as c`,
    [w.A, user],
  );
  return r.rows[0]!;
}

/** The pickers that name a member of A: handover receivers, keepers of an import, contact owners — read as TL. */
export async function pickers(w: World) {
  const read = async (sql: string) =>
    (await as(w, "TL", w.A, sql)).rows.map((r) => (r as { user_id: string }).user_id);
  return {
    "người nhận bàn giao": await read("select user_id from app.handover_recipients()"),
    "người giữ căn (nạp tệp, thêm căn)": await read("select user_id from app.import_list_agents()"),
    "người phụ trách khách": await read("select user_id from app.contact_members()"),
  };
}

// ---- go-ghi-dong (E1, AC-1)

export async function goGhiDong(suffix: string, breakFile?: string): Promise<void> {
  const s = await goScene(suffix, breakFile);
  const { w } = s;
  await lockAndHandOver(s);
  const before = await memberRow(w, w.id.LA);
  expect(before?.removed_at, "đối chứng: dòng chưa gỡ").toBeNull();
  const { signInAs, members } = api(w);
  const cookie = await signInAs("CA", w.A);
  const ids = async () =>
    (
      (await (await members.list(apiReq("/api/v1/members", "GET", undefined, cookie))).json()) as {
        members: { userId: string }[];
      }
    ).members.map((m) => m.userId);
  const listed = await ids();
  expect(listed, "đối chứng: dòng có trong danh sách trước khi gỡ").toContain(w.id.LA);

  const res = await members.remove(
    apiReq(`/api/v1/members/${w.id.LA}/remove`, "POST", {}, cookie),
    w.id.LA,
  );
  expect(res.status).toBe(200);
  const after = await memberRow(w, w.id.LA);
  expect(after, "go-ghi-dong: dòng thành viên không còn").toBeDefined();
  expect(after!.removed_at, "go-ghi-dong: gỡ không ghi vào dòng thành viên").not.toBeNull();
  expect(Date.now() - after!.removed_at!.getTime()).toBeLessThan(60_000);
  expect(after!.removed_by).toBe(w.id.CA);
  expect([after!.roles, after!.name]).toEqual([before!.roles, before!.name]);

  const now = await ids();
  expect(now, "go-ghi-dong: dòng người đã gỡ còn trên danh sách").not.toContain(w.id.LA);
  expect(now).toHaveLength(listed.length - 1);
  // History keeps the name: the unit LA kept when it was removed, and the handover from LA.
  const kept = await w.db.owner.query<{ k: string; n: string }>(
    "select list_agent_user_id as k, list_agent_full_name as n from listings where id = $1",
    [s.removedListing],
  );
  expect(kept.rows[0]).toEqual({ k: w.id.LA, n: LA_NAME });
  const from = await w.db.owner.query<{ n: number }>(
    "select count(*)::int as n from member_handovers where company_id = $1 and from_user = $2",
    [w.A, w.id.LA],
  );
  expect(from.rows[0]!.n).toBe(1);
}

// ---- go-dong-moi-cua (E3, AC-2): LA belongs to A and B, with a session on A, and is removed from A.

/** The door list of 18a, read for the removed person: its messages carry this row's case name. */
async function doorsOfRemoved(s: Scene): Promise<{ failures: string[]; asserts: number }> {
  const r = await doorsOfLA(s, false);
  return {
    asserts: r.asserts,
    failures: r.failures.map((f) =>
      f.replace("nguoi-khoa-bi-chan-moi-cua: người bị khoá", "go-dong-moi-cua: người đã gỡ"),
    ),
  };
}

export async function goDongMoiCua(suffix: string, breakFile?: string): Promise<void> {
  const s = await scene(suffix, breakFile);
  const { w } = s;
  // LA joins B through the real writer: Y, company admin of B, invites the same e-mail.
  const joined = await as(
    w,
    "Y",
    w.B,
    "select status, user_id from app.member_invite($1, $2, '{ListAgent}')",
    [w.email.LA, LA_NAME],
  );
  expect(joined.rows[0]).toEqual({ status: "ok", user_id: w.id.LA });
  expect(await signIn(w, w.email.LA, "tok-la-1")).toMatchObject({ status: "ok", company_count: 2 });
  await w.db.owner.query("select app.session_set_company($1, $2)", ["tok-la-1", w.A]);
  expect((await sessionOf(w, "tok-la-1")).company_id, "đối chứng: phiên ở A").toBe(w.A);
  const { signInAs, members } = api(w);
  const contacts = createContactsHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  });
  const laCookie = await signInAs("LA", w.A);
  const readContacts = () => contacts.list(apiReq("/api/v1/contacts", "GET", undefined, laCookie));
  expect((await readContacts()).status, "đối chứng: Đầu chủ đọc khách ở A").toBe(200);
  const before = await doorsOfLA(s, true);
  expect(before.failures, "đối chứng: mọi cửa mở trước khi gỡ").toEqual([]);

  expect(await lock(w, "CA", w.id.LA)).toBe("ok");
  expect((await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA)).status).toBe("ok");
  expect(await remove(w, "CA", w.A, w.id.LA)).toBe("ok");
  const removedRow = await memberRow(w, w.id.LA);

  // Unlock does not bring a removed person back, in the database or through the API.
  expect(
    await answer(unlock(w, "CA", w.id.LA)),
    "go-dong-moi-cua: mở khoá đưa người đã gỡ về",
  ).toBe("not-member");
  const caCookie = await signInAs("CA", w.A);
  const res = await members.unlock(
    apiReq(`/api/v1/members/${w.id.LA}/unlock`, "POST", {}, caCookie),
    w.id.LA,
  );
  expect([res.status, await res.text()], "go-dong-moi-cua: mở khoá đưa người đã gỡ về").toEqual([
    404,
    '{"error":"not-member"}',
  ]);
  expect(await memberRow(w, w.id.LA)).toEqual(removedRow);

  // The session leaves A; sign-in offers B alone; in B LA works with the old role.
  const sA = await sessionOf(w, "tok-la-1");
  expect(sA.company_id, "go-dong-moi-cua: phiên vẫn ở sàn đã gỡ").toBeNull();
  const companies = await w.db.owner.query<{ id: string }>(
    "select id from app.session_companies($1)",
    ["tok-la-1"],
  );
  expect(companies.rows.map((r) => r.id)).toEqual([w.B]);
  const set = await w.db.owner.query<{ ok: boolean }>(
    "select app.session_set_company($1, $2) as ok",
    ["tok-la-1", w.A],
  );
  expect(set.rows[0]!.ok).toBe(false);
  expect(await signIn(w, w.email.LA, "tok-la-2")).toMatchObject({ status: "ok", company_count: 1 });
  expect((await sessionOf(w, "tok-la-2")).company_id).toBe(w.B);
  const rolesInB = await asPerson(w, "LA", w.B, async (c: DbClient) => {
    const r = await c.query("select app.member_roles() as r");
    return (r.rows[0] as { r: string[] }).r;
  });
  expect(rolesInB).toEqual(["ListAgent"]);
  const refused = await readContacts();
  expect([401, 403], "go-dong-moi-cua: phiên đặt ở A vẫn đọc được khách").toContain(refused.status);

  // The matrix written before the code: every live action LA's role has a cell for, closed at A, and no row changes.
  const n = liveRows().filter((a) => a.scope.ListAgent).length;
  const rows = await snapshot(w);
  const during = await doorsOfRemoved(s);
  expect(await snapshot(w), "go-dong-moi-cua: một cửa đổi dòng khi người đã gỡ").toBe(rows);
  // Positive control: the same person, the same actions, in B.
  const inB: string[] = [];
  for (const a of liveRows().filter((x) => x.scope.ListAgent)) {
    const ok = await asPerson(w, "LA", w.B, async (c: DbClient) => {
      const r = await c.query("select app.allowed($1) is not null as ok", [a.name]);
      return (r.rows[0] as { ok: boolean }).ok;
    });
    if (!ok) inB.push(`go-dong-moi-cua: ở B người ấy không được ${a.name}`);
  }
  const matrix = during.asserts - TABLES.length;
  console.info(
    `go-dong-moi-cua: ${n} thao tác, ${matrix} assert ma trận (+${TABLES.length} bảng đọc thẳng), đối chứng ${before.asserts} ở A trước khi gỡ và ${n} ở B`,
  );
  expect(n).toBeGreaterThan(0);
  expect(matrix).toBe(2 * n);
  expect([...during.failures, ...inB]).toEqual([]);
}

/** «the door list»: after removal every door the removed person had is closed. */
export async function doorListClosed(suffix: string): Promise<void> {
  // The door list of go-dong-moi-cua covers every live action the removed person's role has a cell for.
  const live = liveRows()
    .filter((a) => a.scope.ListAgent)
    .map((a) => a.name)
    .sort();
  expect(Object.keys(DOORS).sort()).toEqual(live);

  const s = await goScene(suffix);
  const { w } = s;
  expect(await signIn(w, w.email.LA, "tok-la-1")).toMatchObject({ status: "ok", company_count: 1 });
  for (const [name, ids] of Object.entries(await pickers(w)))
    expect(ids, `đối chứng: ${name} có người trước khi gỡ`).toContain(w.id.LA);
  await lockAndHandOver(s);
  expect(await remove(w, "CA", w.A, w.id.LA)).toBe("ok");

  expect((await sessionOf(w, "tok-la-1")).company_id, "the door list: phiên còn ở A").toBeNull();
  expect(
    await signIn(w, w.email.LA, "tok-la-2"),
    "the door list: đăng nhập lại được",
  ).toMatchObject({ asked: "skip", status: "invalid" });
  const list = await as(w, "CA", w.A, "select user_id from app.member_list()");
  expect(
    list.rows.map((r) => (r as { user_id: string }).user_id),
    "the door list: màn Thành viên còn người đã gỡ",
  ).not.toContain(w.id.LA);
  for (const [name, ids] of Object.entries(await pickers(w)))
    expect(ids, `the door list: ${name} còn người đã gỡ`).not.toContain(w.id.LA);
  const open: string[] = [];
  for (const a of liveRows()) {
    const ok = await asPerson(w, "LA", w.A, async (c: DbClient) => {
      const r = await c.query("select app.allowed($1) is not null as ok", [a.name]);
      return (r.rows[0] as { ok: boolean }).ok;
    });
    if (ok) open.push(a.name);
  }
  expect(open, "the door list: người đã gỡ vẫn được").toEqual([]);
  const roles = await asPerson(w, "LA", w.A, async (c: DbClient) => {
    const r = await c.query("select coalesce(app.member_roles(), '{}') as r");
    return (r.rows[0] as { r: string[] }).r;
  });
  expect(roles, "the door list: người đã gỡ còn vai ở A").toEqual([]);
}

// ---- go-khi-con-giu (E5, AC-3)

export async function goKhiConGiu(suffix: string, breakFile?: string): Promise<void> {
  const s = await goScene(suffix, breakFile);
  const { w } = s;
  // History alone never holds a removal back (Hỏi-4): a person whose only unit was removed, and a person whose only
  // contact was removed, are removed once locked.
  const p1 = await invite(w, "p1@example.test", "[Tên] P1", "{ListAgent}");
  await removeListing(w, p1, await addListing(w, p1, p1, "[Tên] P1"));
  const p2 = await invite(w, "p2@example.test", "[Tên] P2", "{ListAgent}");
  await removeContact(w, p2, await addContact(w, p2, "[Tên] Khách P2"));
  for (const p of [p1, p2]) expect(await lock(w, "CA", p)).toBe("ok");
  expect(await answer(remove(w, "CA", w.A, p1)), "go-khi-con-giu: căn đã xoá chặn gỡ").toBe("ok");
  expect(await answer(remove(w, "CA", w.A, p2)), "go-khi-con-giu: liên hệ đã gỡ chặn gỡ").toBe(
    "ok",
  );

  // LA: two open units, one open contact, one removed unit, one removed contact.
  expect(await heldOpen(w, w.id.LA)).toEqual({ l: 2, c: 1 });
  expect(await lock(w, "CA", w.id.LA)).toBe("ok");
  const before = await goSnapshot(w);
  expect(await answer(remove(w, "CA", w.A, w.id.LA)), "go-khi-con-giu: gỡ được người còn giữ").toBe(
    "still-holds",
  );
  expect(await goSnapshot(w), "go-khi-con-giu: lần gỡ bị từ chối đổi dòng").toBe(before);

  const h = await handOver(bare(w), "TL", w.A, w.id.LA, w.id.X, w.id.BA);
  expect(h).toMatchObject({ status: "ok", listings: 2, contacts: 1 });

  // Sub-case: the units handed over, one contact left (TL gives it back to LA through the change-owner door).
  const back = await as(
    w,
    "TL",
    w.A,
    "update contacts set owner_member = $1, version = version + 1 where id = $2",
    [w.id.LA, s.contacts[0]],
  );
  expect(back.rowCount).toBe(1);
  expect(await heldOpen(w, w.id.LA)).toEqual({ l: 0, c: 1 });
  const one = await goSnapshot(w);
  expect(
    await answer(remove(w, "CA", w.A, w.id.LA)),
    "go-khi-con-giu: gỡ được người còn khách đứng tên",
  ).toBe("still-holds");
  expect(await goSnapshot(w), "go-khi-con-giu: gỡ được người còn khách đứng tên").toBe(one);
  await as(
    w,
    "TL",
    w.A,
    "update contacts set owner_member = $1, version = version + 1 where id = $2",
    [w.id.BA, s.contacts[0]],
  );

  expect(
    await answer(remove(w, "CA", w.A, w.id.LA)),
    "go-khi-con-giu: bàn giao xong vẫn không gỡ được",
  ).toBe("ok");
  expect(
    await heldOpen(w, w.id.LA),
    "go-khi-con-giu: còn căn hay khách đứng tên người đã gỡ",
  ).toEqual({ l: 0, c: 0 });
  const history = await w.db.owner.query<{ l: string; c: string }>(
    `select (select list_agent_user_id from listings where id = $1) as l,
            (select owner_member from contacts where id = $2) as c`,
    [s.removedListing, s.removedContact],
  );
  expect(history.rows[0], "go-khi-con-giu: lịch sử đổi người").toEqual({ l: w.id.LA, c: w.id.LA });
}

// ---- bien-go (E6, AC-4)

export async function bienGo(suffix: string, breakFile?: string): Promise<void> {
  const s = await goScene(suffix, breakFile);
  const { w } = s;
  const rows = async () => {
    const r = await w.db.owner.query<{ v: string }>(
      `select jsonb_build_object(
         'm', (select jsonb_agg(jsonb_build_array(company_id, user_id, name, roles, locked_at, locked_by, removed_at,
                                                  removed_by) order by company_id, user_id) from company_members),
         'e', (select count(*) from admin_events))::text as v`,
    );
    return r.rows[0]!.v;
  };
  const refused = async (label: string, run: () => Promise<string>, want: string[]) => {
    const before = await rows();
    expect(want, label).toContain(await answer(run()));
    expect(await rows(), `${label}: không dòng nào đổi`).toBe(before);
  };
  await refused("bien-go: gỡ được người chưa khoá", () => remove(w, "CA", w.A, w.id.X), [
    "not-locked",
  ]);
  await refused("bien-go: tự gỡ chính mình", () => remove(w, "CA", w.A, w.id.CA), [
    "self",
    "not-locked",
  ]);
  await refused("bien-go: gỡ được người chỉ ở B", () => remove(w, "CA", w.A, w.id.Y), [
    "not-member",
  ]);

  // A locked person who holds nothing: only a company admin removes them, at the database and at the API.
  const p = await invite(w, "p@example.test", "[Tên] P", "{ListAgent}");
  expect(await lock(w, "CA", p)).toBe("ok");
  const { signInAs, members } = api(w);
  for (const who of ["X", "BA", "TL"] as const) {
    await refused(`bien-go: ${who} gỡ được`, () => remove(w, who, w.A, p), ["forbidden"]);
    const cookie = await signInAs(who, w.A);
    const before = await rows();
    const res = await members.remove(apiReq(`/api/v1/members/${p}/remove`, "POST", {}, cookie), p);
    expect([res.status, await res.text()], `bien-go: ${who} gỡ được qua API`).toEqual([
      403,
      '{"error":"forbidden"}',
    ]);
    expect(await rows(), `bien-go: ${who} gỡ qua API: không dòng nào đổi`).toBe(before);
  }
  const ca = await signInAs("CA", w.A);
  const before = await rows();
  const self = await members.remove(
    apiReq(`/api/v1/members/${w.id.CA}/remove`, "POST", {}, ca),
    w.id.CA,
  );
  expect([self.status, await self.text()], "bien-go: tự gỡ qua API").toEqual([
    409,
    '{"error":"self"}',
  ]);
  expect(await rows()).toBe(before);
  expect(await remove(w, "CA", w.A, p), "đối chứng: Quản trị sàn gỡ được").toBe("ok");

  // Removing again: not a member, and nothing changes.
  await lockAndHandOver(s);
  expect(await remove(w, "CA", w.A, w.id.LA)).toBe("ok");
  await refused("bien-go: gỡ lại người đã gỡ", () => remove(w, "CA", w.A, w.id.LA), ["not-member"]);
}

// ---- go-dong-ban-giao (E8, AC-5)

interface Write {
  table: "listings" | "contacts";
  column: "list_agent_user_id" | "owner_member";
  /** The kind of write: a new row naming the person, or a row changed to name them. */
  op: "insert" | "update";
  run: (c: DbClient, target: string) => Promise<unknown>;
  /** Who calls the door: TL, or the person it names. */
  as?: "target";
  /** How a door TL calls answers the removed person, when it refuses before the guard of 050 (23503 otherwise). */
  refusedAs?: string;
}

export async function goDongBanGiao(suffix: string, breakFile?: string): Promise<void> {
  const s = await goScene(suffix, breakFile);
  const { w } = s;
  const handover = await lockAndHandOver(s, "X");
  const { signInAs, handovers } = api(w);
  const tl = await signInAs("TL", w.A);
  const rowsOf = async () =>
    (
      (await (await handovers.list(apiReq("/api/v1/handovers", "GET", undefined, tl))).json()) as {
        rows: { userId: string; last: { id: string; undone: boolean } | null }[];
      }
    ).rows;
  const mine = (await rowsOf()).find((r) => r.userId === w.id.LA);
  expect(mine?.last, "đối chứng: màn Bàn giao có dòng hoàn tác được").toMatchObject({
    id: handover,
    undone: false,
  });

  expect(await remove(w, "CA", w.A, w.id.LA)).toBe("ok");
  expect(
    (await rowsOf()).map((r) => r.userId),
    "go-dong-ban-giao: màn Bàn giao còn người đã gỡ",
  ).not.toContain(w.id.LA);

  const before = await goSnapshot(w);
  const u = await answer(undo(bare(w), "TL", w.A, handover).then((r) => r.status));
  expect(u, "go-dong-ban-giao: hoàn tác đưa căn về người đã gỡ").toBe("removed");
  expect(await goSnapshot(w), "go-dong-ban-giao: hoàn tác đưa căn về người đã gỡ").toBe(before);
  for (const [name, ids] of Object.entries(await pickers(w)))
    expect(ids, `go-dong-ban-giao: ${name} còn người đã gỡ`).not.toContain(w.id.LA);

  // The matrix written before the code: every door that writes a unit's keeper or a contact's owner, called by TL with
  // the removed person, then with [Tên A] who is working. A unit and a contact no one keeps yet, and an import run for
  // each keeper (the owner writes it, as 18a's scene: no door writes a run in one step).
  const spareListing = crypto.randomUUID();
  await as(
    w,
    "TL",
    w.A,
    "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
    [spareListing, w.A],
  );
  const spareContact = await addContact(w, w.id.TL, "[Tên] Khách thừa");
  const runs: Record<string, string> = {};
  for (const k of [w.id.LA, w.id.X]) {
    runs[k] = crypto.randomUUID();
    await w.db.owner.query(
      `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
       values ($1, $2, $3, $4, 'bang.xlsx', '{ma can}', 1)`,
      [runs[k], w.A, w.id.TL, k],
    );
  }
  const WRITES: Record<string, Write> = {
    "thêm căn": {
      table: "listings",
      column: "list_agent_user_id",
      op: "insert",
      run: (c, t) =>
        c.query(
          `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
           values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên] Giữ')`,
          [w.A, t],
        ),
    },
    // Row 18d (migration 054): the keeper changes only through app.change_list_agent, whose trigger refuses the API
    // role's direct update. The removed person is locked (050), so the function refuses with recipient-locked before
    // the guard of 050, which guardedColumns still checks below.
    "đổi người giữ căn": {
      table: "listings",
      column: "list_agent_user_id",
      op: "update",
      refusedAs: "app recipient-locked",
      run: async (c, t) => {
        const { rows } = await c.query(
          `select code from app.change_list_agent($2,
             (select list_agent_user_id from listings where id = $2), $1)`,
          [t, spareListing],
        );
        const k = (rows[0] as { code: string }).code;
        if (k !== "ok") throw Object.assign(new Error(k), { code: "app" });
      },
    },
    "nạp tệp (người giữ của lần nạp)": {
      table: "listings",
      column: "list_agent_user_id",
      op: "insert",
      run: (c, t) =>
        c.query(
          `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name,
                                 import_run_id)
           values (gen_random_uuid(), $1, 'Incomplete', 3000000000, $2, '[Tên] Giữ', $3)`,
          [w.A, t, runs[t]],
        ),
    },
    // The row rule of contacts (028) makes the person who adds a contact its owner: the door that names [Tên] as owner
    // of a new contact is [Tên] adding it.
    "thêm liên hệ có người phụ trách": {
      table: "contacts",
      column: "owner_member",
      op: "insert",
      as: "target",
      run: (c, t) => {
        const p = nextPhone();
        return c.query(
          `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
           values ($1, '[Tên] Khách mới', '{Buyer}', $2, $2, $3, $3)`,
          [w.A, p, t],
        );
      },
    },
    "đổi người phụ trách": {
      table: "contacts",
      column: "owner_member",
      op: "update",
      run: (c, t) =>
        c.query("update contacts set owner_member = $1, version = version + 1 where id = $2", [
          t,
          spareContact,
        ]),
    },
  };
  const count = async (d: Write, t: string) =>
    (
      await w.db.owner.query<{ total: number; mine: number }>(
        `select count(*)::int as total, (count(*) filter (where ${d.column} = $1))::int as mine from ${d.table}`,
        [t],
      )
    ).rows[0]!;
  const call = async (d: Write, t: string): Promise<string> => {
    try {
      const userId = d.as === "target" ? t : w.id.TL;
      await withCompany(w.pool, { userId, companyId: w.A }, (c) => d.run(c, t));
      return "ok";
    } catch (err) {
      return `${(err as { code?: string }).code ?? ""} ${(err as Error).message}`;
    }
  };
  // The matrix, written before the run and closed against the schema (finding t6 of round 1): every column of the
  // schema that points at a person is named here, as a keeper (a person who holds a unit or a contact) or as a record
  // (who did something, kept for history). A new column turns this red until it is classed. Each keeper column needs
  // a door that adds a row naming the person and one that changes a row to name them, and the guard of 050 on both.
  const KEEPERS = ["contacts.owner_member", "listings.list_agent_user_id"];
  const RECORDS = PERSON_RECORD_COLUMNS;
  const persons = await personColumns(w);
  expect(persons, "go-dong-ban-giao: cột trỏ tới người chưa xếp loại").toEqual(
    [...KEEPERS, ...RECORDS].sort(),
  );
  const planned = KEEPERS.flatMap((k) => [`${k}:insert`, `${k}:update`]).sort();
  const tried = new Set<string>();
  const given: string[] = [];
  const closed: string[] = [];
  for (const [name, d] of Object.entries(WRITES)) {
    const b = await count(d, w.id.LA);
    const got = await call(d, w.id.LA);
    // A door TL calls is refused by the guard of 050; the door [Tên] would call is closed with the company itself.
    const refused =
      d.as === "target" ? got !== "ok" : got === (d.refusedAs ?? "23503 member-removed");
    if (!refused || JSON.stringify(await count(d, w.id.LA)) !== JSON.stringify(b))
      given.push(`${name}: ${got}`);
    const bx = await count(d, w.id.X);
    const gotX = await call(d, w.id.X);
    if (gotX !== "ok" || (await count(d, w.id.X)).mine !== bx.mine + 1)
      closed.push(`go-dong-ban-giao: cửa ${name} đóng với người đang làm: ${gotX}`);
    else tried.add(`${d.table}.${d.column}:${d.op}`);
  }
  console.info(
    `go-dong-ban-giao: ${Object.keys(WRITES).length} cửa ghi, ${tried.size}/${planned.length} ô của ma trận đã thử hai chiều`,
  );
  expect(given.join("\n"), "go-dong-ban-giao: gán được căn cho người đã gỡ").toBe("");
  expect(closed).toEqual([]);
  const guarded = await guardedColumns(w);
  expect(guarded, "go-dong-ban-giao: cột người giữ không có chốt của 050").toEqual(
    KEEPERS.flatMap((k) => [`${k}:insert`, `${k}:update`]).sort(),
  );
  // Every cell of the matrix was tried both ways: refused for the removed person, written for the working one.
  expect([...tried].sort(), "go-dong-ban-giao: ô của ma trận chưa thử").toEqual(planned);
}

/**
 * Columns of the schema that point at a person without making them hold a unit or a contact: history, or the person's
 * own things. Removal leaves them as they are (AC-1). Read against the catalog by go-dong-ban-giao.
 */
export const PERSON_RECORD_COLUMNS: string[] = [
  // The person's own sign-in sessions and saved views (removal closes the sessions: the door list of E3).
  "identity.sessions.user_id",
  "saved_view.user_id",
  // Who imported a file, and the keeper chosen for its run: every unit the run brings in names its keeper on
  // listings.list_agent_user_id, which the guard of 050 holds (the import door of the matrix).
  "import_runs.imported_by",
  "import_runs.list_agent_user_id",
  // Row 18a's handovers: who gave and who received, kept as history; the recipients are picked from
  // app.handover_recipients, which leaves a removed person out (go-dong-ban-giao, above).
  "member_handovers.contacts_to",
  "member_handovers.from_user",
  "member_handovers.listings_to",
];

/** Every column of the schema with a foreign key to a company member or a user, as `table.column`, sorted. */
async function personColumns(w: World): Promise<string[]> {
  const r = await w.db.owner.query<{ col: string }>(
    `select distinct c.conrelid::regclass::text || '.' || a.attname as col
       from pg_constraint c
       join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
      where c.contype = 'f'
        and c.confrelid in ('public.company_members'::regclass, 'identity.users'::regclass)
        and a.attname <> 'company_id'
        and c.conrelid <> 'public.company_members'::regclass
      order by 1`,
  );
  return r.rows.map((x) => x.col);
}

/** The person columns the guard of 050 holds, as `table.column:insert|update`, sorted. */
async function guardedColumns(w: World): Promise<string[]> {
  const r = await w.db.owner.query<{ cell: string }>(
    `select t.tgrelid::regclass::text || '.' || a.attname || ':' || op as cell
       from pg_trigger t
       join pg_proc p on p.oid = t.tgfoid and p.proname = 'member_not_removed_guard'
       join pg_attribute a on a.attrelid = t.tgrelid and a.attnum = any (t.tgattr::int2[])
       cross join lateral (values ('insert', (t.tgtype & 4) <> 0), ('update', (t.tgtype & 16) <> 0)) v (op, has)
      where v.has and not t.tgisinternal
      order by 1`,
  );
  return r.rows.map((x) => x.cell);
}

// ---- moi-lai-nguoi-da-go (E10, AC-6)

export async function moiLai(suffix: string, breakFile?: string): Promise<void> {
  const s = await goScene(suffix, breakFile);
  const { w } = s;
  await lockAndHandOver(s);
  expect(await remove(w, "CA", w.A, w.id.LA)).toBe("ok");
  const members = () =>
    w.db.owner
      .query<{ n: number }>(
        "select count(*)::int as n from company_members where company_id = $1",
        [w.A],
      )
      .then((r) => r.rows[0]!.n);
  const n0 = await members();
  const start = await lastEvent(w);

  const r = await as(
    w,
    "CA",
    w.A,
    "select status, user_id from app.member_invite($1, $2, '{BuyerAgent}')",
    [w.email.LA, LA_NAME],
  );
  expect(r.rows[0], "moi-lai-nguoi-da-go: không mời lại được người đã gỡ").toEqual({
    status: "ok",
    user_id: w.id.LA,
  });
  const row = (await memberRow(w, w.id.LA))!;
  expect(row.locked_at, "moi-lai-nguoi-da-go: người được mời lại vẫn bị khoá").toBeNull();
  expect(row).toMatchObject({
    roles: ["BuyerAgent"],
    locked_by: null,
    removed_at: null,
    removed_by: null,
    invited_by: w.id.CA,
  });
  expect(Date.now() - row.invited_at!.getTime()).toBeLessThan(60_000);
  expect(await members(), "moi-lai-nguoi-da-go: mời lại thêm dòng thành viên").toBe(n0);
  expect(
    await signIn(w, w.email.LA, "tok-la-1"),
    "moi-lai-nguoi-da-go: người được mời lại không vào được",
  ).toMatchObject({
    asked: "send",
    status: "ok",
    company_count: 1,
  });
  expect((await sessionOf(w, "tok-la-1")).company_id).toBe(w.A);
  // What was handed over stays with its receivers.
  expect(await heldOpen(w, w.id.X)).toMatchObject({ l: 2 });
  expect(await heldOpen(w, w.id.BA)).toMatchObject({ c: 1 });
  expect(await held(w, w.id.LA)).toMatchObject({ l: 1 });
  const ev = await eventsSince(w, start);
  expect(ev.map((e) => [e.kind, e.actor, e.subject_user])).toEqual([
    ["member-invited", w.id.CA, w.id.LA],
  ]);

  // Sub-case: a person in A, locked, is still «already a member».
  expect(await lock(w, "CA", w.id.BA)).toBe("ok");
  const ba = await memberRow(w, w.id.BA);
  const again = await as(
    w,
    "CA",
    w.A,
    "select status, user_id from app.member_invite($1, '[Tên] BA', '{ListAgent}')",
    [w.email.BA],
  );
  expect(again.rows[0]).toEqual({ status: "already-member", user_id: null });
  expect(await memberRow(w, w.id.BA)).toEqual(ba);
}

// ---- nhat-ky-go (E12, AC-7)

export async function nhatKyGo(suffix: string, breakFile?: string): Promise<void> {
  const s = await goScene(suffix, breakFile);
  const { w } = s;
  expect(await lock(w, "CA", w.id.LA)).toBe("ok");
  const start = await lastEvent(w);
  expect(await remove(w, "CA", w.A, w.id.LA)).toBe("still-holds");
  expect(await eventsSince(w, start), "nhat-ky-go: lần gỡ bị từ chối ghi dòng").toEqual([]);

  const h = await handOver(bare(w), "TL", w.A, w.id.LA, w.id.X, w.id.BA);
  expect(h.status).toBe("ok");
  const mid = await lastEvent(w);
  expect(await remove(w, "CA", w.A, w.id.LA)).toBe("ok");
  const ev = await eventsSince(w, mid);
  expect(
    ev.map((e) => e.kind),
    "nhat-ky-go: lần gỡ không có dòng nhật ký",
  ).toEqual(["member-removed"]);
  const e = ev[0]!;
  expect([e.actor, e.subject_user]).toEqual([w.id.CA, w.id.LA]);
  expect(e.actor_roles).toContain("CompanyAdmin");
  expect(Math.abs(Date.now() - e.at.getTime())).toBeLessThan(60_000);

  // GET /api/v1/admin-log names the removed person with the words of the label table.
  const { signInAs } = api(w);
  const log = createAdminLogHandlers({
    door: (r, action) => openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
    unitCodes: listingUnitCodes,
  });
  const res = await log.read(
    apiReq("/api/v1/admin-log", "GET", undefined, await signInAs("CA", w.A)),
  );
  expect(res.status).toBe(200);
  const body = (await res.json()) as { entries: { id: number; sentence: string }[] };
  const line = body.entries.find((x) => x.id === e.id);
  expect(line?.sentence, "nhat-ky-go: nhật ký không hiện lần gỡ").toBe(
    `${LABELS.RemoveMember.pref} ${LA_NAME}`,
  );
  expect(JSON.stringify(body)).not.toContain("member-removed");
  // The log only grows (finding t7 of round 1): the same session reads it through the same door, so a refusal below is
  // the table's grant and not a broken path; the refusal is pinned to the permission error itself.
  const seen = await as(w, "CA", w.A, "select count(*)::int as n from admin_events");
  expect(
    (seen.rows[0] as { n: number }).n,
    "nhat-ky-go: đối chứng — phiên đọc được nhật ký",
  ).toBeGreaterThan(0);
  for (const sql of ["update admin_events set kind = kind", "delete from admin_events"])
    await expect(
      as(w, "CA", w.A, sql),
      `nhat-ky-go: ${sql} không bị từ chối vì quyền`,
    ).rejects.toThrow(/permission denied for table admin_events/);
}

// ---- cach-ly-go (E13, AC-8)

export async function cachLyGo(suffix: string, breakFile?: string): Promise<void> {
  const s = await goScene(suffix, breakFile);
  const { w } = s;
  await lockAndHandOver(s);
  const before = await goSnapshot(w);
  expect(await answer(remove(w, "Y", w.B, w.id.LA)), "cach-ly-go: gỡ được người của sàn khác").toBe(
    "not-member",
  );
  expect(await goSnapshot(w), "cach-ly-go: gỡ được người của sàn khác").toBe(before);
  const { signInAs, members } = api(w);
  const res = await members.remove(
    apiReq(`/api/v1/members/${w.id.LA}/remove`, "POST", {}, await signInAs("Y", w.B)),
    w.id.LA,
  );
  expect([res.status, await res.text()], "cach-ly-go: gỡ được người của sàn khác").toEqual([
    404,
    '{"error":"not-member"}',
  ]);
  expect(await goSnapshot(w), "cach-ly-go: gỡ được người của sàn khác").toBe(before);
  // Positive control: the person was removable, by A's own company admin.
  expect(await remove(w, "CA", w.A, w.id.LA)).toBe("ok");
}

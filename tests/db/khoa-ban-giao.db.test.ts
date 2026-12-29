// Lock a member and hand over their units and contacts, on this lane's Postgres (row 18a,
// _acceptance/khoa-nguoi-ban-giao/evals.yaml E1, E3, E4, E5, E7, E8, E10, E11, E13, E14; migration 038). Each `it`
// carries the name of its case. People, units and contacts are written through the real doors under the API role: the
// world of the permission-table tests (bang-quyen-world), units and contacts added by the list agent through the row
// rules, a second company admin invited with app.member_invite. The owner writes only what no door writes yet: the
// shared catalog, a unit's code, and in hoan-tac-chi-dong-chua-doi the change of keeper that row 18c will give a door.
// The seven break cases are in khoa-ban-giao-pha.db.test.ts; the scene and the door list in khoa-ban-giao-scene.ts.
import { afterEach, describe, expect, it } from "vitest";

import { readAdminLog } from "@/modules/identity/admin-log-http";
import { ADMIN_LOG_COPY } from "@/modules/identity/admin-log-copy";
import { type DbClient, withCompany } from "@/modules/identity/with-company";

import { asPerson, liveRows, world } from "./bang-quyen-world";
import {
  DOORS,
  api,
  apiReq,
  TABLES,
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
  dropWorlds,
  worlds,
} from "./khoa-ban-giao-scene";

afterEach(dropWorlds);

describe("khoa-nguoi-ban-giao (row 18a, migration 038)", () => {
  it("the door list is written for exactly the live actions the list agent has a cell for", () => {
    const live = liveRows()
      .filter((a) => a.scope.ListAgent)
      .map((a) => a.name)
      .sort();
    expect(live.length).toBeGreaterThan(0);
    expect(Object.keys(DOORS).sort()).toEqual(live);
  });

  it("khoa-ghi-dong", async () => {
    const { w } = await scene("khoa_ghi");
    const row = () =>
      w.db.owner
        .query<{ locked_at: Date | null; locked_by: string | null; roles: string[]; name: string }>(
          "select locked_at, locked_by, roles, name from company_members where company_id = $1 and user_id = $2",
          [w.A, w.id.LA],
        )
        .then((r) => r.rows[0]!);
    const before = await row();
    expect(before.locked_at, "đối chứng: dòng chưa khoá").toBeNull();
    const { signInAs, members } = api(w);
    const cookie = await signInAs("CA", w.A);
    const res = await members.lock(
      apiReq(`/api/v1/members/${w.id.LA}/lock`, "POST", {}, cookie),
      w.id.LA,
    );
    expect(res.status).toBe(200);
    const after = await row();
    expect(after.locked_at, "khoa-ghi-dong: khoá không ghi vào dòng thành viên").not.toBeNull();
    expect(Date.now() - after.locked_at!.getTime()).toBeLessThan(60_000);
    expect(after.locked_by).toBe(w.id.CA);
    expect([after.roles, after.name]).toEqual([before.roles, before.name]);
    const listed = await members.list(apiReq("/api/v1/members", "GET", undefined, cookie));
    const all = ((await listed.json()) as { members: { userId: string; locked: boolean }[] })
      .members;
    expect(all.find((m) => m.userId === w.id.LA)?.locked).toBe(true);
    expect(all.find((m) => m.userId === w.id.CA)?.locked, "đối chứng: người chưa khoá").toBe(false);
  });

  it("khoa-day-khoi-phien", async () => {
    const { w } = await scene("khoa_phien");
    // X belongs to A and B: a session set on A.
    const first = await signIn(w, w.email.X, "tok-x-1");
    expect(first).toMatchObject({ asked: "send", status: "ok", company_count: 2 });
    await w.db.owner.query("select app.session_set_company($1, $2)", ["tok-x-1", w.A]);
    expect((await sessionOf(w, "tok-x-1")).company_id, "đối chứng: phiên ở A").toBe(w.A);
    // LA belongs to A only: a code asked before the lock.
    const askedLA = (
      await w.db.owner.query<{ s: string }>(
        "select app.login_request_code($1, 'kh-la', 600, 5, 600) as s",
        [w.email.LA],
      )
    ).rows[0]!.s;
    expect(askedLA).toBe("send");

    expect(await lock(w, "CA", w.id.X)).toBe("ok");
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");

    const s = await sessionOf(w, "tok-x-1");
    expect(s.company_id, "khoa-day-khoi-phien: phiên vẫn ở sàn đã khoá").toBeNull();
    expect(s.company_count).toBe(1);
    const companies = await w.db.owner.query<{ id: string }>(
      "select id from app.session_companies($1)",
      ["tok-x-1"],
    );
    expect(companies.rows.map((r) => r.id)).toEqual([w.B]);
    const set = await w.db.owner.query<{ ok: boolean }>(
      "select app.session_set_company($1, $2) as ok",
      ["tok-x-1", w.A],
    );
    expect(set.rows[0]!.ok).toBe(false);
    const again = await signIn(w, w.email.X, "tok-x-2");
    expect(again).toMatchObject({ status: "ok", company_count: 1 });
    expect((await sessionOf(w, "tok-x-2")).company_id).toBe(w.B);
    const rolesInB = await asPerson(w, "X", w.B, async (c: DbClient) => {
      const r = await c.query("select app.member_roles() as r");
      return (r.rows[0] as { r: string[] }).r;
    });
    expect(rolesInB).toEqual(["CompanyAdmin"]);

    const la = await w.db.owner.query<{ status: string }>(
      "select status from app.login_verify_code($1, 'kh-la', 'tok-la', 3600, 5)",
      [w.email.LA],
    );
    expect(la.rows[0]!.status).toBe("no-company");
  });

  it("nguoi-khoa-bi-chan-moi-cua", async () => {
    const s = await scene("khoa_cua");
    const before = await doorsOfLA(s, true);
    expect(await lock(s.w, "CA", s.w.id.LA)).toBe("ok");
    const counts = await snapshot(s.w);
    expect((await held(s.w, s.w.id.LA)).l, "the locked person keeps no unit any more").toBe(3);
    const during = await doorsOfLA(s, false);
    expect(
      await snapshot(s.w),
      "nguoi-khoa-bi-chan-moi-cua: một cửa đổi dòng khi người đã khoá",
    ).toBe(counts);
    expect(await unlock(s.w, "CA", s.w.id.LA)).toBe("ok");
    const after = await doorsOfLA(s, true);
    const n = liveRows().filter((a) => a.scope.ListAgent).length;
    const asserts = before.asserts + during.asserts + after.asserts;
    console.info(`nguoi-khoa-bi-chan-moi-cua: ${n} thao tác, ${asserts} assert`);
    expect(n).toBeGreaterThan(0);
    expect(asserts).toBe(3 * (2 * n + TABLES.length));
    expect([...before.failures, ...during.failures, ...after.failures]).toEqual([]);
  });

  it("bien-khoa", async () => {
    const { w } = await scene("khoa_bien");
    // A second company admin, invited through the real writer.
    const invited = await as(
      w,
      "CA",
      w.A,
      "select status, user_id from app.member_invite('n@example.test', '[Tên] N', '{CompanyAdmin}')",
    );
    const N = (invited.rows[0] as { user_id: string }).user_id;
    const activeAdmins = () =>
      w.db.owner
        .query<{ n: number }>(
          "select count(*)::int as n from company_members where company_id = $1 and locked_at is null and 'CompanyAdmin' = any (roles)",
          [w.A],
        )
        .then((r) => r.rows[0]!.n);
    const refused = async (label: string, run: () => Promise<string>, want: string) => {
      const before = await snapshot(w);
      expect(await run(), label).toBe(want);
      expect(await snapshot(w), `${label}: không dòng nào đổi`).toBe(before);
    };
    await refused("tự khoá", () => lock(w, "CA", w.id.CA), "self");
    expect(await lock(w, "CA", N), "khoá một Quản trị sàn khi còn người đang làm khác").toBe("ok");
    const last = await lock(w, "CA", w.id.CA);
    expect(await activeAdmins(), "bien-khoa: sàn không còn Quản trị sàn đang làm").toBeGreaterThan(
      0,
    );
    expect(last).toBe("last-admin");
    await refused(
      "bỏ vai Quản trị sàn của người đang làm cuối cùng",
      () => status(w, "CA", w.A, "select app.member_set_roles($1, '{TeamLead}') as s", [w.id.CA]),
      "last-admin",
    );
    await refused("người chỉ ở B", () => lock(w, "CA", w.id.Y), "not-member");
    for (const who of ["LA", "BA", "TL"] as const) {
      await refused(`${who} khoá`, () => lock(w, who, w.id.X), "forbidden");
      await refused(`${who} mở khoá`, () => unlock(w, who, N), "forbidden");
    }
  });

  it("mo-khoa-vao-lai", async () => {
    const s = await scene("khoa_mo");
    const { w } = s;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    expect((await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA)).status).toBe("ok");
    expect(await signIn(w, w.email.LA, "tok-la-1")).toMatchObject({
      asked: "skip",
      status: "invalid",
    });
    expect(await unlock(w, "CA", w.id.LA)).toBe("ok");
    const row = await w.db.owner.query<{ locked_at: Date | null }>(
      "select locked_at from company_members where company_id = $1 and user_id = $2",
      [w.A, w.id.LA],
    );
    expect(row.rows[0]!.locked_at).toBeNull();
    expect(
      await signIn(w, w.email.LA, "tok-la-2"),
      "mo-khoa-vao-lai: người được mở khoá không vào lại sàn",
    ).toMatchObject({
      asked: "send",
      status: "ok",
      company_count: 1,
    });
    expect((await sessionOf(w, "tok-la-2")).company_id).toBe(w.A);
    const roles = await asPerson(w, "LA", w.A, async (c: DbClient) => {
      const r = await c.query("select app.member_roles() as r");
      return (r.rows[0] as { r: string[] }).r;
    });
    expect(roles).toEqual(["ListAgent"]);
    expect(await held(w, w.id.X)).toMatchObject({ l: 3 });
    expect(await held(w, w.id.BA)).toMatchObject({ c: 4 });
  });

  it("ban-giao-tron", async () => {
    const s = await scene("khoa_tron");
    const { w } = s;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const list = await as(
      w,
      "TL",
      w.A,
      "select user_id, listings, contacts from app.handover_list()",
    );
    expect(list.rows).toEqual([{ user_id: w.id.LA, listings: 3, contacts: 4 }]);

    // One transaction: a writer that throws half way leaves every row as it was.
    await w.db.owner
      .query(`create function public.hong_giua_chung() returns trigger language plpgsql as $$
      begin if new.contact_id is not null then raise exception 'ghi hỏng giữa chừng'; end if; return new; end $$`);
    await w.db.owner.query(
      "create trigger hong_giua_chung before insert on member_handover_items for each row execute function public.hong_giua_chung()",
    );
    const before = await snapshot(w);
    await expect(handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA)).rejects.toThrow(
      /ghi hỏng giữa chừng/,
    );
    expect(await snapshot(w), "một giao dịch: không dòng nào đổi").toBe(before);
    await w.db.owner.query("drop trigger hong_giua_chung on member_handover_items");

    const r = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect(r).toMatchObject({ status: "ok", listings: 3, contacts: 4 });
    const left = await held(w, w.id.LA);
    expect(left.l).toBe(0);
    expect(left.c, "ban-giao-tron: còn 4 khách đứng tên người đã khoá").toBe(0);
    const names = await w.db.owner.query<{ n: string }>(
      "select list_agent_full_name as n from listings where id = any ($1)",
      [s.listings],
    );
    expect(names.rows.map((x) => x.n)).toEqual(["[Tên A]", "[Tên A]", "[Tên A]"]);
    expect(await held(w, w.id.BA)).toMatchObject({ c: 4 });
    const items = await w.db.owner.query<{ n: number }>(
      "select count(*)::int as n from member_handover_items where handover_id = $1",
      [r.handover_id],
    );
    expect(items.rows[0]!.n).toBe(7);
  });

  it("nguoi-nhan-hop-le", async () => {
    const s = await scene("khoa_nhan");
    const { w } = s;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const refused = async (
      label: string,
      from: string,
      lto: string | null,
      cto: string | null,
      want: string,
    ) => {
      const before = await snapshot(w);
      expect((await handOver(s, "TL", w.A, from, lto, cto)).status, label).toBe(want);
      expect(await snapshot(w), `${label}: không dòng nào đổi`).toBe(before);
    };
    expect(await lock(w, "CA", w.id.BA)).toBe("ok");
    await refused("người nhận đã khoá", w.id.LA, w.id.X, w.id.BA, "recipient-locked");
    expect(await unlock(w, "CA", w.id.BA)).toBe("ok");
    await refused(
      "người nhận căn không là Đầu chủ",
      w.id.LA,
      w.id.TL,
      w.id.BA,
      "recipient-not-list-agent",
    );
    await refused("người nhận ở sàn B", w.id.LA, w.id.X, w.id.Y, "not-member");
    await refused("người cũ chưa khoá", w.id.X, w.id.LA, w.id.BA, "not-locked");
  });

  // A stale dialog sends a second handover once the member keeps nothing: it is refused and writes nothing, so the
  // handover that moved the rows stays the one «Hoàn tác» undoes (round 1 of S4, finding «bàn giao rỗng»).
  it("khong-con-gi-khong-ban-giao", async () => {
    const s = await scene("khoa_rong");
    const { w } = s;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const first = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect(first.status).toBe("ok");
    const before = await snapshot(w);
    const again = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect(again.status, "khong-con-gi-khong-ban-giao: lần bàn giao rỗng vẫn được nhận").toBe(
      "nothing-to-hand-over",
    );
    expect(await snapshot(w), "khong-con-gi-khong-ban-giao: lần bàn giao rỗng ghi dòng").toBe(
      before,
    );
    const last = await as(
      w,
      "TL",
      w.A,
      "select handover_id from app.handover_list() where user_id = $1",
      [w.id.LA],
    );
    expect(
      (last.rows[0] as { handover_id?: string } | undefined)?.handover_id,
      "khong-con-gi-khong-ban-giao: Hoàn tác trỏ sai lần",
    ).toBe(first.handover_id);
  });

  it("danh-sach-chon-bo-nguoi-khoa", async () => {
    const { w } = await scene("khoa_chon");
    const lists = async () => {
      const read = async (sql: string) =>
        (await as(w, "TL", w.A, sql)).rows.map((r) => (r as { user_id: string }).user_id);
      return {
        "người nhận căn": await read(
          "select user_id from app.handover_recipients() where is_list_agent",
        ),
        "người nhận khách": await read("select user_id from app.handover_recipients()"),
        "Đầu chủ của nạp tệp": await read("select user_id from app.import_list_agents()"),
        "người phụ trách liên hệ": await read("select user_id from app.contact_members()"),
      };
    };
    for (const [name, ids] of Object.entries(await lists()))
      expect(ids, `đối chứng: ${name} có người trước khi khoá`).toContain(w.id.LA);
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    for (const [name, ids] of Object.entries(await lists()))
      expect(ids, `danh-sach-chon-bo-nguoi-khoa: ${name} còn người đã khoá`).not.toContain(w.id.LA);
  });

  it("hoan-tac-chi-dong-chua-doi", async () => {
    const s = await scene("khoa_hoan");
    const { w } = s;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const r = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect(r.status).toBe("ok");
    // [Tên A] hands one unit to TL after the handover (the keeper change row 18c gives a door to).
    await w.db.owner.query(
      "update listings set list_agent_user_id = $1, list_agent_full_name = '[Tên] TL', version = version + 1 where id = $2",
      [w.id.TL, s.listings[0]],
    );
    const u = await undo(s, "TL", w.A, r.handover_id!);
    expect(u).toEqual({ status: "ok", restored_listings: 2, restored_contacts: 4, kept: 1 });
    const kept = await w.db.owner.query<{ k: string }>(
      "select list_agent_user_id as k from listings where id = $1",
      [s.listings[0]],
    );
    expect(
      kept.rows[0]!.k,
      "hoan-tac-chi-dong-chua-doi: hoàn tác ghi đè dòng đã đổi sau bàn giao",
    ).toBe(w.id.TL);
    expect(await held(w, w.id.LA)).toEqual({ l: 2, c: 4 });
    const names = await w.db.owner.query<{ n: string }>(
      "select list_agent_full_name as n from listings where id = any ($1) and list_agent_user_id = $2",
      [s.listings, w.id.LA],
    );
    expect(names.rows.map((x) => x.n)).toEqual(["[Tên] LA", "[Tên] LA"]);
    const before = await snapshot(w);
    expect(await undo(s, "TL", w.A, r.handover_id!)).toEqual({
      status: "ok",
      restored_listings: 0,
      restored_contacts: 0,
      kept: 0,
    });
    expect(await snapshot(w), "hoàn tác lần hai không đổi gì").toBe(before);
  });

  it("nhat-ky-bon-dong", async () => {
    const s = await scene("khoa_nhat_ky");
    const { w } = s;
    const start = (
      await w.db.owner.query<{ n: number }>(
        "select coalesce(max(id), 0)::int as n from admin_events",
      )
    ).rows[0]!.n;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const h = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect((await undo(s, "TL", w.A, h.handover_id!)).status).toBe("ok");
    expect(await unlock(w, "CA", w.id.LA)).toBe("ok");
    const ev = await w.db.owner.query<{
      kind: string;
      actor: string;
      subject_user: string;
      listings_to: string | null;
      contacts_to: string | null;
      listings_count: number | null;
      contacts_count: number | null;
      handover_id: string | null;
    }>(
      `select kind, actor, subject_user, listings_to, contacts_to, listings_count, contacts_count, handover_id
         from admin_events where company_id = $1 and id > $2 order by id`,
      [w.A, start],
    );
    const kinds = ev.rows.map((e) => e.kind);
    for (const k of ["member-locked", "handover", "handover-undone", "member-unlocked"])
      expect(kinds, `nhat-ky-bon-dong: thiếu ${k}`).toContain(k);
    expect(kinds).toEqual(["member-locked", "handover", "handover-undone", "member-unlocked"]);
    expect(ev.rows.map((e) => e.actor)).toEqual([w.id.CA, w.id.TL, w.id.TL, w.id.CA]);
    expect(ev.rows.every((e) => e.subject_user === w.id.LA)).toBe(true);
    expect(ev.rows[1]).toMatchObject({
      listings_to: w.id.X,
      contacts_to: w.id.BA,
      listings_count: 3,
      contacts_count: 4,
      handover_id: h.handover_id,
    });
    expect(ev.rows[2]).toMatchObject({
      listings_count: 3,
      contacts_count: 4,
      handover_id: h.handover_id,
    });
    for (const sql of ["update admin_events set kind = kind", "delete from admin_events"])
      await expect(as(w, "CA", w.A, sql), sql).rejects.toThrow();
  });

  it("nhat-ky-ten-nguoi-nhan", async () => {
    const s = await scene("khoa_ten_nhan");
    const { w } = s;
    const o = w.db.owner;
    // A receiver who joined before the admin log began (migration 032) has no admin event at all: the member row is
    // written with the member trigger off, as such a member stands in a database today.
    const r = (
      await o.query<{ id: string }>(
        "insert into identity.users (email, name) values ('nhan-cu@example.test', '[Tên] R') returning id",
      )
    ).rows[0]!.id;
    await o.query("begin");
    try {
      await o.query("set local session_replication_role = replica");
      await o.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên R]', '{ListAgent}')",
        [w.A, r],
      );
      await o.query("commit");
    } catch (e) {
      await o.query("rollback");
      throw e;
    }
    const seen = await o.query<{ n: number }>(
      "select count(*)::int as n from admin_events where actor = $1 or subject_user = $1",
      [r],
    );
    expect(seen.rows[0]!.n, "nhat-ky-ten-nguoi-nhan: the receiver already has an admin event").toBe(
      0,
    );
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    expect((await handOver(s, "TL", w.A, w.id.LA, r, r)).status).toBe("ok");
    // The log as its reader builds it: the names come from app.admin_log_people, not from a map written here.
    const log = await withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, (c) =>
      readAdminLog(c, { filter: "all", cursor: null }, async () => []),
    );
    const line = log.entries.find((e) => e.sentence.includes("[Tên R]"));
    expect(
      line?.sentence,
      "nhat-ky-ten-nguoi-nhan: the handover line does not name its receiver",
    ).toBeDefined();
    expect(line!.sentence.split("[Tên R]").length - 1).toBe(2);
    expect(log.entries.some((e) => e.sentence.includes(ADMIN_LOG_COPY.unknown))).toBe(false);
  });

  it("cach-ly-ban-giao", async () => {
    const s = await scene("khoa_cach_ly");
    const { w } = s;
    // Y leads a team in B.
    await w.db.owner.query(
      "update company_members set roles = '{CompanyAdmin,TeamLead}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const handed = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect(await undo(s, "TL", w.A, handed.handover_id!)).toMatchObject({ status: "ok" });
    const list = await as(w, "Y", w.B, "select user_id from app.handover_list()");
    expect(list.rows).toEqual([]);
    const before = await snapshot(w);
    const r = await handOver(s, "Y", w.B, w.id.LA, w.id.X, w.id.X);
    expect(r.status, "cach-ly-ban-giao: bàn giao được người của sàn khác").toBe("not-member");
    expect(await snapshot(w), "cach-ly-ban-giao: bàn giao được người của sàn khác").toBe(before);
    expect((await undo(s, "Y", w.B, handed.handover_id!)).status).toBe("not-handed-over");
    expect(await snapshot(w)).toBe(before);
    expect(await held(w, w.id.LA)).toEqual({ l: 3, c: 4 });
  });

  // Security review of 038 (finding 1): the person of the session is a uuid however it is written, so a locked member
  // whose id reaches the database in capitals still has no company; an id that is no uuid keeps the read working.
  it("khoa-uuid-viet-hoa", async () => {
    const { w } = await scene("khoa_hoa");
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const company = async (userId: string) =>
      (
        (
          await withCompany(w.pool, { userId, companyId: w.A }, (c) =>
            c.query("select app.current_company_id() as id"),
          )
        ).rows[0] as { id: string | null }
      ).id;
    expect(await company(w.id.LA)).toBeNull();
    expect(await company(w.id.LA.toUpperCase()), "khoa-uuid-viet-hoa: chữ hoa lọt khoá").toBeNull();
    expect(await company(w.id.CA.toUpperCase())).toBe(w.A);
    expect(await company("khong-phai-uuid")).toBe(w.A);
  });

  // Security review of 038 (finding 2): the identity role reads only the columns of units and contacts that the narrow
  // functions use, as migrations 022 and 028 gave them, never a whole row.
  it("vai-danh-tinh-chi-doc-cot-can", async () => {
    const { w } = await scene("khoa_cot");
    const can = async (table: string, column: string) =>
      (
        await w.db.owner.query<{ v: boolean }>(
          "select has_column_privilege('quy_hang_identity', $1, $2, 'SELECT') as v",
          [table, column],
        )
      ).rows[0]!.v;
    for (const c of ["id", "company_id", "list_agent_user_id", "version"])
      expect(await can("listings", c), `listings.${c}`).toBe(true);
    for (const c of [
      "id",
      "company_id",
      "owner_member",
      "removed_at",
      "merged_into",
      "version",
      "phones",
    ])
      expect(await can("contacts", c), `contacts.${c}`).toBe(true);
    expect(await can("listings", "list_agent_full_name"), "vai-danh-tinh-chi-doc-cot-can").toBe(
      false,
    );
    // Opened by migration 075 on the owner's word of 2026-12-25 (hop-thu-giao-va-quyen#d-20261225T090354Z-208): the inbox names who a
    // conversation is with, also to a role that opens no contact. The two columns beside it stay closed.
    expect(await can("contacts", "full_name"), "contacts.full_name").toBe(true);
    expect(await can("contacts", "notes"), "vai-danh-tinh-chi-doc-cot-can").toBe(false);
  });

  // Security review of 038 (finding 3): a session without the permission does not hold the company's member lock,
  // so it cannot stall lock, unlock, role changes and handovers of that company for the length of its transaction.
  it("khong-quyen-khong-giu-khoa-san", async () => {
    const { w } = await scene("khoa_giu");
    const free = await withCompany(w.pool, { userId: w.id.TL, companyId: w.A }, async (c) => {
      const r = await c.query("select app.member_lock($1) as s", [w.id.LA]);
      expect((r.rows[0] as { s: string }).s).toBe("forbidden");
      const probe = await w.db.owner.query<{ ok: boolean }>(
        "select pg_try_advisory_xact_lock(hashtext('thanh-vien:' || $1::uuid::text)) as ok",
        [w.A],
      );
      return probe.rows[0]!.ok;
    });
    expect(free, "khong-quyen-khong-giu-khoa-san: người không quyền giữ khoá của sàn").toBe(true);
  });

  // Security review of 038 (finding 4): a unit given to the locked member while the handover runs is either moved and
  // counted, or left with them; the count on the handover and on its log line is the number of units it moved.
  it("dem-dung-dong-da-chuyen", async () => {
    const s = await scene("khoa_dem");
    const { w } = s;
    const late = crypto.randomUUID();
    await as(
      w,
      "X",
      w.A,
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên A]')`,
      [late, w.A, w.id.X],
    );
    // Between the count and the move of 038, the unit of X goes to the locked member.
    await w.db.owner.query(
      `create function chen_giua_ban_giao() returns trigger language plpgsql security definer
         set search_path = pg_catalog, public as $f$
       begin
         update listings set list_agent_user_id = new.from_user where id = '${late}';
         return new;
       end $f$`,
    );
    await w.db.owner.query(
      "create trigger chen_giua before insert on member_handovers for each row execute function chen_giua_ban_giao()",
    );
    try {
      expect(await lock(w, "CA", w.id.LA)).toBe("ok");
      const r = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
      expect(r.status).toBe("ok");
      const n = await w.db.owner.query<{ items: number; counted: number; logged: number }>(
        `select (select count(*)::int from member_handover_items where handover_id = $1 and listing_id is not null) as items,
                (select listings_count from member_handovers where id = $1) as counted,
                (select listings_count from admin_events where handover_id = $1 and kind = 'handover') as logged`,
        [r.handover_id],
      );
      const { items, counted, logged } = n.rows[0]!;
      expect(counted, "dem-dung-dong-da-chuyen: số căn ghi khác số căn đã chuyển").toBe(items);
      expect(logged, "dem-dung-dong-da-chuyen: nhật ký ghi khác số căn đã chuyển").toBe(items);
      expect(r.listings).toBe(items);
    } finally {
      await w.db.owner.query("drop trigger chen_giua on member_handovers");
      await w.db.owner.query("drop function chen_giua_ban_giao()");
    }
  });
});

// Step 7 of the plan: the lock check lives in app.current_company_id(), which every row rule calls. Reading 2 000 units
// of A under the API role must not cost more than twice what it cost before migration 038.
describe("khoa-nguoi-ban-giao: the cost of the lock check", () => {
  const UNITS = 2000;
  const RUNS = 9;
  async function medianRead(upTo?: number): Promise<number> {
    const w = await world(upTo ? "khoa_gia_truoc" : "khoa_gia_sau", undefined, upTo);
    worlds.push(w);
    await w.db.owner.query(
      `insert into listings (id, company_id, standard_status, list_price)
       select gen_random_uuid(), $1, 'Incomplete', 3000000000 from generate_series(1, $2)`,
      [w.A, UNITS],
    );
    await w.db.owner.query("analyze listings");
    const times: number[] = [];
    for (let i = 0; i < RUNS; i += 1) {
      const ms = await asPerson(w, "LA", w.A, async (c: DbClient) => {
        const n = await c.query("select count(*)::int as n from listings");
        expect((n.rows[0] as { n: number }).n).toBe(UNITS);
        const plan = await c.query("explain (analyze, format json) select count(*) from listings");
        const row = plan.rows[0] as { "QUERY PLAN": [{ "Execution Time": number }] };
        return row["QUERY PLAN"][0]["Execution Time"];
      });
      times.push(ms);
    }
    times.sort((a, b) => a - b);
    return times[Math.floor(RUNS / 2)]!;
  }

  it("current-company-mot-lan", async () => {
    const before = await medianRead(37);
    const after = await medianRead();
    console.info(
      `current-company-mot-lan: ${UNITS} căn, trước 038 ${before.toFixed(2)} ms, sau ${after.toFixed(2)} ms`,
    );
    expect(
      after,
      "current-company-mot-lan: đọc chậm hơn gấp đôi sau chốt khoá",
    ).toBeLessThanOrEqual(2 * before);
  });
});

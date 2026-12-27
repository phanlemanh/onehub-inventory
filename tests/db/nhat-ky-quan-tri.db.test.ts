// Admin log on this lane's Postgres (row 19a, _acceptance/bang-quyen-va-nhat-ky/evals.yaml E3-E9). Every write goes
// through the real route handlers (members of row 9, the company layer of row 7e, the fee schedule of row 19, the two
// reveal commands of rows 13 and 13a) and the real door; the log is written only by the triggers of migration 032.
// What a test expects is written out before the code: kinds, parts, changes and items per action.
import { afterEach, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { createFeeScheduleHandlers } from "@/modules/company-config/fee-schedule-http";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { createOwnersHandlers } from "@/modules/contacts/owners-http";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import { createAdminLogHandlers, type AdminLogBody } from "@/modules/identity/admin-log-http";
import { captureInviteSender } from "@/modules/identity/invite-mail";
import type { LoginDeps } from "@/modules/identity/login";
import type { MembersDeps } from "@/modules/identity/members";
import { createMembersHandlers } from "@/modules/identity/members-http";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { listingUnitCodes } from "@/modules/listings/unit-codes";

import { savingFromNow } from "./fee-seen";
import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

// The fee store reads the editor's name through identity's server door; outside Next.js its guard has nothing to guard.
vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

interface Ev {
  id: number;
  company_id: string;
  at: Date;
  actor: string | null;
  actor_roles: string[] | null;
  kind: string;
  subject_user: string | null;
  roles_before: string[] | null;
  roles_after: string[] | null;
  part: string | null;
  change: string | null;
  item: string | null;
  reveal_from: string | null;
  listing_id: string | null;
  contact_id: string | null;
}

/** The last id of the log, read as the owner of the database. */
async function lastId(w: World): Promise<number> {
  const { rows } = await w.db.owner.query<{ n: number }>(
    "select coalesce(max(id), 0)::int as n from admin_events",
  );
  return rows[0]!.n;
}

/** The lines of the log after `since`, oldest first, read as the owner of the database. */
async function since(w: World, after: number): Promise<Ev[]> {
  const { rows } = await w.db.owner.query<Ev>(
    "select e.*, e.id::int as id from admin_events e where e.id > $1 order by e.id",
    [after],
  );
  return rows;
}

/** The roles one person of A holds now: what a dialog opened this moment sends as the roles seen. */
async function rolesNow(w: World, user: string): Promise<string[]> {
  const { rows } = await w.db.owner.query<{ roles: string[] }>(
    "select roles from company_members where company_id = $1 and user_id = $2",
    [w.A, user],
  );
  return rows[0]!.roles;
}

const code = (err: unknown) => (err as { code?: string } | null)?.code ?? null;

/** One world with the route handlers of every command the log watches, all through the shared door. */
async function logWorld(suffix: string, upTo?: number) {
  const w = await world(`nhat_ky_${suffix}`, undefined, upTo);
  worlds.push(w);
  const mail = captureSender();
  const invite = captureInviteSender();
  const deps: LoginDeps & MembersDeps = {
    pool: w.pool,
    secret: "test-secret-nhat-ky",
    sender: mail.sender,
    invite: invite.sender,
  };
  const door = {
    door: (r: Request, action: Parameters<typeof openDoor>[2]) =>
      openDoor(() => w.pool, tokenFrom(r), action),
    withCompany,
  };
  const auth = createAuthHandlers(() => deps);
  const api = {
    members: createMembersHandlers(() => deps),
    layer: createCompanyLayerHandlers(door),
    fees: savingFromNow(createFeeScheduleHandlers(door)),
    owners: createOwnersHandlers(door),
    contacts: createContactsHandlers(door),
    adminLog: createAdminLogHandlers({ ...door, unitCodes: listingUnitCodes }),
  };
  const signIn = async (who: Person, company: string): Promise<string> => {
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const sent = [...mail.sent].reverse().find((m) => m.email === email);
    const otp = sent?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    return cookie;
  };
  return { w, api, signIn };
}

/** Runs `sql` as `who` in `company` through the door and commits. */
async function committed<T>(
  w: World,
  who: Person,
  company: string,
  fn: Parameters<typeof withCompany>[2],
): Promise<T> {
  return (await withCompany(w.pool, { userId: w.id[who], companyId: company }, fn)) as T;
}

describe("ai mở trang quyền", () => {
  it("app.allowed('viewPermissionTable') under each role of A matches the cells of Hỏi-1: only the company admin", async () => {
    const { w } = await logWorld("trang_quyen");
    const seen: Record<string, string | null> = {};
    for (const who of ["LA", "BA", "TL", "CA"] as const)
      seen[who] = await asPerson(w, who, w.A, async (c) => {
        const { rows } = await c.query("select app.allowed('viewPermissionTable') as s");
        return (rows[0] as { s: string | null }).s;
      });
    expect(seen).toEqual({ LA: null, BA: null, TL: null, CA: "company" });
  });
});

describe("vai", () => {
  it("an invitation through POST /api/v1/members adds one member-invited line with the inviter and their roles", async () => {
    const { w, api, signIn } = await logWorld("moi");
    const ca = await signIn("CA", w.A);
    const from = await lastId(w);
    const res = await api.members.invite(
      req(
        `${ORIGIN}/api/v1/members`,
        "POST",
        { email: "moi@example.test", name: "[Tên] Mới", roles: ["BuyerAgent"] },
        ca,
      ),
    );
    expect(res.ok).toBe(true);
    const { rows } = await w.db.owner.query<{ id: string }>(
      "select id from identity.users where email = 'moi@example.test'",
    );
    const lines = await since(w, from);
    expect(
      lines.map((e) => [
        e.company_id,
        e.kind,
        e.actor,
        e.actor_roles,
        e.subject_user,
        e.roles_before,
        e.roles_after,
      ]),
    ).toEqual([
      [w.A, "member-invited", w.id.CA, ["CompanyAdmin"], rows[0]!.id, null, ["BuyerAgent"]],
    ]);
  });

  it("a role change through PUT …/roles adds one member-roles line; the same set again, in any order, adds none", async () => {
    const { w, api, signIn } = await logWorld("doi_vai");
    const ca = await signIn("CA", w.A);
    const put = async (roles: string[], cookie = ca) => {
      const seen = await rolesNow(w, w.id.LA);
      return api.members.setRoles(
        req(`${ORIGIN}/api/v1/members/${w.id.LA}/roles`, "PUT", { seen, roles }, cookie),
        w.id.LA,
      );
    };
    const from = await lastId(w);
    expect((await put(["ListAgent", "TeamLead"])).ok).toBe(true);
    const lines = await since(w, from);
    expect(lines.length, "role change left no event").toBe(1);
    expect(
      lines.map((e) => [
        e.kind,
        e.actor,
        e.actor_roles,
        e.subject_user,
        e.roles_before,
        e.roles_after,
      ]),
    ).toEqual([
      [
        "member-roles",
        w.id.CA,
        ["CompanyAdmin"],
        w.id.LA,
        ["ListAgent"],
        ["ListAgent", "TeamLead"],
      ],
    ]);
    const after = await lastId(w);
    expect((await put(["ListAgent", "TeamLead"])).ok).toBe(true);
    // cùng bộ vai khác thứ tự không ghi dòng
    expect((await put(["TeamLead", "ListAgent"])).ok).toBe(true);
    // The door answers an unchanged set by itself; the function and the trigger under it add no line either.
    for (const roles of [
      ["ListAgent", "TeamLead"],
      ["TeamLead", "ListAgent"],
    ])
      await committed(w, "CA", w.A, (c) =>
        c.query("select app.member_set_roles($1, $2)", [w.id.LA, roles]),
      );
    expect(await since(w, after)).toEqual([]);
  });

  it("a refused PUT — a role that does not exist, or a person without the cell — adds no line", async () => {
    const { w, api, signIn } = await logWorld("tu_choi");
    const ca = await signIn("CA", w.A);
    const la = await signIn("LA", w.A);
    const from = await lastId(w);
    const bad = await api.members.setRoles(
      req(
        `${ORIGIN}/api/v1/members/${w.id.BA}/roles`,
        "PUT",
        { seen: ["BuyerAgent"], roles: ["Owner"] },
        ca,
      ),
      w.id.BA,
    );
    expect(bad.ok).toBe(false);
    const refused = await api.members.setRoles(
      req(
        `${ORIGIN}/api/v1/members/${w.id.BA}/roles`,
        "PUT",
        { seen: ["BuyerAgent"], roles: ["TeamLead"] },
        la,
      ),
      w.id.BA,
    );
    expect(refused.status).toBe(403);
    expect(await since(w, from)).toEqual([]);
  });

  it("app.member_set_roles called straight, and an update by the table's owner without a person, both add a line", async () => {
    const { w } = await logWorld("thang");
    const from = await lastId(w);
    await committed(w, "CA", w.A, (c) =>
      c.query("select app.member_set_roles($1, $2)", [w.id.BA, ["BuyerAgent", "TeamLead"]]),
    );
    await w.db.owner.query(
      "update company_members set roles = '{CompanyAdmin}' where company_id = $1 and user_id = $2",
      [w.A, w.id.TL],
    );
    const lines = await since(w, from);
    expect(
      lines.map((e) => [
        e.kind,
        e.actor,
        e.actor_roles,
        e.subject_user,
        e.roles_before,
        e.roles_after,
      ]),
    ).toEqual([
      [
        "member-roles",
        w.id.CA,
        ["CompanyAdmin"],
        w.id.BA,
        ["BuyerAgent"],
        ["BuyerAgent", "TeamLead"],
      ],
      ["member-roles", null, null, w.id.TL, ["TeamLead"], ["CompanyAdmin"]],
    ]);
  });

  it("the line and the change share one transaction: rolled back, neither stays", async () => {
    const { w } = await logWorld("rollback");
    const from = await lastId(w);
    const inside = await asPerson(w, "CA", w.A, async (c) => {
      await c.query("select app.member_set_roles($1, $2)", [w.id.BA, ["TeamLead"]]);
      const { rows } = await c.query("select count(*)::int as n from admin_events where id > $1", [
        from,
      ]);
      return (rows[0] as { n: number }).n;
    });
    expect(inside).toBe(1);
    expect(await since(w, from)).toEqual([]);
    const { rows } = await w.db.owner.query<{ roles: string[] }>(
      "select roles from company_members where company_id = $1 and user_id = $2",
      [w.A, w.id.BA],
    );
    expect(rows[0]!.roles).toEqual(["BuyerAgent"]);
  });
});

describe("cấu hình", () => {
  it("each change of the company layer and of the fee schedule adds one config line naming the item by its code", async () => {
    const { w, api, signIn } = await logWorld("cau_hinh");
    const ca = await signIn("CA", w.A);
    const layerAt = `${ORIGIN}/api/v1/company-layer`;
    const idOf = async (res: Response) => {
      expect(res.ok).toBe(true);
      return ((await res.json()) as { id: string }).id;
    };
    const from = await lastId(w);
    const label = await idOf(
      await api.layer.add(
        req(`${layerAt}/labels`, "POST", { concept: "Unit", label: "Lô riêng" }, ca),
        "labels",
      ),
    );
    await idOf(
      await api.layer.edit(
        req(`${layerAt}/labels/${label}`, "PATCH", { label: "Lô của sàn" }, ca),
        "labels",
        label,
      ),
    );
    await idOf(
      await api.layer.retire(
        req(`${layerAt}/labels/${label}/retire`, "POST", undefined, ca),
        "labels",
        label,
      ),
    );
    const field = await idOf(
      await api.layer.add(
        req(
          `${layerAt}/fields`,
          "POST",
          { name: "Hướng gió riêng", kind: "text", options: [] },
          ca,
        ),
        "fields",
      ),
    );
    await idOf(
      await api.layer.edit(
        req(`${layerAt}/fields/${field}`, "PATCH", { name: "Hướng gió" }, ca),
        "fields",
        field,
      ),
    );
    await idOf(
      await api.layer.add(
        req(
          `${layerAt}/aliases`,
          "POST",
          { field: "Listing.standardStatus", raw: "còn", value: "Active" },
          ca,
        ),
        "aliases",
      ),
    );
    const template = await idOf(
      await api.layer.add(
        req(
          `${layerAt}/templates`,
          "POST",
          { name: "Khuôn mẫu", headers: ["Cột bỏ"], columns: [{ skip: true }] },
          ca,
        ),
        "templates",
      ),
    );
    const saved = await api.fees.save(
      req(
        `${ORIGIN}/api/v1/company/fee-schedule`,
        "PUT",
        {
          items: [
            { code: "pit", rateBasisPoints: 200, included: true },
            { code: "registration", rateBasisPoints: 50, included: true },
            { code: "brokerage", rateBasisPoints: 200, included: true },
          ],
        },
        ca,
      ),
    );
    expect(saved.ok).toBe(true);
    const { rows } = await w.db.owner.query<{ d: string }>(
      `select to_char(valid_from at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD') as d from company_fee_schedule_versions
        where company_id = $1 order by valid_from desc limit 1`,
      [w.A],
    );
    const lines = await since(w, from);
    expect(lines.filter((e) => e.part === "fields").length, "field change left no event").toBe(2);
    expect(
      lines.every((e) => e.kind === "config" && e.actor === w.id.CA && e.company_id === w.A),
    ).toBe(true);
    expect(lines.map((e) => [e.part, e.change, e.item])).toEqual([
      ["labels", "add", "Unit"],
      ["labels", "edit", "Unit"],
      ["labels", "retire", "Unit"],
      ["fields", "add", field],
      ["fields", "edit", field],
      ["aliases", "add", "Listing.standardStatus"],
      ["templates", "add", template],
      ["fees", "set", rows[0]!.d],
    ]);
    // No line holds what a person typed: the label, the field's name, the raw spelling.
    const typed = ["Lô riêng", "Lô của sàn", "Hướng gió", "còn", "Khuôn mẫu"];
    for (const e of lines) for (const t of typed) expect(JSON.stringify(e)).not.toContain(t);
  });

  it("a pending unit added and matched adds no line; a refused command adds no line", async () => {
    const { w, api, signIn } = await logWorld("cau_hinh_khong");
    const ca = await signIn("CA", w.A);
    const ba = await signIn("BA", w.A);
    const layerAt = `${ORIGIN}/api/v1/company-layer`;
    const from = await lastId(w);
    expect(
      (
        await api.layer.add(
          req(`${layerAt}/pending-units`, "POST", { rawCode: "SA5-01" }, ca),
          "pending-units",
        )
      ).ok,
    ).toBe(true);
    expect(
      (await api.layer.match(req(`${layerAt}/pending-units/match`, "POST", undefined, ca))).ok,
    ).toBe(true);
    const refused = await api.layer.add(
      req(`${layerAt}/labels`, "POST", { concept: "Unit", label: "Lô" }, ba),
      "labels",
    );
    expect(refused.status).toBe(403);
    expect(await since(w, from)).toEqual([]);
  });
});

/** A listing of A kept by LA with one owner, and one contact of A in CA's charge, written as the database's owner. */
async function revealFixture(w: World) {
  const o = w.db.owner;
  const catalog = sampleCatalog();
  for (const s of catalogLoadStatements(catalog)) await o.query(s.text, s.values);
  const listings: string[] = [];
  for (const [i, unit] of catalog.units.slice(0, 2).entries()) {
    const id = crypto.randomUUID();
    await o.query(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên] LA')`,
      [id, w.A, w.id.LA],
    );
    await o.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, w.A, unit.upi],
    );
    listings[i] = id;
  }
  const contact = async (phone: string, by: Person) => {
    const id = crypto.randomUUID();
    await o.query(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by)
       values ($1, $2, '[Tên] chủ', '{Seller}', $3, $3, $4)`,
      [id, w.A, phone, w.id[by]],
    );
    return id;
  };
  const owned = await contact("0900000071", "LA");
  const own = crypto.randomUUID();
  await o.query(
    `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, $4, 'Seller', $5)`,
    [own, w.A, owned, listings[0], w.id.LA],
  );
  const loose = await contact("0900000072", "CA");
  return { listings, owned, own, loose };
}

/** The columns of admin_events, written before the code (design of row 19a). */
const COLUMNS = [
  "id",
  "company_id",
  "at",
  "actor",
  "actor_roles",
  "kind",
  "subject_user",
  "roles_before",
  "roles_after",
  "part",
  "change",
  "item",
  "reveal_from",
  "listing_id",
  "contact_id",
  // Row 18a (migration 038): a handover line names its handover, its two receivers and how many it moved — ids and
  // counts, never a number or a name.
  "handover_id",
  "listings_to",
  "contacts_to",
  "listings_count",
  "contacts_count",
];

describe("mở số", () => {
  it("the reveal marks made before 032 are copied once, with their person and time; copying again adds nothing", async () => {
    const { w } = await logWorld("mo_so_cu", 31);
    const f = await revealFixture(w);
    const o = w.db.owner;
    const at = (h: number) => new Date(Date.UTC(2026, 10, 20, h));
    for (const [h, who] of [
      [1, "LA"],
      [2, "TL"],
      [3, "LA"],
    ] as const)
      await o.query(
        "insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id, revealed_at) values ($1, $2, $3, $4, $5)",
        [w.A, f.listings[0], f.owned, w.id[who], at(h)],
      );
    for (const [h, who] of [
      [4, "TL"],
      [5, "CA"],
    ] as const)
      await o.query(
        "insert into contact_phone_reveals (company_id, contact_id, user_id, revealed_at) values ($1, $2, $3, $4)",
        [w.A, f.loose, w.id[who], at(h)],
      );
    migrate(w.db.name);
    const lines = (await since(w, 0)).filter((e) => e.kind === "phone-reveal");
    expect(
      lines.map((e) => [e.actor, e.at.toISOString(), e.reveal_from, e.listing_id, e.contact_id]),
    ).toEqual([
      [w.id.LA, at(1).toISOString(), "unit-record", f.listings[0], null],
      [w.id.TL, at(2).toISOString(), "unit-record", f.listings[0], null],
      [w.id.LA, at(3).toISOString(), "unit-record", f.listings[0], null],
      [w.id.TL, at(4).toISOString(), "contacts", null, f.loose],
      [w.id.CA, at(5).toISOString(), "contacts", null, f.loose],
    ]);
    const before = await lastId(w);
    const { rows } = await o.query<{ n: number }>("select app.admin_events_copy_reveals() as n");
    expect(rows[0]!.n).toBe(0);
    expect(await since(w, before)).toEqual([]);
  });

  it("each reveal through the two POST …/reveal commands adds one line; no column holds a number or a name", async () => {
    const { w, api, signIn } = await logWorld("mo_so");
    const f = await revealFixture(w);
    const tl = await signIn("TL", w.A);
    const from = await lastId(w);
    const listing = f.listings[0]!;
    const one = await api.owners.reveal(
      req(`${ORIGIN}/api/v1/listings/${listing}/owners/${f.own}/reveal`, "POST", undefined, tl),
      listing,
      f.own,
    );
    expect(one.status).toBe(200);
    const two = await api.contacts.reveal(
      req(`${ORIGIN}/api/v1/contacts/${f.loose}/reveal`, "POST", undefined, tl),
      f.loose,
    );
    expect(two.status).toBe(200);
    const lines = await since(w, from);
    expect(
      lines.filter((e) => e.reveal_from === "contacts").length,
      "contact reveal left no event",
    ).toBe(1);
    expect(
      lines.map((e) => [e.kind, e.actor, e.actor_roles, e.reveal_from, e.listing_id, e.contact_id]),
    ).toEqual([
      ["phone-reveal", w.id.TL, ["TeamLead"], "unit-record", listing, null],
      ["phone-reveal", w.id.TL, ["TeamLead"], "contacts", null, f.loose],
    ]);
    const { rows } = await w.db.owner.query<{ c: string }>(
      `select column_name as c from information_schema.columns
        where table_schema = 'public' and table_name = 'admin_events' order by ordinal_position`,
    );
    expect(rows.map((r) => r.c)).toEqual(COLUMNS);
  });
});

describe("ai đọc nhật ký", () => {
  it("select on admin_events under the API role, per role of A, matches the cells of Hỏi-2", async () => {
    const { w } = await logWorld("ai_doc");
    const all = (await since(w, 0)).filter((e) => e.company_id === w.A).length;
    expect(all).toBeGreaterThan(0);
    const seen: Record<string, [string | null, number]> = {};
    for (const who of ["LA", "BA", "TL", "CA"] as const)
      seen[who] = await asPerson(w, who, w.A, async (c) => {
        const allowed = (await c.query("select app.allowed('viewAdminLog') as s")).rows[0] as {
          s: string | null;
        };
        const { rows } = await c.query("select count(*)::int as n from admin_events");
        return [allowed.s, (rows[0] as { n: number }).n];
      });
    expect(seen).toEqual({ LA: [null, 0], BA: [null, 0], TL: [null, 0], CA: ["company", all] });
  });
});

describe("chỉ thêm", () => {
  it("update, delete and truncate are refused to everyone, the table's owner included, and the log keeps its lines", async () => {
    const { w } = await logWorld("chi_them");
    const n = await lastId(w);
    const o = w.db.owner;
    for (const sql of [
      "update admin_events set item = 'x'",
      "delete from admin_events",
      "truncate admin_events",
    ]) {
      const err = await o.query(sql).then(
        () => null,
        (e: unknown) => e,
      );
      expect([sql, code(err)], "the owner changes the log").toEqual([sql, "42501"]);
    }
    for (const role of ["quy_hang_app", "quy_hang_login"]) {
      for (const sql of [
        `insert into admin_events (company_id, kind, part, change, item) values ('${w.A}', 'config', 'labels', 'add', 'Unit')`,
        "update admin_events set item = 'x'",
        "delete from admin_events",
      ]) {
        await o.query("begin");
        await o.query(`set local role ${role}`);
        await o.query(
          "select set_config('app.company_id', $1, true), set_config('app.user_id', $2, true)",
          [w.A, w.id.CA],
        );
        const err = await o.query(sql).then(
          () => null,
          (e: unknown) => e,
        );
        await o.query("rollback");
        expect([role, sql, code(err)], "API role edits the log").toEqual([role, sql, "42501"]);
      }
    }
    expect(await lastId(w)).toBe(n);
    // Only two roles hold a right on the table; anon and authenticated (Supabase) would need a grant of their own.
    const { rows } = await o.query<{ g: string; p: string }>(
      `select grantee as g, privilege_type as p from information_schema.role_table_grants
        where table_schema = 'public' and table_name = 'admin_events' and grantee <> current_user order by 1, 2`,
    );
    expect(rows.map((r) => `${r.g} ${r.p}`)).toEqual([
      "quy_hang_app SELECT",
      "quy_hang_identity INSERT",
      "quy_hang_identity SELECT",
    ]);
  });
});

describe("hai hàm", () => {
  it("vai API thêm, sửa, xoá thẳng admin_events đều bị từ chối và số dòng không đổi", async () => {
    const { w } = await logWorld("hai_ham_ghi");
    const n = await lastId(w);
    for (const sql of [
      `insert into admin_events (company_id, kind, part, change, item) values ('${w.A}', 'config', 'labels', 'add', 'Unit')`,
      "update admin_events set item = 'x'",
      "delete from admin_events",
    ]) {
      const err = await asPerson(w, "CA", w.A, (c) =>
        c.query(sql).then(
          () => null,
          (e: unknown) => e,
        ),
      );
      expect([sql, code(err)], "API role edits the log").toEqual([sql, "42501"]);
    }
    expect(await lastId(w)).toBe(n);
  });

  it("admin_log_people: members-list name, own profile name once gone, only for a reader of the log, only people of this company's log, two columns", async () => {
    const { w } = await logWorld("hai_ham_ten");
    // A current member is named as in the members list; one who left, by their own profile (Hỏi-6).
    await w.db.owner.query(
      "update company_members set name = '[Tên] CA ở sàn A' where company_id = $1 and user_id = $2",
      [w.A, w.id.CA],
    );
    await w.db.owner.query("delete from company_members where company_id = $1 and user_id = $2", [
      w.A,
      w.id.LA,
    ]);
    const people = (who: Person, ids: string[]) =>
      asPerson(w, who, w.A, async (c) => {
        const r = await c.query("select * from app.admin_log_people($1) order by name", [ids]);
        return {
          fields: r.rows.length > 0 ? Object.keys(r.rows[0] as object) : [],
          rows: r.rows as { user_id: string; name: string }[],
        };
      });
    const mine = await people("CA", [w.id.LA, w.id.CA]);
    expect(mine.fields).toEqual(["user_id", "name"]);
    expect(mine.rows).toEqual([
      { user_id: w.id.CA, name: "[Tên] CA ở sàn A" },
      { user_id: w.id.LA, name: "[Tên] LA" },
    ]);
    // Y belongs only to B: its id gives nothing in A.
    expect((await people("CA", [w.id.Y])).rows).toEqual([]);
    // Without viewAdminLog: nothing.
    expect((await people("BA", [w.id.LA, w.id.CA])).rows).toEqual([]);
  });

  it("both functions: owner quy_hang_identity, pinned search_path, no execute for public", async () => {
    const { w } = await logWorld("hai_ham_chu");
    const { rows } = await w.db.owner.query<{
      f: string;
      owner: string;
      cfg: string[];
      pub: boolean;
    }>(
      `select p.oid::regprocedure::text as f, r.rolname as owner, p.proconfig as cfg,
              has_function_privilege('public', p.oid, 'EXECUTE') as pub
         from pg_proc p join pg_roles r on r.oid = p.proowner
        where p.oid in ('app.admin_event_record()'::regprocedure, 'app.admin_log_people(uuid[])'::regprocedure)
        order by 1`,
    );
    expect(rows).toEqual([
      {
        f: "app.admin_event_record()",
        owner: "quy_hang_identity",
        cfg: ["search_path=pg_catalog, pg_temp"],
        pub: false,
      },
      {
        f: "app.admin_log_people(uuid[])",
        owner: "quy_hang_identity",
        cfg: ["search_path=pg_catalog, pg_temp"],
        pub: false,
      },
    ]);
  });

  it("company_id of a line is the source row's, even when the session names another company", async () => {
    const { w } = await logWorld("hai_ham_san");
    const from = await lastId(w);
    const o = w.db.owner;
    await o.query("begin");
    await o.query(
      "select set_config('app.company_id', $1, true), set_config('app.user_id', $2, true)",
      [w.B, w.id.X],
    );
    await o.query(
      "update company_members set roles = '{TeamLead}' where company_id = $1 and user_id = $2",
      [w.A, w.id.BA],
    );
    await o.query("commit");
    const lines = await since(w, from);
    expect(lines.map((e) => [e.company_id, e.subject_user, e.actor, e.actor_roles])).toEqual([
      [w.A, w.id.BA, w.id.X, ["ListAgent"]],
    ]);
  });
});

describe("sàn khác", () => {
  it("a person of B reads only B's lines; A's lines are not there for them", async () => {
    const { w } = await logWorld("san_khac");
    const lines = await since(w, 0);
    expect(lines.some((e) => e.company_id === w.A)).toBe(true);
    const ofB = lines.filter((e) => e.company_id === w.B).length;
    const seen = await asPerson(w, "Y", w.B, async (c) => {
      const { rows } = await c.query(
        "select count(*) filter (where company_id = $1)::int as a, count(*)::int as all from admin_events",
        [w.A],
      );
      return rows[0] as { a: number; all: number };
    });
    expect(seen).toEqual({ a: 0, all: ofB });
  });
});

describe("không số", () => {
  it("item holds at most 80 characters, and no column of the log is free text but item", async () => {
    const { w } = await logWorld("khong_so");
    const err = await w.db.owner
      .query(
        "insert into admin_events (company_id, kind, part, change, item) values ($1, 'config', 'labels', 'add', $2)",
        [w.A, "x".repeat(81)],
      )
      .then(
        () => null,
        (e: unknown) => e,
      );
    expect(code(err)).toBe("23514");
    const { rows } = await w.db.owner.query<{ c: string; t: string }>(
      `select column_name as c, data_type as t from information_schema.columns
        where table_schema = 'public' and table_name = 'admin_events' and data_type in ('text', 'character varying')
        order by ordinal_position`,
    );
    expect(rows.map((r) => r.c)).toEqual(["kind", "part", "change", "item", "reveal_from"]);
  });
});

// ---- GET /api/v1/admin-log on lines the real triggers wrote.

/** Reads every page of the log as `cookie`; the sizes of the pages and every line in order. */
async function readAll(
  api: Awaited<ReturnType<typeof logWorld>>["api"],
  cookie: string,
  kind = "",
) {
  const sizes: number[] = [];
  const entries: AdminLogBody["entries"] = [];
  const bodies: string[] = [];
  let after: string | null = null;
  for (;;) {
    const q = new URLSearchParams();
    if (kind) q.set("kind", kind);
    if (after) q.set("after", after);
    const res = await api.adminLog.read(
      req(`${ORIGIN}/api/v1/admin-log?${q}`, "GET", undefined, cookie),
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    bodies.push(text);
    const body = JSON.parse(text) as AdminLogBody;
    sizes.push(body.entries.length);
    entries.push(...body.entries);
    if (!body.next) break;
    after = body.next;
  }
  return { sizes, entries, bodies };
}

/** A's log as the owner reads it, newest first. */
async function idsOfA(w: World, kinds?: string[]): Promise<number[]> {
  const { rows } = await w.db.owner.query<{ id: number }>(
    `select id::int as id from admin_events where company_id = $1 and ($2::text[] is null or kind = any($2))
      order by at desc, id desc`,
    [w.A, kinds ?? null],
  );
  return rows.map((r) => r.id);
}

describe("đọc nhật ký", () => {
  it("120 lines written by the triggers through the API: 50 newest first, then 50, then 20; names from the members list, «Hệ thống», the profile name once gone", async () => {
    const { w, api, signIn } = await logWorld("doc");
    const f = await revealFixture(w);
    await w.db.owner.query(
      "update company_members set name = '[Tên] CA ở sàn A' where company_id = $1 and user_id = $2",
      [w.A, w.id.CA],
    );
    const ca = await signIn("CA", w.A);
    const tl = await signIn("TL", w.A);
    // The world's five members of A are five person-less lines; five invitations by CA.
    for (let i = 1; i <= 5; i++)
      expect(
        (
          await api.members.invite(
            req(
              `${ORIGIN}/api/v1/members`,
              "POST",
              { email: `moi-${i}@example.test`, name: `[Tên] Mới 0${i}`, roles: ["BuyerAgent"] },
              ca,
            ),
          )
        ).ok,
      ).toBe(true);
    for (let i = 0; i < 60; i++) {
      const roles = i % 2 === 0 ? ["BuyerAgent", "TeamLead"] : ["BuyerAgent"];
      const seen = await rolesNow(w, w.id.BA);
      const res = await api.members.setRoles(
        req(`${ORIGIN}/api/v1/members/${w.id.BA}/roles`, "PUT", { seen, roles }, ca),
        w.id.BA,
      );
      expect(res.ok).toBe(true);
    }
    const layerAt = `${ORIGIN}/api/v1/company-layer`;
    const added = await api.layer.add(
      req(`${layerAt}/labels`, "POST", { concept: "Unit", label: "Lô 0" }, ca),
      "labels",
    );
    const label = ((await added.json()) as { id: string }).id;
    for (let i = 1; i < 30; i++)
      expect(
        (
          await api.layer.edit(
            req(`${layerAt}/labels/${label}`, "PATCH", { label: `Lô ${i}` }, ca),
            "labels",
            label,
          )
        ).ok,
      ).toBe(true);
    const listing = f.listings[0]!;
    for (let i = 0; i < 10; i++) {
      expect(
        (
          await api.owners.reveal(
            req(
              `${ORIGIN}/api/v1/listings/${listing}/owners/${f.own}/reveal`,
              "POST",
              undefined,
              tl,
            ),
            listing,
            f.own,
          )
        ).status,
      ).toBe(200);
      expect(
        (
          await api.contacts.reveal(
            req(`${ORIGIN}/api/v1/contacts/${f.loose}/reveal`, "POST", undefined, tl),
            f.loose,
          )
        ).status,
      ).toBe(200);
    }
    // TL leaves the company: their lines keep the name of their own profile (Hỏi-6).
    await w.db.owner.query("delete from company_members where company_id = $1 and user_id = $2", [
      w.A,
      w.id.TL,
    ]);
    const want = await idsOfA(w);
    expect(want).toHaveLength(120);

    const all = await readAll(api, ca);
    expect(
      all.entries.slice(0, 50).map((e) => e.id),
      "oldest first",
    ).toEqual(want.slice(0, 50));
    expect(all.sizes).toEqual([50, 50, 20]);
    expect(
      all.entries.map((e) => e.id),
      "oldest first",
    ).toEqual(want);
    const byId = new Map(all.entries.map((e) => [e.id, e]));
    const { rows } = await w.db.owner.query<{ id: number; actor: string | null; kind: string }>(
      "select id::int as id, actor::text, kind from admin_events where company_id = $1",
      [w.A],
    );
    const who = (id: string | null) =>
      id === null
        ? "Hệ thống"
        : id === w.id.CA
          ? "[Tên] CA ở sàn A"
          : id === w.id.TL
            ? "[Tên] TL"
            : "?";
    for (const r of rows) expect([r.id, byId.get(r.id)!.actorName]).toEqual([r.id, who(r.actor)]);
    // A reveal on the unit record names the unit by its code (Hỏi-3), read through the listings module.
    expect(all.entries.some((e) => /^Xem số chủ nhà · Căn \S/.test(e.sentence))).toBe(true);

    const vai = await readAll(api, ca, "roles");
    expect(vai.entries.map((e) => e.id)).toEqual(
      await idsOfA(w, ["member-invited", "member-roles"]),
    );
    expect(vai.sizes).toEqual([50, 20]);
  });
});

describe("ai đọc nhật ký", () => {
  it("GET /api/v1/admin-log per role of A: the company admin reads the lines, the others get one 403 body", async () => {
    const { w, api, signIn } = await logWorld("ai_doc_get");
    const seen: Record<string, [number, string]> = {};
    for (const who of ["LA", "BA", "TL", "CA"] as const) {
      const res = await api.adminLog.read(
        req(`${ORIGIN}/api/v1/admin-log`, "GET", undefined, await signIn(who, w.A)),
      );
      const text = await res.text();
      seen[who] = [
        res.status,
        res.status === 200 ? String((JSON.parse(text) as AdminLogBody).entries.length) : text,
      ];
    }
    const n = String((await idsOfA(w)).length);
    expect(seen).toEqual({
      LA: [403, '{"error":"forbidden"}'],
      BA: [403, '{"error":"forbidden"}'],
      TL: [403, '{"error":"forbidden"}'],
      CA: [200, n],
    });
  });
});

describe("sàn khác", () => {
  it("GET of a company admin of B answers B's lines only", async () => {
    const { w, api, signIn } = await logWorld("san_khac_get");
    const { rows } = await w.db.owner.query<{ id: number }>(
      "select id::int as id from admin_events where company_id = $1 order by at desc, id desc",
      [w.B],
    );
    const ofB = await readAll(api, await signIn("Y", w.B));
    expect(ofB.entries.map((e) => e.id)).toEqual(rows.map((r) => r.id));
    const a = new Set(await idsOfA(w));
    expect(ofB.entries.filter((e) => a.has(e.id))).toEqual([]);
  });
});

describe("không số", () => {
  it("no answer of GET carries a string of ten digits, though the company's contacts and reveals do have numbers", async () => {
    const { w, api, signIn } = await logWorld("khong_so_get");
    const f = await revealFixture(w);
    const tl = await signIn("TL", w.A);
    const listing = f.listings[0]!;
    await api.owners.reveal(
      req(`${ORIGIN}/api/v1/listings/${listing}/owners/${f.own}/reveal`, "POST", undefined, tl),
      listing,
      f.own,
    );
    await api.contacts.reveal(
      req(`${ORIGIN}/api/v1/contacts/${f.loose}/reveal`, "POST", undefined, tl),
      f.loose,
    );
    const all = await readAll(api, await signIn("CA", w.A));
    expect(all.entries.length).toBeGreaterThan(2);
    for (const body of all.bodies) expect(body).not.toMatch(/\d{10}/);
  });
});

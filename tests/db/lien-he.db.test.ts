// Row 13a (lien-he-tren-luoi, _acceptance/lien-he-tren-luoi/evals.yaml — the database halves of the contact commands),
// on this lane's Postgres (migration 028). The /api/v1/contacts handlers run against the database through withCompany
// under the API role; only the action door is a stand-in that gives each person the scope the permission table gives
// their role. Company A: LA (ListAgent), BA (BuyerAgent), TL (TeamLead), CA (CompanyAdmin), X (ListAgent);
// company B: Y. Fixtures are written as the owner.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ActionName } from "@/modules/identity";
import { withCompany } from "@/modules/identity/with-company";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import type { ContactList, ContactListItem } from "@/modules/contacts";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";
let w: World;
let h: ReturnType<typeof createContactsHandlers>;
let clock = 0;

/** The stand-in door: who calls comes from a header; the scope is the widest cell of their roles, as app.allowed reads it. */
async function door(req: Request, action: ActionName) {
  const who = req.headers.get("x-who") as Person;
  const company = req.headers.get("x-company")!;
  const r = await w.db.owner.query<{ scope: string | null }>(
    `select max(p.scope) as scope from app.permissions p join company_members m on p.role = any (m.roles)
      where m.company_id = $1 and m.user_id = $2 and p.action = $3`,
    [company, w.id[who], action],
  );
  const scope = r.rows[0]?.scope ?? null;
  if (!scope) return "forbidden" as const;
  return {
    pool: w.pool,
    ctx: { userId: w.id[who], companyId: company },
    scope: scope as "own" | "company",
  };
}

function call(
  who: Person,
  method: string,
  path: string,
  body?: unknown,
  company?: string,
): Request {
  return new Request(`${ORIGIN}/api/v1/contacts${path}`, {
    method,
    headers: { "content-type": "application/json", "x-who": who, "x-company": company ?? w.A },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

const json = async <T>(res: Response) => (await res.json()) as T;

async function add(who: Person, input: Record<string, unknown>): Promise<ContactListItem> {
  const res = await h.create(call(who, "POST", "", input));
  expect(res.status).toBe(201);
  return json<ContactListItem>(res);
}

const base = (name: string, phone: string) => ({
  fullName: name,
  contactTypes: ["Buyer"],
  phones: [phone],
});

beforeAll(async () => {
  w = await world("lien_he");
  for (const k of ["LA", "BA", "TL", "CA", "X"] as const)
    await w.db.owner.query(
      "update company_members set name = $1 where company_id = $2 and user_id = $3",
      [`[Tên] ${k}`, w.A, w.id[k]],
    );
  // Y is a team lead of company B for the cases that knock from another company; each case runs on its own too.
  await w.db.owner.query(
    "update company_members set roles = '{CompanyAdmin,TeamLead}' where company_id = $1 and user_id = $2",
    [w.B, w.id.Y],
  );
  h = createContactsHandlers({ door, withCompany, now: () => clock });
}, 120_000);

afterAll(async () => {
  await dropWorld(w);
});

describe("lien-he — the contact commands on the database", () => {
  it("thêm: 201 with normalised numbers, the adder in charge, empty fields blank", async () => {
    const c = await add("BA", {
      ...base("[Tên] Khách 01", "+84 900 000 031"),
      email: "",
      notes: "  ",
    });
    expect(c.phoneTail).toBe("031");
    expect(c.phoneCount).toBe(1);
    expect(c.ownerMemberId).toBe(w.id.BA);
    expect(c.ownerMember).toBe("[Tên] BA");
    expect(c.createdBy).toBe("[Tên] BA");
    expect(c.email).toBe("");
    expect(c.leadSource).toBeNull();
    expect(c.mine && c.canEdit && c.canReveal).toBe(true);
    expect(JSON.stringify(c)).not.toMatch(/0900000031|900000031/);
  });

  it("thêm: a number of an active contact → 409 number-taken with its id, name and which number", async () => {
    const first = await add("LA", base("[Tên] Khách 02", "0900000032"));
    const res = await h.create(
      call("X", "POST", "", {
        ...base("[Tên] Khác", "0900000039"),
        phones: ["0900000039", "0900 000 032"],
      }),
    );
    expect(res.status).toBe(409);
    const body = await json<{
      error: string;
      taken: { id: string; fullName: string; index: number };
    }>(res);
    expect(body).toEqual({
      error: "number-taken",
      taken: { id: first.id, fullName: "[Tên] Khách 02", index: 1 },
    });
  });

  it("thêm: invalid email → 400 invalid with the field", async () => {
    const res = await h.create(
      call("LA", "POST", "", { ...base("[Tên] Khách 03", "0900000033"), email: "khong-phai" }),
    );
    expect(res.status).toBe(400);
    expect(await json(res)).toEqual({
      error: "invalid",
      problems: [{ field: "email", why: "invalid" }],
    });
  });

  it("danh sách: one GET gives every active contact with three digits only, names of who is in charge", async () => {
    await add("BA", base("[Tên] Danh sách 01", "0900000061"));
    await add("LA", base("[Tên] Danh sách 02", "0900000062"));
    const res = await h.list(call("X", "GET", ""));
    expect(res.status).toBe(200);
    const list = await json<ContactList>(res);
    expect(list.contacts.length).toBeGreaterThanOrEqual(2);
    // Ids masked first, as owners-http.test.ts does: a random id may hold nine digits in a row.
    expect(
      JSON.stringify(list).replace(
        /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g,
        "‹id›",
      ),
    ).not.toMatch(/\d{9,}/);
    const k01 = list.contacts.find((c) => c.fullName === "[Tên] Danh sách 01")!;
    expect(k01.ownerMember).toBe("[Tên] BA");
    expect(k01.mine || k01.canEdit || k01.canReveal).toBe(false);
    expect(list.team).toBeUndefined();
    expect(list.may).toEqual({ add: true, edit: "own", remove: "own", merge: false });
    const lead = await json<ContactList>(await h.list(call("TL", "GET", "")));
    expect(lead.team?.map((m) => m.name).sort()).toEqual([
      "[Tên] BA",
      "[Tên] CA",
      "[Tên] LA",
      "[Tên] TL",
      "[Tên] X",
    ]);
    expect(lead.contacts.every((c) => c.canEdit && c.canReveal)).toBe(true);
  });

  it("ai làm được gì: the company admin is turned away before any query", async () => {
    const res = await h.list(call("CA", "GET", ""));
    expect(res.status).toBe(403);
    expect(await res.text()).toBe('{"error":"forbidden"}');
  });

  it("sàn khác: company B reads none of A's contacts and cannot touch one", async () => {
    const mine = await add("LA", base("[Tên] Khách 04", "0900000034"));
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] YB', '{TeamLead}') on conflict do nothing",
      [w.B, w.id.X],
    );
    await w.db.owner.query(
      "update company_members set roles = '{CompanyAdmin,TeamLead}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    const list = await json<ContactList>(await h.list(call("Y", "GET", "", undefined, w.B)));
    expect(list.contacts).toEqual([]);
    const res = await h.update(
      call("Y", "PATCH", `/${mine.id}`, { version: 1, fullName: "[Tên] Đổi" }, w.B),
      mine.id,
    );
    expect(res.status).toBe(404);
  });

  it("sửa: no phones in the body leaves the numbers; the version grows by one", async () => {
    const c = await add("LA", {
      ...base("[Tên] Khách 05", "0900000035"),
      phones: ["0900000035", "0900000036"],
    });
    const res = await h.update(
      call("LA", "PATCH", `/${c.id}`, { version: 1, notes: "Gọi sau 18 giờ" }),
      c.id,
    );
    expect(res.status).toBe(200);
    const after = await json<ContactListItem>(res);
    expect(after.version).toBe(2);
    expect(after.notes).toBe("Gọi sau 18 giờ");
    expect(after.phoneCount).toBe(2);
    const shown = await json<{ phones: string[] }>(
      await h.reveal(call("LA", "POST", `/${c.id}/reveal`), c.id),
    );
    expect(shown.phones).toEqual(["0900000035", "0900000036"]);
  });

  it("sửa: stale version → 409 conflict with the current row and the editor's name", async () => {
    const c = await add("LA", base("[Tên] Khách 06", "0900000037"));
    expect(
      (
        await h.update(
          call("TL", "PATCH", `/${c.id}`, { version: 1, fullName: "[Tên] Khách 06b" }),
          c.id,
        )
      ).status,
    ).toBe(200);
    const res = await h.update(
      call("LA", "PATCH", `/${c.id}`, { version: 1, fullName: "[Tên] Khách 06c" }),
      c.id,
    );
    expect(res.status).toBe(409);
    const body = await json<{ error: string; latest: ContactListItem; by: string }>(res);
    expect(body.error).toBe("conflict");
    expect(body.latest.fullName).toBe("[Tên] Khách 06b");
    expect(body.latest.version).toBe(2);
    expect(body.by).toBe("[Tên] TL");
  });

  it("sửa: a second number another contact keeps → 409 number-taken", async () => {
    const a = await add("LA", base("[Tên] Khách 07", "0900000041"));
    await add("X", base("[Tên] Khách 08", "0900000042"));
    const res = await h.update(
      call("LA", "PATCH", `/${a.id}`, { version: 1, phones: ["0900000041", "0900000042"] }),
      a.id,
    );
    expect(res.status).toBe(409);
    expect((await json<{ error: string; taken: { index: number } }>(res)).taken.index).toBe(1);
  });

  it("sửa: ownerMember from the own scope → 403 and nothing changes; the team lead hands it over", async () => {
    const c = await add("LA", base("[Tên] Khách 09", "0900000043"));
    const refused = await h.update(
      call("LA", "PATCH", `/${c.id}`, { version: 1, ownerMember: w.id.X }),
      c.id,
    );
    expect(refused.status).toBe(403);
    const other = await h.update(call("X", "PATCH", `/${c.id}`, { version: 1, notes: "x" }), c.id);
    expect(other.status).toBe(403);
    const handed = await h.update(
      call("TL", "PATCH", `/${c.id}`, { version: 1, ownerMember: w.id.X }),
      c.id,
    );
    expect(handed.status).toBe(200);
    const after = await json<ContactListItem>(handed);
    expect(after.ownerMember).toBe("[Tên] X");
    const asX = await json<ContactList>(await h.list(call("X", "GET", "")));
    expect(asX.contacts.find((r) => r.id === c.id)?.canEdit).toBe(true);
    const asLA = await json<ContactList>(await h.list(call("LA", "GET", "")));
    expect(asLA.contacts.find((r) => r.id === c.id)?.canEdit).toBe(false);
  });

  it("hiện số: reveal marks once in the same transaction; someone not in charge gets 403", async () => {
    const c = await add("LA", base("[Tên] Khách 10", "0900000044"));
    const res = await h.reveal(call("LA", "POST", `/${c.id}/reveal`), c.id);
    expect(res.status).toBe(200);
    expect(await json(res)).toEqual({ phones: ["0900000044"] });
    const marks = await w.db.owner.query(
      "select count(*)::int as n from contact_phone_reveals where contact_id = $1",
      [c.id],
    );
    expect(marks.rows[0]).toEqual({ n: 1 });
    expect((await h.reveal(call("X", "POST", `/${c.id}/reveal`), c.id)).status).toBe(403);
  });

  it("xoá: 204, the row stays marked removed and leaves the list; its number is free again", async () => {
    const c = await add("LA", base("[Tên] Khách 11", "0900000045"));
    expect((await h.remove(call("X", "DELETE", `/${c.id}`), c.id)).status).toBe(403);
    expect((await h.remove(call("LA", "DELETE", `/${c.id}`), c.id)).status).toBe(204);
    const row = await w.db.owner.query("select removed_by from contacts where id = $1", [c.id]);
    expect(row.rows[0]).toEqual({ removed_by: w.id.LA });
    const list = await json<ContactList>(await h.list(call("LA", "GET", "")));
    expect(list.contacts.some((r) => r.id === c.id)).toBe(false);
    await add("X", base("[Tên] Khách 11b", "0900000045"));
  });

  it("xoá: the owner of two listings → 409 still-owner {units: 2}", async () => {
    const c = await add("TL", base("[Tên] Chủ 12", "0900000046"));
    for (let i = 0; i < 2; i += 1) {
      const id = crypto.randomUUID();
      await w.db.owner.query(
        "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
        [id, w.A],
      );
      await w.db.owner.query(
        `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
         values ($1, $2, $3, 'Seller', $4)`,
        [w.A, c.id, id, w.id.TL],
      );
    }
    const res = await h.remove(call("TL", "DELETE", `/${c.id}`), c.id);
    expect(res.status).toBe(409);
    expect(await json(res)).toEqual({ error: "still-owner", units: 2 });
  });

  it("tra số: answers an id only, never a number; 9 digits → 400; the 31st in a minute → 429", async () => {
    const c = await add("LA", base("[Tên] Khách 13", "0900000047"));
    const found = await h.lookup(call("BA", "POST", "/lookup", { phone: "0900 000 047" }));
    expect(found.status).toBe(200);
    expect(await json(found)).toEqual({ id: c.id });
    expect(
      await json(await h.lookup(call("BA", "POST", "/lookup", { phone: "0900000048" }))),
    ).toEqual({ id: null });
    expect((await h.lookup(call("BA", "POST", "/lookup", { phone: "090000004" }))).status).toBe(
      400,
    );
    for (let i = 0; i < 28; i += 1)
      await h.lookup(call("BA", "POST", "/lookup", { phone: "0900000047" }));
    expect((await h.lookup(call("BA", "POST", "/lookup", { phone: "0900000047" }))).status).toBe(
      429,
    );
    clock += 60_000;
    expect((await h.lookup(call("BA", "POST", "/lookup", { phone: "0900000047" }))).status).toBe(
      200,
    );
  });

  /** A listing of A, and the contact recorded as its owner (written as the owner of the database). */
  async function owns(contactId: string): Promise<string> {
    const id = crypto.randomUUID();
    await w.db.owner.query(
      "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
      [id, w.A],
    );
    await w.db.owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, 'Seller', $4)`,
      [w.A, contactId, id, w.id.TL],
    );
    return id;
  }

  it("gộp: B into A keeps A's name and member in charge, fills A's blanks, joins notes, numbers and types", async () => {
    const a = await add("LA", {
      ...base("[Tên] Gộp A", "0900000051"),
      contactTypes: ["Seller"],
      notes: "Ghi chú A",
    });
    const b = await add("X", {
      ...base("[Tên] Gộp B", "0900000052"),
      phones: ["0900000052", "0900000053"],
      email: "b@example.com",
      leadSource: "Referral",
      notes: "Ghi chú B",
    });
    const res = await h.merge(
      call("TL", "POST", `/${a.id}/merge`, { from: b.id, version: 1 }),
      a.id,
    );
    expect(res.status).toBe(200);
    const kept = await json<ContactListItem>(res);
    expect(kept.fullName).toBe("[Tên] Gộp A");
    expect(kept.ownerMemberId).toBe(w.id.LA);
    expect(kept.email).toBe("b@example.com");
    expect(kept.leadSource).toBe("Referral");
    expect(kept.notes).toBe("Ghi chú A\nGhi chú B");
    expect(kept.contactTypes).toEqual(["Seller", "Buyer"]);
    expect(kept.version).toBe(2);
    const shown = await json<{ phones: string[] }>(
      await h.reveal(call("TL", "POST", `/${a.id}/reveal`), a.id),
    );
    expect(shown.phones).toEqual(["0900000051", "0900000052", "0900000053"]);
    const gone = await w.db.owner.query(
      "select merged_into, removed_by from contacts where id = $1",
      [b.id],
    );
    expect(gone.rows[0]).toEqual({ merged_into: a.id, removed_by: w.id.TL });
    // A number of B now names A.
    expect(
      await json(await h.lookup(call("TL", "POST", "/lookup", { phone: "0900000052" }))),
    ).toEqual({ id: a.id });
  });

  it("gộp: B's owner links close (the merger, now) and open on A, except a listing A already owns", async () => {
    const a = await add("TL", base("[Tên] Gộp C", "0900000054"));
    const b = await add("TL", base("[Tên] Gộp D", "0900000055"));
    const both = await owns(a.id);
    await w.db.owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, 'Seller', $4)`,
      [w.A, b.id, both, w.id.TL],
    );
    const onlyB = await owns(b.id);
    const res = await h.merge(
      call("TL", "POST", `/${a.id}/merge`, { from: b.id, version: 1 }),
      a.id,
    );
    expect(res.status).toBe(200);
    expect((await json<ContactListItem>(res)).ownerListings.sort()).toEqual([both, onlyB].sort());
    const links = await w.db.owner.query<{
      contact_id: string;
      listing_id: string;
      removed_by: string | null;
    }>(
      "select contact_id, listing_id, removed_by from listing_owners where contact_id = any ($1) order by created_at",
      [[a.id, b.id]],
    );
    expect(
      links.rows.filter((r) => r.contact_id === b.id).every((r) => r.removed_by === w.id.TL),
    ).toBe(true);
    expect(links.rows.filter((r) => r.contact_id === a.id && r.listing_id === both)).toHaveLength(
      1,
    );
  });

  it("gộp: itself → 400; a removed or other-company contact → 404; a ListAgent → 403; nothing changes", async () => {
    const a = await add("TL", base("[Tên] Gộp E", "0900000056"));
    const b = await add("TL", base("[Tên] Gộp F", "0900000057"));
    expect(
      (await h.merge(call("TL", "POST", `/${a.id}/merge`, { from: a.id, version: 1 }), a.id))
        .status,
    ).toBe(400);
    expect((await h.remove(call("TL", "DELETE", `/${b.id}`), b.id)).status).toBe(204);
    expect(
      (await h.merge(call("TL", "POST", `/${a.id}/merge`, { from: b.id, version: 1 }), a.id))
        .status,
    ).toBe(404);
    const c = await add("TL", base("[Tên] Gộp G", "0900000058"));
    expect(
      (await h.merge(call("LA", "POST", `/${a.id}/merge`, { from: c.id, version: 1 }), a.id))
        .status,
    ).toBe(403);
    expect(
      (await h.merge(call("Y", "POST", `/${a.id}/merge`, { from: c.id, version: 1 }, w.B), a.id))
        .status,
    ).toBe(404);
    const after = await w.db.owner.query(
      "select version from contacts where id = any ($1) order by id",
      [[a.id, c.id]],
    );
    expect(after.rows.map((r: { version: number }) => r.version)).toEqual([1, 1]);
  });

  it("gộp: stale version → 409 conflict", async () => {
    const a = await add("TL", base("[Tên] Gộp H", "0900000059"));
    const b = await add("TL", base("[Tên] Gộp I", "0900000060"));
    expect(
      (await h.update(call("TL", "PATCH", `/${a.id}`, { version: 1, notes: "đổi" }), a.id)).status,
    ).toBe(200);
    const res = await h.merge(
      call("TL", "POST", `/${a.id}/merge`, { from: b.id, version: 1 }),
      a.id,
    );
    expect(res.status).toBe(409);
    expect((await json<{ error: string }>(res)).error).toBe("conflict");
  });
});

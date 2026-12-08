// Row 13a (lien-he-tren-luoi, _acceptance/lien-he-tren-luoi/evals.yaml — the database halves of the contact commands),
// on this lane's Postgres (migration 028). The /api/v1/contacts handlers run against the database through withCompany
// under the API role; only the action door is a stand-in that gives each person the scope the permission table gives
// their role. Company A: LA (ListAgent), BA (BuyerAgent), TL (TeamLead), CA (CompanyAdmin), X (ListAgent);
// company B: Y. Fixtures are written as the owner.
import { execFileSync } from "node:child_process";
import { cpSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ActionName } from "@/modules/identity";
import { withCompany } from "@/modules/identity/with-company";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { createOwnersHandlers } from "@/modules/contacts/owners-http";
import type { ContactList, ContactListItem } from "@/modules/contacts";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { startOwnCluster, type OwnCluster } from "./rieng-cum";
import { tempDir } from "../support/temp-dir";

vi.mock("server-only", () => ({}));

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const ORIGIN = "http://127.0.0.1:3485";
let w: World;
let h: ReturnType<typeof createContactsHandlers>;
let o: ReturnType<typeof createOwnersHandlers>;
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

/** Adds a contact in `company` through the create command. */
async function addIn(
  who: Person,
  company: string,
  input: Record<string, unknown>,
): Promise<ContactListItem> {
  const res = await h.create(call(who, "POST", "", input, company));
  expect(res.status).toBe(201);
  return json<ContactListItem>(res);
}

let companies = 0;
/** A company of its own with the five people of A in their roles of A, so a case counts only its own rows. */
async function freshCompany(): Promise<string> {
  companies += 1;
  const id = (
    await w.db.owner.query<{ id: string }>(
      "insert into companies (name) values ($1) returning id",
      [`[Sàn riêng ${companies}]`],
    )
  ).rows[0]!.id;
  const roles: [Person, string][] = [
    ["LA", "ListAgent"],
    ["BA", "BuyerAgent"],
    ["TL", "TeamLead"],
    ["CA", "CompanyAdmin"],
    ["X", "ListAgent"],
  ];
  for (const [k, role] of roles)
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, w.id[k], `[Tên] ${k}`, [role]],
    );
  return id;
}

/** Runs `sql` as `userId` in `company` under the API role and commits; a refusal answers its SQLSTATE. */
async function asUser(
  userId: string,
  company: string,
  sql: string,
  params: unknown[] = [],
): Promise<{ rows: Record<string, unknown>[]; rowCount: number } | string> {
  try {
    return await withCompany(w.pool, { userId, companyId: company }, async (c) => {
      const r = await c.query(sql, params);
      return { rows: r.rows as Record<string, unknown>[], rowCount: r.rowCount ?? 0 };
    });
  } catch (err) {
    return (err as { code?: string }).code ?? "error";
  }
}

/** Every contact of `company` as the owner sees it: what a command may change. */
async function snapshot(company: string): Promise<Map<string, string>> {
  const r = await w.db.owner.query<{ id: string; v: string }>(
    `select id, concat_ws('|', version, full_name, phones, notes, owner_member, removed_at, merged_into) as v
       from contacts where company_id = $1`,
    [company],
  );
  return new Map(r.rows.map((x) => [x.id, x.v]));
}

/** Rows added or changed between two snapshots. */
function changed(before: Map<string, string>, after: Map<string, string>): number {
  let n = 0;
  for (const [id, v] of after) if (before.get(id) !== v) n += 1;
  return n;
}

/** A listing of `company`, kept by `keeper` when given (written as the owner of the database). */
async function listingIn(company: string, keeper?: string): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    keeper
      ? "insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên]')"
      : "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
    keeper ? [id, company, keeper] : [id, company],
  );
  return id;
}

/** Records `contact` as an owner of `listing` (written as the owner of the database). */
async function ownerLink(
  company: string,
  contact: string,
  listing: string,
  by: string,
  type = "Seller",
) {
  await w.db.owner.query(
    `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, $4, $5)`,
    [company, contact, listing, type, by],
  );
}

/** The row of one contact as the owner sees it. */
async function contactRow(id: string) {
  return (
    await w.db.owner.query<{
      phones: string;
      email: string | null;
      lead_source: string | null;
      notes: string | null;
      created_by: string;
      owner_member: string;
      updated_by: string | null;
      updated_at: Date | null;
      removed_at: Date | null;
      removed_by: string | null;
      merged_into: string | null;
      contact_types: string[];
      version: number;
    }>(
      `select phones, email, lead_source, notes, created_by, owner_member, updated_by, updated_at, removed_at,
              removed_by, merged_into, contact_types, version from contacts where id = $1`,
      [id],
    )
  ).rows[0]!;
}

/** The id app.contact_for_phone gives `who` in `company` for `digits`, under the API role. */
async function contactForPhone(who: Person, company: string, digits: string) {
  const r = await asUser(w.id[who], company, "select app.contact_for_phone($1) as id", [digits]);
  return typeof r === "string" ? r : (r.rows[0]!.id as string | null);
}

async function marks(company: string): Promise<number> {
  const r = await w.db.owner.query<{ n: number }>(
    "select count(*)::int as n from contact_phone_reveals where company_id = $1",
    [company],
  );
  return r.rows[0]!.n;
}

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
  o = createOwnersHandlers({ door, withCompany });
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

  it("thêm: the buyer agent's contact of AC-3 is one row with both numbers, e-mail, source and note; blanks also save", async () => {
    const C = await freshCompany();
    const c = await addIn("BA", C, {
      fullName: "[Tên] Khách 01",
      contactTypes: ["Buyer"],
      phones: ["0900 000 031", "+84 900 000 032"],
      email: "khach01@example.com",
      leadSource: "Referral",
      notes: "Gọi sau 18 giờ",
    });
    const row = await contactRow(c.id);
    expect(row).toMatchObject({
      phones: "0900000031, 0900000032",
      email: "khach01@example.com",
      lead_source: "Referral",
      notes: "Gọi sau 18 giờ",
      created_by: w.id.BA,
      owner_member: w.id.BA,
    });
    const blank = await addIn("BA", C, base("[Tên] Khách 01b", "0900000033"));
    expect(await contactRow(blank.id)).toMatchObject({
      phones: "0900000033",
      email: null,
      lead_source: null,
      notes: null,
    });
    expect((await snapshot(C)).size).toBe(2);
  });

  it("thêm: a number that is another active contact's SECOND number → 409 with that contact's id; the count stays", async () => {
    const C = await freshCompany();
    const first = await addIn("LA", C, {
      ...base("[Tên] Khách 02", "0900000034"),
      phones: ["0900000034", "0900000035"],
    });
    const before = await snapshot(C);
    const res = await h.create(call("X", "POST", "", base("[Tên] Khác", "0900 000 035"), C));
    expect(res.status).toBe(409);
    expect(await json(res)).toEqual({
      error: "number-taken",
      taken: { id: first.id, fullName: "[Tên] Khách 02", index: 0 },
    });
    expect(await snapshot(C)).toEqual(before);
  });

  it("thêm: the number of a removed contact can be added again as a new contact", async () => {
    const C = await freshCompany();
    const old = await addIn("LA", C, base("[Tên] Khách cũ", "0900000036"));
    expect((await h.remove(call("LA", "DELETE", `/${old.id}`, undefined, C), old.id)).status).toBe(
      204,
    );
    const again = await addIn("BA", C, base("[Tên] Khách mới", "0900000036"));
    expect(again.id).not.toBe(old.id);
    expect(await contactForPhone("BA", C, "0900000036")).toBe(again.id);
  });

  it("thêm: two POSTs of the same number in two transactions at once give one contact", async () => {
    const C = await freshCompany();
    const [a, b] = await Promise.all([
      h.create(call("LA", "POST", "", base("[Tên] Cùng lúc A", "0900000037"), C)),
      h.create(call("BA", "POST", "", base("[Tên] Cùng lúc B", "0900000037"), C)),
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    const active = await w.db.owner.query<{ n: number }>(
      "select count(*)::int as n from contacts where company_id = $1 and phone_key = '0900000037' and removed_at is null",
      [C],
    );
    expect(active.rows[0]).toEqual({ n: 1 });
  });

  it("danh sách: a company of 12 contacts, one removed and one merged — GET gives exactly the 10 written in advance", async () => {
    const C = await freshCompany();
    // Written before the code: twelve contacts; «11» is removed by the one who added it, «12» is merged into «10».
    const NAMES = Array.from(
      { length: 12 },
      (_, i) => `[Tên] Danh sách ${String(i + 1).padStart(2, "0")}`,
    );
    const SHOWN = [
      "[Tên] Danh sách 01",
      "[Tên] Danh sách 02",
      "[Tên] Danh sách 03",
      "[Tên] Danh sách 04",
      "[Tên] Danh sách 05",
      "[Tên] Danh sách 06",
      "[Tên] Danh sách 07",
      "[Tên] Danh sách 08",
      "[Tên] Danh sách 09",
      "[Tên] Danh sách 10",
    ];
    const ids = new Map<string, string>();
    for (const [i, name] of NAMES.entries()) {
      const c = await addIn(i % 2 === 0 ? "BA" : "LA", C, base(name, `09000000${71 + i}`));
      ids.set(name, c.id);
    }
    const removed = ids.get("[Tên] Danh sách 11")!;
    expect(
      (await h.remove(call("BA", "DELETE", `/${removed}`, undefined, C), removed)).status,
    ).toBe(204);
    const kept = ids.get("[Tên] Danh sách 10")!;
    const merged = ids.get("[Tên] Danh sách 12")!;
    expect(
      (await h.merge(call("TL", "POST", `/${kept}/merge`, { from: merged, version: 1 }, C), kept))
        .status,
    ).toBe(200);
    // The rows are still in the table: removal and merge only mark them.
    expect((await snapshot(C)).size).toBe(12);
    const want = SHOWN.map((n) => ids.get(n)!).sort();
    for (const who of ["LA", "BA", "TL"] as const) {
      const res = await h.list(call(who, "GET", "", undefined, C));
      expect(res.status).toBe(200);
      const list = await json<ContactList>(res);
      expect(list.contacts.map((c) => c.id).sort(), `${who}: the set of ids`).toEqual(want);
      expect(list.contacts.map((c) => c.fullName).sort(), `${who}: the set of names`).toEqual(
        SHOWN,
      );
      // Ids masked first, as owners-http.test.ts does: a random id may hold nine digits in a row.
      expect(
        JSON.stringify(list).replace(
          /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g,
          "‹id›",
        ),
      ).not.toMatch(/\d{9,}/);
    }
    const asLA = await json<ContactList>(await h.list(call("LA", "GET", "", undefined, C)));
    const k01 = asLA.contacts.find((c) => c.fullName === "[Tên] Danh sách 01")!;
    expect(k01.ownerMember).toBe("[Tên] BA");
    expect(k01.mine || k01.canEdit || k01.canReveal).toBe(false);
    expect(asLA.team).toBeUndefined();
    expect(asLA.may).toEqual({ add: true, edit: "own", remove: "own", merge: false });
    const lead = await json<ContactList>(await h.list(call("TL", "GET", "", undefined, C)));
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

  it("ai làm được gì: 5 people × 7 commands × 2 rows (P's, K's) written in advance — answer, rows changed, marks", async () => {
    clock += 60_000;
    type Who = "P" | "Q" | "K" | "T" | "S";
    type Cmd = "list" | "lookup" | "create" | "update" | "reveal" | "remove" | "merge";
    type Row = "P" | "K";
    /** [answer, contacts rows added or changed, reveal marks added] */
    type Cell = [number, number, number];
    const PERSON: Record<Who, Person> = { P: "LA", Q: "X", K: "BA", T: "TL", S: "CA" };
    const no: Cell = [403, 0, 0];
    const both = (c: Cell): Record<Row, Cell> => ({ P: c, K: c });
    // Written before the code from the cells of Hỏi-6 (row 9e) in design.md §1: view and create company-wide for the
    // three agents, update and remove own for P, Q, K and company-wide for T, merge only T, S nothing. Reveal answers
    // whoever may edit the row (Hỏi-2, R1).
    const MATRIX: Record<Who, Record<Cmd, Record<Row, Cell>>> = {
      P: {
        list: both([200, 0, 0]),
        lookup: both([200, 0, 0]),
        create: both([201, 1, 0]),
        update: { P: [200, 1, 0], K: no },
        reveal: { P: [200, 0, 1], K: no },
        remove: { P: [204, 1, 0], K: no },
        merge: both(no),
      },
      Q: {
        list: both([200, 0, 0]),
        lookup: both([200, 0, 0]),
        create: both([201, 1, 0]),
        update: both(no),
        reveal: both(no),
        remove: both(no),
        merge: both(no),
      },
      K: {
        list: both([200, 0, 0]),
        lookup: both([200, 0, 0]),
        create: both([201, 1, 0]),
        update: { P: no, K: [200, 1, 0] },
        reveal: { P: no, K: [200, 0, 1] },
        remove: { P: no, K: [204, 1, 0] },
        merge: both(no),
      },
      T: {
        list: both([200, 0, 0]),
        lookup: both([200, 0, 0]),
        create: both([201, 1, 0]),
        update: both([200, 1, 0]),
        reveal: both([200, 0, 1]),
        remove: both([204, 1, 0]),
        merge: both([200, 2, 0]),
      },
      S: {
        list: both(no),
        lookup: both(no),
        create: both(no),
        update: both(no),
        reveal: both(no),
        remove: both(no),
        merge: both(no),
      },
    };
    const run = async (cmd: Cmd, who: Person, C: string, row: string, other: string) => {
      switch (cmd) {
        case "list":
          return h.list(call(who, "GET", "", undefined, C));
        case "lookup":
          return h.lookup(call(who, "POST", "/lookup", { phone: "0900000001" }, C));
        case "create":
          return h.create(call(who, "POST", "", base("[Tên] Mới", "0900000003"), C));
        case "update":
          return h.update(call(who, "PATCH", `/${row}`, { version: 1, notes: "Đổi" }, C), row);
        case "reveal":
          return h.reveal(call(who, "POST", `/${row}/reveal`, undefined, C), row);
        case "remove":
          return h.remove(call(who, "DELETE", `/${row}`, undefined, C), row);
        case "merge":
          return h.merge(call(who, "POST", `/${row}/merge`, { from: other, version: 1 }, C), row);
      }
    };
    const got: string[] = [];
    const want: string[] = [];
    for (const who of Object.keys(MATRIX) as Who[])
      for (const cmd of Object.keys(MATRIX[who]) as Cmd[])
        for (const row of ["P", "K"] as Row[]) {
          // Each cell on a company of its own: P's row, K's row and a third contact to merge from.
          const C = await freshCompany();
          const ofP = await addIn(
            "LA",
            C,
            base("[Tên] Của P", row === "P" ? "0900000001" : "0900000011"),
          );
          const ofK = await addIn(
            "BA",
            C,
            base("[Tên] Của K", row === "K" ? "0900000001" : "0900000012"),
          );
          const other = await addIn("LA", C, base("[Tên] Thứ ba", "0900000002"));
          const target = row === "P" ? ofP.id : ofK.id;
          const before = await snapshot(C);
          const marksBefore = await marks(C);
          const res = await run(cmd, PERSON[who], C, target, other.id);
          const cell: Cell = [
            res.status,
            changed(before, await snapshot(C)),
            (await marks(C)) - marksBefore,
          ];
          got.push(`${who} ${cmd} ${row}: ${cell.join(" ")}`);
          want.push(`${who} ${cmd} ${row}: ${MATRIX[who][cmd][row].join(" ")}`);
        }
    expect(want).toHaveLength(70);
    expect(got).toEqual(want);
  });

  it("ai làm được gì: under the API role S reads 0 contacts; a direct write changes only what P and T may change", async () => {
    const C = await freshCompany();
    const ofP = await addIn("LA", C, base("[Tên] Của P", "0900000001"));
    await addIn("BA", C, base("[Tên] Của K", "0900000002"));
    const read = await asUser(w.id.CA, C, "select id from contacts");
    expect(typeof read === "string" ? read : read.rows.length).toBe(0);
    expect((await snapshot(C)).size).toBe(2);
    // Written before: rows of contacts a direct update of P's row changes, per person.
    const WRITE: Record<"LA" | "X" | "BA" | "TL" | "CA", number> = {
      LA: 1,
      X: 0,
      BA: 0,
      TL: 1,
      CA: 0,
    };
    const got: Record<string, number> = {};
    for (const who of Object.keys(WRITE) as (keyof typeof WRITE)[]) {
      const before = await snapshot(C);
      await asUser(
        w.id[who],
        C,
        "update contacts set notes = $2, version = version + 1 where id = $1",
        [ofP.id, `Ghi thẳng ${who}`],
      );
      got[who] = changed(before, await snapshot(C));
    }
    expect(got).toEqual(WRITE);
  });

  it("sàn khác: company B reads none of A's contacts or marks, changes none, and the seven commands find nothing of A", async () => {
    const C = await freshCompany();
    const ofA = await addIn("LA", C, base("[Tên] Khách 04", "0900000034"));
    const from = await addIn("LA", C, base("[Tên] Khách 04b", "0900000038"));
    expect(
      (await h.reveal(call("LA", "POST", `/${ofA.id}/reveal`, undefined, C), ofA.id)).status,
    ).toBe(200);
    // Y is a team lead of B: every door opens to them in B, so whatever stops them is the company rule.
    await w.db.owner.query(
      "update company_members set roles = '{CompanyAdmin,TeamLead}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    const before = await snapshot(C);
    const marksBefore = await marks(C);
    const Y = w.id.Y;
    // Rows read, and the refusal when the API role holds no SELECT at all (contact_phone_reveals: nobody reads it).
    const rows = (r: Awaited<ReturnType<typeof asUser>>) =>
      typeof r === "string" ? { rows: 0, refused: r } : { rows: r.rows.length, refused: null };
    const count = (r: Awaited<ReturnType<typeof asUser>>) =>
      typeof r === "string" ? r : r.rowCount;
    // Under the API role as Y in B, written before.
    const db = {
      "select contacts": rows(
        await asUser(Y, w.B, "select id from contacts where id = $1", [ofA.id]),
      ),
      "select contact_phone_reveals": rows(
        await asUser(Y, w.B, "select id from contact_phone_reveals where contact_id = $1", [
          ofA.id,
        ]),
      ),
      "update contacts": count(
        await asUser(
          Y,
          w.B,
          "update contacts set notes = 'Sàn B', version = version + 1 where id = $1",
          [ofA.id],
        ),
      ),
      "insert contacts of A": await asUser(
        Y,
        w.B,
        "insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by) values ($1, '[Tên] Lạ', '{Buyer}', '0900000099', '0900000099', $2)",
        [C, Y],
      ),
      "insert contact_phone_reveals of A": await asUser(
        Y,
        w.B,
        "insert into contact_phone_reveals (company_id, contact_id, user_id) values ($1, $2, $3)",
        [C, ofA.id, Y],
      ),
      "app.contact_phones": await asUser(Y, w.B, "select app.contact_phones($1) as p", [
        ofA.id,
      ]).then((r) => (typeof r === "string" ? r : r.rows[0]!.p)),
    };
    expect(db).toEqual({
      "select contacts": { rows: 0, refused: null },
      "select contact_phone_reveals": { rows: 0, refused: "42501" },
      "update contacts": 0,
      "insert contacts of A": "42501",
      "insert contact_phone_reveals of A": "42501",
      "app.contact_phones": [],
    });
    // The seven commands as Y in B, with A's id or A's number, written before. The four that carry A's id answer 404;
    // the three that carry none answer for B alone: the list holds nothing of A, the lookup finds no id, and A's number
    // is free in B.
    const listed = await json<ContactList>(await h.list(call("Y", "GET", "", undefined, w.B)));
    const api = {
      list: listed.contacts.some((c) => c.id === ofA.id),
      lookup: await json(
        await h.lookup(call("Y", "POST", "/lookup", { phone: "0900000034" }, w.B)),
      ),
      create: (await h.create(call("Y", "POST", "", base("[Tên] Của B", "0900000034"), w.B)))
        .status,
      update: (
        await h.update(
          call("Y", "PATCH", `/${ofA.id}`, { version: 1, fullName: "[Tên] Đổi" }, w.B),
          ofA.id,
        )
      ).status,
      reveal: (await h.reveal(call("Y", "POST", `/${ofA.id}/reveal`, undefined, w.B), ofA.id))
        .status,
      remove: (await h.remove(call("Y", "DELETE", `/${ofA.id}`, undefined, w.B), ofA.id)).status,
      merge: (
        await h.merge(
          call("Y", "POST", `/${ofA.id}/merge`, { from: from.id, version: 1 }, w.B),
          ofA.id,
        )
      ).status,
    };
    expect(api).toEqual({
      list: false,
      lookup: { id: null },
      create: 201,
      update: 404,
      reveal: 404,
      remove: 404,
      merge: 404,
    });
    expect(await snapshot(C)).toEqual(before);
    expect(await marks(C)).toBe(marksBefore);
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

  it("sửa: a PATCH sets updated_by and updated_at; created_by never changes", async () => {
    const C = await freshCompany();
    const c = await addIn("LA", C, base("[Tên] Sửa 01", "0900000041"));
    const before = await contactRow(c.id);
    const res = await h.update(
      call("TL", "PATCH", `/${c.id}`, { version: 1, notes: "Đổi" }, C),
      c.id,
    );
    expect(res.status).toBe(200);
    const after = await contactRow(c.id);
    expect(after.updated_by).toBe(w.id.TL);
    expect(after.updated_at).not.toBeNull();
    expect(after.updated_at!.getTime()).toBeGreaterThan(before.updated_at?.getTime() ?? 0);
    expect(after.created_by).toBe(w.id.LA);
    expect(after.version).toBe(2);
  });

  it("sửa: the trigger refuses a change of created_by or company_id and any change of a removed contact (42501)", async () => {
    const C = await freshCompany();
    const c = await addIn("LA", C, base("[Tên] Sửa 02", "0900000042"));
    const gone = await addIn("LA", C, base("[Tên] Sửa 03", "0900000043"));
    expect(
      (await h.remove(call("LA", "DELETE", `/${gone.id}`, undefined, C), gone.id)).status,
    ).toBe(204);
    const before = await snapshot(C);
    const refused = async (sql: string, params: unknown[]) => {
      try {
        await w.db.owner.query(sql, params);
        return "đổi được";
      } catch (err) {
        return (err as { code?: string }).code;
      }
    };
    // Written before: the guard trigger runs for every writer, the owner of the database included.
    expect({
      created_by: await refused(
        "update contacts set created_by = $2, version = version + 1 where id = $1",
        [c.id, w.id.X],
      ),
      company_id: await refused(
        "update contacts set company_id = $2, version = version + 1 where id = $1",
        [c.id, w.A],
      ),
      removed: await refused(
        "update contacts set notes = 'x', version = version + 1 where id = $1",
        [gone.id],
      ),
    }).toEqual({ created_by: "42501", company_id: "42501", removed: "42501" });
    // Under the API role the team lead's edit of the removed contact changes nothing either.
    await asUser(
      w.id.TL,
      C,
      "update contacts set notes = 'x', version = version + 1 where id = $1",
      [gone.id],
    );
    expect(await snapshot(C)).toEqual(before);
  });

  it("sửa: after the first number changes, app.contact_for_phone(new number) gives L, and recording an owner of another unit with it links L", async () => {
    const C = await freshCompany();
    const L = await addIn("LA", C, base("[Tên] Sửa L", "0900000044"));
    const res = await h.update(
      call("LA", "PATCH", `/${L.id}`, { version: 1, phones: ["0900000045"] }, C),
      L.id,
    );
    expect(res.status).toBe(200);
    expect(await contactForPhone("LA", C, "0900000045")).toBe(L.id);
    expect(await contactForPhone("LA", C, "0900000044")).toBeNull();
    const other = await listingIn(C, w.id.LA);
    const added = await o.add(
      call(
        "LA",
        "POST",
        "",
        { fullName: "[Tên] Khác tên", phone: "0900 000 045", contactType: "Seller" },
        C,
      ),
      other,
    );
    expect(added.status).toBe(201);
    expect(await json(added)).toMatchObject({ owner: { contactId: L.id }, linkedExisting: true });
  });

  it("sửa — người phụ trách: the team lead hands L over; the new one edits, P gets 403; P's ownerMember is refused and changes nothing", async () => {
    const C = await freshCompany();
    const L = await addIn("LA", C, base("[Tên] Sửa 04", "0900000046"));
    const before = await snapshot(C);
    const refused = await h.update(
      call("LA", "PATCH", `/${L.id}`, { version: 1, ownerMember: w.id.X }, C),
      L.id,
    );
    expect(refused.status).toBe(403);
    expect(await snapshot(C)).toEqual(before);
    const handed = await h.update(
      call("TL", "PATCH", `/${L.id}`, { version: 1, ownerMember: w.id.X }, C),
      L.id,
    );
    expect(handed.status).toBe(200);
    expect((await contactRow(L.id)).owner_member).toBe(w.id.X);
    const byNew = await h.update(
      call("X", "PATCH", `/${L.id}`, { version: 2, notes: "Của X" }, C),
      L.id,
    );
    expect(byNew.status).toBe(200);
    const mid = await snapshot(C);
    const byOld = await h.update(
      call("LA", "PATCH", `/${L.id}`, { version: 3, notes: "Của P" }, C),
      L.id,
    );
    expect(byOld.status).toBe(403);
    expect(await snapshot(C)).toEqual(mid);
    expect((await contactRow(L.id)).created_by).toBe(w.id.LA);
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

  it("hiện số: a mark Postgres refuses to write gives no number and leaves no mark (E2, on the real table)", async () => {
    const c = await add("LA", base("[Tên] Khách 19", "0900000040"));
    // The mark's insert fails for this one contact only, the way a refused write fails (42501).
    await w.db.owner.query(`
      create function pg_temp.tu_choi_dau() returns trigger language plpgsql as $$
      begin
        if new.contact_id = '${c.id}' then
          raise exception 'mark refused' using errcode = '42501';
        end if;
        return new;
      end $$`);
    await w.db.owner.query(
      "create trigger tu_choi_dau before insert on contact_phone_reveals for each row execute function pg_temp.tu_choi_dau()",
    );
    try {
      const res = await h.reveal(call("LA", "POST", `/${c.id}/reveal`), c.id);
      expect(res.status).toBe(403);
      expect(await res.text()).not.toMatch(/\d{3}\D?\d{3}\D?\d{3}/);
    } finally {
      await w.db.owner.query("drop trigger tu_choi_dau on contact_phone_reveals");
    }
    const marks = await w.db.owner.query(
      "select count(*)::int as n from contact_phone_reveals where contact_id = $1",
      [c.id],
    );
    expect(marks.rows[0]).toEqual({ n: 0 });
    // Đối chứng: with the trigger gone the same call gives the number and one mark.
    const ok = await h.reveal(call("LA", "POST", `/${c.id}/reveal`), c.id);
    expect(ok.status).toBe(200);
    expect(await json(ok)).toEqual({ phones: ["0900000040"] });
  });

  it("hiện số: under the API role no role reads phones or phone_key; app.contact_phones(L) for six people written in advance", async () => {
    const C = await freshCompany();
    // R: a ListAgent of C who keeps a unit with L as its owner but did not make L.
    const R = (
      await w.db.owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ('r-lien-he@example.test', '[Tên] R') returning id",
      )
    ).rows[0]!.id;
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] R', '{ListAgent}')",
      [C, R],
    );
    const unit = async (keeper: string, contact: string) => {
      const id = crypto.randomUUID();
      await w.db.owner.query(
        "insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name) values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên]')",
        [id, C, keeper],
      );
      await w.db.owner.query(
        `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
         values ($1, $2, $3, 'Seller', $4)`,
        [C, contact, id, keeper],
      );
    };
    // L: made by P, owner of unit X that P keeps and of a unit R keeps.
    const L = await addIn("LA", C, base("[Tên] Khách L", "0900000012"));
    await unit(w.id.LA, L.id);
    await unit(R, L.id);
    for (const who of ["LA", "BA", "TL", "CA"] as const)
      for (const column of ["phones", "phone_key"])
        expect(
          await asUser(w.id[who], C, `select ${column} from contacts`),
          `${who} reads contacts.${column}`,
        ).toBe("42501");
    const numbers = async (userId: string, contact: string) => {
      const r = await asUser(userId, C, "select app.contact_phones($1) as p", [contact]);
      if (typeof r === "string") return r === "42501" ? "không" : r;
      const p = r.rows[0]!.p as string[] | null;
      return p && p.length > 0 ? p.join(",") : "không";
    };
    // Written before: P made L and keeps X, the team lead sees the company, R keeps a unit of L; Q and K are agents
    // not in charge of L, S is the company admin.
    const SIX = {
      P: "0900000012",
      T: "0900000012",
      R: "0900000012",
      Q: "không",
      K: "không",
      S: "không",
    };
    expect({
      P: await numbers(w.id.LA, L.id),
      T: await numbers(w.id.TL, L.id),
      R: await numbers(R, L.id),
      Q: await numbers(w.id.X, L.id),
      K: await numbers(w.id.BA, L.id),
      S: await numbers(w.id.CA, L.id),
    }).toEqual(SIX);
    // K (Hỏi-2): M made by K, then owner of a unit another ListAgent keeps — K no longer sees M's number, at the data
    // layer and at the API, and a PATCH with numbers is refused.
    const M = await addIn("BA", C, base("[Tên] Khách M", "0900000013"));
    await unit(w.id.X, M.id);
    expect(await numbers(w.id.BA, M.id)).toBe("không");
    expect((await h.reveal(call("BA", "POST", `/${M.id}/reveal`, undefined, C), M.id)).status).toBe(
      403,
    );
    expect(
      (
        await h.update(
          call("BA", "PATCH", `/${M.id}`, { version: 1, phones: ["0900000014"] }, C),
          M.id,
        )
      ).status,
    ).toBe(403);
    // A reveal adds exactly one mark, and the marks table has no column that could hold a number or a name.
    const before = await marks(C);
    expect((await h.reveal(call("TL", "POST", `/${L.id}/reveal`, undefined, C), L.id)).status).toBe(
      200,
    );
    expect((await marks(C)) - before).toBe(1);
    const cols = await w.db.owner.query<{ column_name: string; data_type: string }>(
      `select column_name, data_type from information_schema.columns
        where table_schema = 'public' and table_name = 'contact_phone_reveals' order by column_name`,
    );
    expect(cols.rows).toEqual([
      { column_name: "company_id", data_type: "uuid" },
      { column_name: "contact_id", data_type: "uuid" },
      { column_name: "id", data_type: "uuid" },
      { column_name: "revealed_at", data_type: "timestamp with time zone" },
      { column_name: "user_id", data_type: "uuid" },
    ]);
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

  it("xoá: removed_at and removed_by set, the row stays (count unchanged); a delete from contacts under the API role is refused", async () => {
    const C = await freshCompany();
    const c = await addIn("LA", C, base("[Tên] Xoá 01", "0900000051"));
    await addIn("LA", C, base("[Tên] Xoá 02", "0900000052"));
    expect((await h.remove(call("LA", "DELETE", `/${c.id}`, undefined, C), c.id)).status).toBe(204);
    const row = await contactRow(c.id);
    expect(row.removed_at).not.toBeNull();
    expect(row.removed_by).toBe(w.id.LA);
    expect((await snapshot(C)).size).toBe(2);
    const before = await snapshot(C);
    // A second DELETE of the same contact: 404, and nothing moves (the first one's marks stay as they were).
    expect((await h.remove(call("LA", "DELETE", `/${c.id}`, undefined, C), c.id)).status).toBe(404);
    expect(await contactRow(c.id)).toEqual(row);
    expect(await snapshot(C)).toEqual(before);
    for (const who of ["LA", "TL"] as const)
      expect(
        await asUser(w.id[who], C, "delete from contacts where company_id = $1", [C]),
        `${who} deletes`,
      ).toBe("42501");
    expect(await snapshot(C)).toEqual(before);
  });

  it("xoá: a contact that owns a unit stays whole after its DELETE is refused", async () => {
    const C = await freshCompany();
    const c = await addIn("TL", C, base("[Tên] Xoá 03", "0900000053"));
    await ownerLink(C, c.id, await listingIn(C), w.id.TL);
    const before = await snapshot(C);
    const res = await h.remove(call("TL", "DELETE", `/${c.id}`, undefined, C), c.id);
    expect(res.status).toBe(409);
    expect(await json(res)).toEqual({ error: "still-owner", units: 1 });
    expect(await snapshot(C)).toEqual(before);
    const links = await w.db.owner.query<{ n: number }>(
      "select count(*)::int as n from listing_owners where contact_id = $1 and removed_at is null",
      [c.id],
    );
    expect(links.rows[0]).toEqual({ n: 1 });
  });

  it("xoá: the number of a removed contact recorded on a unit's record makes a new contact", async () => {
    const C = await freshCompany();
    const c = await addIn("LA", C, base("[Tên] Xoá 04", "0900000054"));
    expect((await h.remove(call("LA", "DELETE", `/${c.id}`, undefined, C), c.id)).status).toBe(204);
    const unit = await listingIn(C, w.id.LA);
    const res = await o.add(
      call(
        "LA",
        "POST",
        "",
        { fullName: "[Tên] Chủ mới", phone: "0900000054", contactType: "Seller" },
        C,
      ),
      unit,
    );
    expect(res.status).toBe(201);
    const body = await json<{ owner: { contactId: string }; linkedExisting: boolean }>(res);
    expect(body.linkedExisting).toBe(false);
    expect(body.owner.contactId).not.toBe(c.id);
    expect((await contactRow(body.owner.contactId)).removed_at).toBeNull();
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

  it("tra số: the buyer agent, who cannot see L's number, finds L by it with no mark; a removed contact's number and company B's number find nothing", async () => {
    clock += 60_000;
    const C = await freshCompany();
    const L = await addIn("LA", C, base("[Tên] Tra L", "0900000061"));
    await ownerLink(C, L.id, await listingIn(C, w.id.LA), w.id.LA);
    const gone = await addIn("LA", C, base("[Tên] Tra đã gỡ", "0900000062"));
    expect(
      (await h.remove(call("LA", "DELETE", `/${gone.id}`, undefined, C), gone.id)).status,
    ).toBe(204);
    // L of company B, same people: its number is not in C.
    const D = await freshCompany();
    await addIn("LA", D, base("[Tên] Tra sàn khác", "0900000063"));
    const before = await marks(C);
    expect((await h.reveal(call("BA", "POST", `/${L.id}/reveal`, undefined, C), L.id)).status).toBe(
      403,
    );
    const ask = async (phone: string) =>
      json(await h.lookup(call("BA", "POST", "/lookup", { phone }, C)));
    expect({
      "số của L": await ask("0900 000 061"),
      "số đã gỡ": await ask("0900000062"),
      "số của sàn khác": await ask("0900000063"),
    }).toEqual({
      "số của L": { id: L.id },
      "số đã gỡ": { id: null },
      "số của sàn khác": { id: null },
    });
    expect(await marks(C)).toBe(before);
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

  it("gộp: A and B of AC-6 — numbers, types, B points at A, Y's owner link moves to A, B's number finds A; a ListAgent gets 403", async () => {
    const C = await freshCompany();
    const X = await listingIn(C, w.id.LA);
    const Y = await listingIn(C, w.id.X);
    const A = await addIn("LA", C, {
      ...base("[Tên] Chủ 01", "0900000041"),
      contactTypes: ["Seller"],
    });
    const B = await addIn("X", C, {
      ...base("[Tên] Chủ 01 cũ", "0900000042"),
      contactTypes: ["Buyer"],
    });
    await ownerLink(C, A.id, X, w.id.LA);
    await ownerLink(C, B.id, Y, w.id.X);
    const before = await snapshot(C);
    expect(
      (await h.merge(call("LA", "POST", `/${A.id}/merge`, { from: B.id, version: 1 }, C), A.id))
        .status,
    ).toBe(403);
    expect(await snapshot(C)).toEqual(before);
    const res = await h.merge(
      call("TL", "POST", `/${A.id}/merge`, { from: B.id, version: 1 }, C),
      A.id,
    );
    expect(res.status).toBe(200);
    const a = await contactRow(A.id);
    expect(a.phones).toBe("0900000041, 0900000042");
    expect([...a.contact_types].sort()).toEqual(["Buyer", "Seller"]);
    const b = await contactRow(B.id);
    expect(b.merged_into).toBe(A.id);
    expect(b.removed_at).not.toBeNull();
    expect(b.removed_by).toBe(w.id.TL);
    const ofY = await w.db.owner.query<{ contact_id: string; removed: boolean }>(
      "select contact_id, removed_at is not null as removed from listing_owners where listing_id = $1 order by created_at",
      [Y],
    );
    expect(ofY.rows).toEqual([
      { contact_id: B.id, removed: true },
      { contact_id: A.id, removed: false },
    ]);
    expect(await contactForPhone("TL", C, "0900000042")).toBe(A.id);
  });

  it("gộp: a step failing half way changes no row (one transaction)", async () => {
    const C = await freshCompany();
    // Each note fits (1000 characters at most); joined they do not, so the second write of the merge fails after the
    // first one marked B merged.
    const A = await addIn("TL", C, {
      ...base("[Tên] Gộp dài A", "0900000047"),
      notes: "a".repeat(600),
    });
    const B = await addIn("TL", C, {
      ...base("[Tên] Gộp dài B", "0900000048"),
      notes: "b".repeat(600),
    });
    await ownerLink(C, B.id, await listingIn(C), w.id.TL);
    const before = await snapshot(C);
    const links = async () =>
      (
        await w.db.owner.query<{ v: string }>(
          "select concat_ws('|', id, contact_id, removed_at) as v from listing_owners where company_id = $1 order by id",
          [C],
        )
      ).rows.map((r) => r.v);
    const linksBefore = await links();
    const res = await h.merge(
      call("TL", "POST", `/${A.id}/merge`, { from: B.id, version: 1 }, C),
      A.id,
    );
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(await snapshot(C)).toEqual(before);
    expect(await links()).toEqual(linksBefore);
    expect((await contactRow(B.id)).merged_into).toBeNull();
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

// ---- vai công khai (E8): on a cluster of this file's own, set up like Supabase (the three roles exist there only).

const PUBLIC_ROLES = ["anon", "authenticated", "service_role"] as const;
const ROW_TABLES = ["contacts", "contact_phone_reveals"] as const;
const PRIVILEGES = ["SELECT", "INSERT", "UPDATE", "DELETE"] as const;
const ROW_FUNCTIONS = ["app.contact_phones(uuid)", "app.contact_members()"] as const;

async function publicCells(c: pg.Client): Promise<string[]> {
  const open: string[] = [];
  for (const role of PUBLIC_ROLES) {
    for (const table of ROW_TABLES)
      for (const p of PRIVILEGES) {
        const { rows } = await c.query<{ v: boolean }>(
          p === "DELETE"
            ? "select has_table_privilege($1, $2, $3) as v"
            : "select has_table_privilege($1, $2, $3) or has_any_column_privilege($1, $2, $3) as v",
          [role, `public.${table}`, p],
        );
        if (rows[0]!.v) open.push(`${role} ${p} ${table}`);
      }
    for (const fn of ROW_FUNCTIONS) {
      const { rows } = await c.query<{ v: boolean }>(
        "select has_function_privilege($1, $2, 'EXECUTE') as v",
        [role, fn],
      );
      if (rows[0]!.v) open.push(`${role} EXECUTE ${fn}`);
    }
  }
  return open;
}

describe("vai công khai", () => {
  let cluster: OwnCluster | undefined;
  let owner: pg.Client | undefined;

  beforeAll(async () => {
    cluster = await startOwnCluster(ROOT, "lien-he");
    const admin = new pg.Client({ connectionString: cluster.url("postgres") });
    await admin.connect();
    try {
      await admin.query(
        "create role anon nologin; create role authenticated nologin; create role service_role nologin;",
      );
      await admin.query("create database lien_he_cong_khai");
    } finally {
      await admin.end();
    }
    owner = new pg.Client({ connectionString: cluster.url("lien_he_cong_khai") });
    await owner.connect();
    await owner.query(`
      grant usage on schema public to anon, authenticated, service_role;
      alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
      alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
    `);
    const dir = tempDir("migrations-");
    try {
      for (const f of readdirSync(join(ROOT, "db/migrations")))
        cpSync(join(ROOT, "db/migrations", f), join(dir, f));
      execFileSync("bash", [join(ROOT, "db/scripts/migrate.sh"), "lien_he_cong_khai"], {
        env: { ...process.env, PSQL: `${cluster.psqlInside} -U postgres`, MIGRATIONS_DIR: dir },
        stdio: "pipe",
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 180_000);
  afterAll(async () => {
    await owner?.end().catch(() => {});
    cluster?.remove();
  });

  it("vai công khai: anon, authenticated, service_role hold nothing on contacts, contact_phone_reveals and the two contact functions (30 cells written in advance)", async () => {
    expect(
      PUBLIC_ROLES.length * (ROW_TABLES.length * PRIVILEGES.length + ROW_FUNCTIONS.length),
    ).toBe(30);
    expect(await publicCells(owner!)).toEqual([]);
  });

  it("vai công khai: positive control — a select on contact_phone_reveals and an execute on app.contact_phones granted to anon are named", async () => {
    await owner!.query("begin");
    try {
      await owner!.query("grant select on contact_phone_reveals to anon");
      await owner!.query("grant execute on function app.contact_phones(uuid) to anon");
      expect(await publicCells(owner!)).toEqual([
        "anon SELECT contact_phone_reveals",
        "anon EXECUTE app.contact_phones(uuid)",
      ]);
    } finally {
      await owner!.query("rollback");
    }
  });
});

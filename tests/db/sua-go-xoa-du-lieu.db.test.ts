// Row 18b (sua-go-xoa-du-lieu, _acceptance/sua-go-xoa-du-lieu/evals.yaml E4, E5, E12, E13) in the database: migration 039.
// The privileged function app.erase_contact empties a contact's name, numbers, email and notes in place, with every
// contact merged into it, in one transaction; the row and everything pointing at it stay. It goes around forced row
// level security, so the cases also pin the five rules of the supervisor (G, 14/12): company from the session, fixed
// search_path, execute for the API role only, nothing across companies, one narrow job. Everything the product does runs
// through the door, withCompany, under the API role; fixtures are written as the owner. Sample data only: [Tên],
// 0900 000 0xx.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

let w: World;
beforeAll(async () => {
  w = await world(`xoa_${process.pid}`);
  // TL is also a team lead of B: the sharpest cross-company case is the same person with the other company's id.
  await w.db.owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{TeamLead}')",
    [w.B, w.id.TL],
  );
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

type Answer = { rows: Record<string, unknown>[]; rowCount: number } | string;

/** Runs `sql` as `who` in `company` under the API role and commits; a refusal answers its SQLSTATE. */
async function as(
  who: Person,
  company: string,
  sql: string,
  params: unknown[] = [],
): Promise<Answer> {
  try {
    return await withCompany(w.pool, { userId: w.id[who], companyId: company }, async (c) => {
      const r = await c.query(sql, params);
      return { rows: r.rows as Record<string, unknown>[], rowCount: r.rowCount ?? 0 };
    });
  } catch (err) {
    return (err as { code?: string }).code ?? "error";
  }
}

/** A day in Vietnam (UTC+7), `days` from today, as YYYY-MM-DD. */
function vnDay(days: number): string {
  const t = new Date(Date.now() + 7 * 3_600_000 + days * 86_400_000);
  return t.toISOString().slice(0, 10);
}

/** Calls app.erase_contact as `who` in `company`; answers `code` (and the new version) or the SQLSTATE. */
async function erase(
  who: Person,
  company: string,
  id: string,
  version: number,
  on: string = vnDay(-1),
): Promise<{ code: string; version: number | null } | string> {
  const r = await as(who, company, "select * from app.erase_contact($1, $2, $3)", [
    id,
    version,
    on,
  ]);
  if (typeof r === "string") return r;
  return r.rows[0] as { code: string; version: number | null };
}

let n = 0;
/** One contact of `company` written as the owner, with its id. */
async function contact(
  company: string,
  name: string,
  phones: string[],
  extra: { mergedInto?: string; email?: string; notes?: string; owner?: Person } = {},
): Promise<string> {
  n += 1;
  const by = w.id[extra.owner ?? "LA"];
  const merged = extra.mergedInto ?? null;
  return (
    await w.db.owner.query<{ id: string }>(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, email, notes,
         lead_source, merged_into, removed_at, removed_by)
       values ($1, $2, '{Seller}', $3, $4, $5, $6, $7, 'Referral', $8,
         case when $8::uuid is null then null else now() end, case when $8::uuid is null then null else $5::uuid end)
       returning id`,
      [
        company,
        name,
        phones.join(", "),
        phones[0],
        by,
        extra.email ?? null,
        extra.notes ?? null,
        merged,
      ],
    )
  ).rows[0]!.id;
}

const version = async (id: string) =>
  (await w.db.owner.query<{ version: number }>("select version from contacts where id = $1", [id]))
    .rows[0]!.version;

/** A digest of every contact of `company` as the owner sees it: what a call may change. */
async function digest(company: string): Promise<string> {
  const r = await w.db.owner.query<{ d: string }>(
    "select md5(coalesce(string_agg(row_to_json(c)::text, ',' order by id), '')) as d from contacts c where company_id = $1",
    [company],
  );
  return r.rows[0]!.d;
}

/** Every text column of every contact of `company`, joined, with the spaces taken out. */
async function textOf(company: string): Promise<string> {
  const cols = (
    await w.db.owner.query<{ column_name: string }>(
      `select column_name from information_schema.columns
        where table_schema = 'public' and table_name = 'contacts' and data_type in ('text', 'character varying', 'ARRAY')`,
    )
  ).rows.map((r) => `coalesce(${r.column_name}::text, '')`);
  const r = await w.db.owner.query<{ t: string }>(
    `select coalesce(string_agg(concat_ws('|', ${cols.join(", ")}), '|'), '') as t from contacts where company_id = $1`,
    [company],
  );
  return r.rows[0]!.t.replace(/\s+/g, "");
}

const OLD = ["[Tên]Chủ01", "[Tên]Chủ02", "000011", "000012", "000013"];

/** A company of its own: A's people in their roles, so a case reads only its own rows. */
let companies = 0;
async function freshCompany(): Promise<string> {
  companies += 1;
  const id = (
    await w.db.owner.query<{ id: string }>(
      "insert into companies (name) values ($1) returning id",
      [`[Sàn riêng ${companies}]`],
    )
  ).rows[0]!.id;
  for (const [k, role] of [
    ["LA", "ListAgent"],
    ["BA", "BuyerAgent"],
    ["TL", "TeamLead"],
    ["CA", "CompanyAdmin"],
  ] as const)
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', $3)",
      [id, w.id[k], [role]],
    );
  return id;
}

describe("chuỗi gộp", () => {
  let C: string;
  let L: string;
  let M: string;
  beforeEach(async () => {
    C = await freshCompany();
    L = await contact(C, "[Tên] Chủ 01", ["0900000011", "0900000012"], {
      email: "chu01@example.test",
      notes: "[Tên] Chủ 01 hẹn chiều",
    });
    M = await contact(C, "[Tên] Chủ 02", ["0900000013"], { mergedInto: L, notes: "0900 000 013" });
  });

  it("chuỗi gộp: L và M rỗng trong một giao dịch", async () => {
    const before = await textOf(C);
    for (const s of OLD) expect(before, `đối chứng: trước khi xoá thấy ${s}`).toContain(s);

    const r = await erase("TL", C, L, await version(L));
    expect(r).toEqual({ code: "ok", version: 2 });

    const rows = (
      await w.db.owner.query(
        `select id, erased_at, erased_by, erase_requested_on::text as on, full_name, phones, phone_key, email, notes,
                removed_at, removed_by, merged_into, lead_source, contact_types, owner_member
           from contacts where id = any ($1) order by full_name nulls last, id`,
        [[L, M]],
      )
    ).rows as Record<string, unknown>[];
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.erased_at).not.toBeNull();
      expect(row.erased_by).toBe(w.id.TL);
      expect(row.on).toBe(vnDay(-1));
      for (const k of ["full_name", "phones", "phone_key", "email", "notes"])
        expect(row[k], k).toBeNull();
      // Kept: the row, its type, source, member in charge, merge pointer (Hỏi-1, Hỏi-8).
      expect(row.removed_at).not.toBeNull();
      expect(row.lead_source).toBe("Referral");
      expect(row.contact_types).toEqual(["Seller"]);
      expect(row.owner_member).toBe(w.id.LA);
    }
    expect(rows.find((x) => x.id === M)?.merged_into).toBe(L);
    // M was merged before: its removal keeps the person who merged it.
    expect(rows.find((x) => x.id === M)?.removed_by).toBe(w.id.LA);
    expect(rows.find((x) => x.id === L)?.removed_by).toBe(w.id.TL);

    const after = await textOf(C);
    for (const s of OLD) expect(after, s).not.toContain(s);
  });

  it("hỏng giữa chừng không đổi dòng nào", async () => {
    const before = await digest(C);
    // A break of the test only: an update of M fails, after L is already written in the same statement.
    await w.db.owner.query(
      `create function pg_temp_break() returns trigger language plpgsql as $f$
       begin if old.id = '${M}' then raise exception 'break of the test'; end if; return new; end $f$`,
    );
    await w.db.owner.query(
      "create trigger zz_break before update on contacts for each row execute function pg_temp_break()",
    );
    try {
      const r = await erase("TL", C, L, await version(L));
      expect(r).not.toEqual(expect.objectContaining({ code: "ok" }));
    } finally {
      await w.db.owner.query("drop trigger zz_break on contacts");
      await w.db.owner.query("drop function pg_temp_break()");
    }
    expect(await digest(C)).toBe(before);
  });

  it("số được trả lại: một liên hệ mới dùng lại số đã xoá", async () => {
    expect(await erase("TL", C, L, await version(L))).toMatchObject({ code: "ok" });
    const r = await as(
      "TL",
      C,
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
       values ($1, '[Tên] Chủ 09', '{Seller}', '0900000011', '0900000011', $2, $2)`,
      [C, w.id.TL],
    );
    expect(r).toMatchObject({ rowCount: 1 });
  });
});

describe("khoá sau khi xoá", () => {
  let C: string;
  let L: string;
  let M: string;
  let N: string;
  beforeAll(async () => {
    C = await freshCompany();
    L = await contact(C, "[Tên] Chủ 01", ["0900000011"]);
    M = await contact(C, "[Tên] Chủ 02", ["0900000013"], { mergedInto: L });
    N = await contact(C, "[Tên] Chủ 03", ["0900000014"]);
    expect(await erase("TL", C, L, await version(L))).toMatchObject({ code: "ok" });
  });

  it("khoá sau khi xoá: sửa thẳng bị từ chối", async () => {
    for (const id of [L, M]) {
      const before = await digest(C);
      const r = await as(
        "TL",
        C,
        "update contacts set full_name = 'x', version = version + 1 where id = $1",
        [id],
      );
      // The update rule hides a removed row (0 rows), or the trigger refuses it (42501): either way nothing changes.
      if (typeof r === "string") expect(r).toBe("42501");
      else expect(r.rowCount).toBe(0);
      expect(await digest(C)).toBe(before);
    }
    const r = await as(
      "TL",
      C,
      "update contacts set erased_at = now(), erased_by = $2, erase_requested_on = current_date, full_name = null, phones = null, phone_key = null, version = version + 1 where id = $1",
      [N, w.id.TL],
    );
    expect(r).toBe("42501");
  });

  it("cờ phiên không mở khoá", async () => {
    const before = await digest(C);
    const r = await as(
      "TL",
      C,
      `select set_config('app.erasing', 'on', true), set_config('app.removing', 'on', true);
       update contacts set erased_at = now(), erased_by = '${w.id.TL}', erase_requested_on = current_date,
         full_name = null, phones = null, phone_key = null, version = version + 1 where id = '${N}'`,
    );
    expect(r).toBe("42501");
    expect(await digest(C)).toBe(before);
  });

  it("một liên hệ đã xoá không xoá lại", async () => {
    expect(await erase("TL", C, L, await version(L))).toMatchObject({ code: "erased" });
  });
});

describe("ai xoá được tên và số (lớp db)", () => {
  it("LA, BA, CA bị từ chối và không dòng nào đổi; TL xoá được", async () => {
    const C = await freshCompany();
    const L = await contact(C, "[Tên] Chủ 01", ["0900000011"]);
    for (const who of ["LA", "BA", "CA"] as const) {
      const before = await digest(C);
      expect(await erase(who, C, L, await version(L)), who).toMatchObject({ code: "forbidden" });
      expect(await digest(C), who).toBe(before);
    }
    expect(await erase("TL", C, L, await version(L))).toMatchObject({ code: "ok" });
  });

  it("lần sửa lệch, ngày sau hôm nay, mã không có", async () => {
    const C = await freshCompany();
    const L = await contact(C, "[Tên] Chủ 01", ["0900000011"]);
    const before = await digest(C);
    expect(await erase("TL", C, L, (await version(L)) + 1)).toMatchObject({ code: "conflict" });
    expect(await erase("TL", C, L, await version(L), vnDay(1))).toMatchObject({ code: "invalid" });
    expect(await erase("TL", C, crypto.randomUUID(), 1)).toMatchObject({ code: "not-found" });
    expect(await digest(C)).toBe(before);
    expect(await erase("TL", C, L, await version(L), vnDay(0))).toMatchObject({ code: "ok" });
  });
});

describe("sàn khác", () => {
  it("người sàn B gọi với mã của sàn A: không thấy, không dòng nào của A đổi", async () => {
    const L = await contact(w.A, "[Tên] Chủ 01", ["0900000021"]);
    await contact(w.A, "[Tên] Chủ 02", ["0900000022"], { mergedInto: L });
    const before = await digest(w.A);
    expect(await erase("TL", w.B, L, await version(L))).toMatchObject({ code: "not-found" });
    expect(await digest(w.A)).toBe(before);
  });
});

describe("hàm đặc quyền đúng khuôn", () => {
  it("app.erase_contact: definer, search_path cố định, chủ là vai danh tính, chỉ vai API gọi được, không SQL động", async () => {
    await expectNarrowDefiner("app.erase_contact(uuid, integer, date)");
  });
});

/** The five rules, read from the catalog (G, 14/12). */
async function expectNarrowDefiner(signature: string): Promise<void> {
  const o = w.db.owner;
  const f = (
    await o.query<{
      prosecdef: boolean;
      proconfig: string[] | null;
      owner: string;
      src: string;
      acl: string | null;
    }>(
      `select p.prosecdef, p.proconfig, pg_get_userbyid(p.proowner) as owner, p.prosrc as src, p.proacl::text as acl
         from pg_proc p where p.oid = $1::regprocedure`,
      [signature],
    )
  ).rows[0]!;
  expect(f.prosecdef).toBe(true);
  expect(f.proconfig).toContain("search_path=pg_catalog, pg_temp");
  expect(f.owner).toBe("quy_hang_identity");
  expect(f.src.toLowerCase()).not.toMatch(/\bexecute\b/);
  expect(f.src.toLowerCase()).not.toContain("format(");
  // Every table the body names carries its schema (a CTE of the body is named `chain`).
  for (const t of f.src.matchAll(/\b(?:from|join|update|insert\s+into)\s+([a-z_][a-z0-9_.]*)/gi))
    expect(t[1], `${t[1]} named without its schema`).toMatch(
      /^(public|app|identity|pg_catalog)\.|^chain$/,
    );
  // Execute: nobody through public, and of the roles that are no superuser only the API role (and its members) and the
  // owner.
  expect(f.acl ?? "").not.toMatch(/(^|[{,])=X/);
  const r = await o.query<{ rolname: string }>(
    `select r.rolname from pg_roles r
      where not r.rolsuper and r.rolname not in ('quy_hang_app', 'quy_hang_identity')
        and has_function_privilege(r.oid, $1::regprocedure, 'execute')
        and not pg_has_role(r.oid, 'quy_hang_app', 'member')`,
    [signature],
  );
  expect(r.rows.map((x) => x.rolname)).toEqual([]);
  const app = await o.query<{ ok: boolean }>(
    "select has_function_privilege('quy_hang_app', $1::regprocedure, 'execute') as ok",
    [signature],
  );
  expect(app.rows[0]!.ok).toBe(true);
}

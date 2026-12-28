// Row 18b (sua-go-xoa-du-lieu, _acceptance/sua-go-xoa-du-lieu/evals.yaml E4, E5, E12, E13) in the database: migration 044.
// The privileged function app.erase_contact empties a contact's name, numbers, email and notes in place, with every
// contact merged into it, in one transaction; the row and everything pointing at it stay. It goes around forced row
// level security, so the cases also pin the five rules of the supervisor (G, 14/12): company from the session, fixed
// search_path, execute for the API role only, nothing across companies, one narrow job. Everything the product does runs
// through the door, withCompany, under the API role; fixtures are written as the owner. Sample data only: [Tên],
// 0900 000 0xx.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import { createOwnersHandlers } from "@/modules/contacts/owners-http";
import type { ContactRow } from "@/modules/contacts/contacts";
import {
  firstStep,
  nextStep,
  restOf,
  unfinishedAfter,
  type EraseStep,
} from "@/modules/contacts/ui/erase-steps";
import type { ActionName } from "@/modules/identity";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { createFloorPricesHandlers } from "@/modules/contacts/floor-prices-http";
import { createComparablesHandlers } from "@/modules/listings/comparables-read";
import { readInventory } from "@/modules/listings/inventory-read";
import { createRemoveListingHandler } from "@/modules/listings/remove";
import { createEventsHandlers } from "@/modules/listings/events-http";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import { createPhotoHandlers } from "@/modules/listings/photos-http";
import { postgresPhotoStore } from "@/modules/listings/photo-store";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { checkSendable } from "@/modules/listings/send-check";
import { readToday } from "@/modules/listings/today-read";
import { listingUnitCodes } from "@/modules/listings/unit-codes";
import { createUnitSearchHandlers } from "@/modules/listings/unit-search";
import { openListingOnPlace } from "@/modules/listings/unit-search-place";
import { newShareCode } from "@/modules/sharing/code";
import { createShareLinksHandlers } from "@/modules/sharing/create-share-link";
import { readSentListingIds } from "@/modules/sharing/sent-listings";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import {
  as as inScene,
  dropWorlds,
  handOver,
  lock,
  scene,
  undo,
  type Scene,
} from "./khoa-ban-giao-scene";

// The handlers import server doors; outside Next.js their "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

let w: World;
beforeAll(async () => {
  w = await world(`xoa_${process.pid}`);
  // TL is also a team lead of B: the sharpest cross-company case is the same person with the other company's id.
  await w.db.owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{TeamLead}')",
    [w.B, w.id.TL],
  );
  for (const st of catalogLoadStatements(sampleCatalog()))
    await w.db.owner.query(st.text, st.values);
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

/** One contact of `company` written as the owner, with its id. */
async function contact(
  company: string,
  name: string,
  phones: string[],
  extra: {
    mergedInto?: string;
    email?: string;
    notes?: string;
    owner?: Person;
    removed?: boolean;
  } = {},
): Promise<string> {
  const by = w.id[extra.owner ?? "LA"];
  const merged = extra.mergedInto ?? null;
  return (
    await w.db.owner.query<{ id: string }>(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, email, notes,
         lead_source, merged_into, removed_at, removed_by)
       values ($1, $2, '{Seller}', $3, $4, $5, $6, $7, 'Referral', $8,
         case when $8::uuid is null and not $9 then null else now() end,
         case when $8::uuid is null and not $9 then null else $5::uuid end)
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
        extra.removed ?? false,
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

/** Every row of the admin log of `company`, whole, with the spaces taken out, and how many there are. */
async function adminLogOf(company: string): Promise<{ text: string; rows: number }> {
  const r = await w.db.owner.query<{ t: string; n: number }>(
    "select coalesce(string_agg(row_to_json(e)::text, '|'), '') as t, count(*)::int as n from admin_events e where company_id = $1",
    [company],
  );
  return { text: r.rows[0]!.t.replace(/\s+/g, ""), rows: r.rows[0]!.n };
}

/**
 * How many contacts of `company` carry each old value in any column (sweep A7): a name as written, a number by its last
 * nine digits in a cell's own digits, so «0900.000.011» counts as the number it is.
 */
async function sightings(company: string): Promise<Record<string, number>> {
  const rows = (
    await w.db.owner.query<{ r: Record<string, unknown> }>(
      "select to_jsonb(c) as r from contacts c where company_id = $1",
      [company],
    )
  ).rows.map(({ r }) => Object.values(r).map((v) => String(v ?? "")));
  const count = (hit: (cell: string) => boolean) => rows.filter((cells) => cells.some(hit)).length;
  return Object.fromEntries([
    ...["[Tên] Chủ 01", "[Tên] Chủ 02"].map((n) => [n, count((cell) => cell.includes(n))]),
    ...["900000011", "900000012", "900000013"].map((n) => [
      n,
      count((cell) => cell.replace(/\D/g, "").includes(n)),
    ]),
  ]);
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
    ["X", "ListAgent"],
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
    // One contact carries each name and each number, and the scan reads a dotted number too (M's note is «0900 000 013»).
    expect(await sightings(C)).toEqual({
      "[Tên] Chủ 01": 1,
      "[Tên] Chủ 02": 1,
      "900000011": 1,
      "900000012": 1,
      "900000013": 1,
    });

    const r = await erase("TL", C, L, await version(L));
    expect(r).toEqual({ code: "ok", version: 2 });
    expect(await sightings(C)).toEqual({
      "[Tên] Chủ 01": 0,
      "[Tên] Chủ 02": 0,
      "900000011": 0,
      "900000012": 0,
      "900000013": 0,
    });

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
      // S4-r1 t12: the call fails on the break planted at M, after L was written — not on any refusal before it.
      expect(r).toBe("P0001");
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
    // S4-r4 t5: two layers, each measured on its own. Under the API role the update rule hides an erased row, so the same
    // statement that changes N (the control) changes 0 rows of L and M. The trigger behind it is reached only by a role
    // the rule does not bind, so the owner of the table tries it and reads the trigger's own sentence.
    for (const set of [
      "full_name = '[Tên] Đổi'",
      "phones = '0900000019', phone_key = '0900000019'",
    ]) {
      const edit = `update contacts set ${set}, version = version + 1, updated_at = now(), updated_by = $2 where id = $1`;
      expect(await as("TL", C, edit, [N, w.id.TL]), `đối chứng N: ${set}`).toMatchObject({
        rowCount: 1,
      });
      for (const id of [L, M]) {
        const before = await digest(C);
        expect(await as("TL", C, edit, [id, w.id.TL]), set).toMatchObject({ rowCount: 0 });
        await expect(w.db.owner.query(edit, [id, w.id.TL]), set).rejects.toMatchObject({
          code: "42501",
          message: "contacts: contact erased, it does not change",
        });
        expect(await digest(C)).toBe(before);
      }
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

  // Sweep A9 (AC-3): every command of the product on an erased contact, over the real handlers and the real database.
  it("khoá sau khi xoá: PATCH, reveal, merge hai chiều và erase lần hai trả 409 erased, không dòng nào đổi; đối chứng N", async () => {
    const h = contactsAs("TL", C);
    const req = (id: string, method: string, part: string, body?: unknown) =>
      new Request(`http://x/api/v1/contacts/${id}${part}`, {
        method,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    const v = await version(L);
    const before = await digest(C);
    const answers: [string, Response][] = [
      ["PATCH", await h.update(req(L, "PATCH", "", { version: v, notes: "x" }), L)],
      ["reveal", await h.reveal(req(L, "POST", "/reveal"), L)],
      ["merge vào L", await h.merge(req(L, "POST", "/merge", { from: N, version: v }), L)],
      [
        "merge L vào N",
        await h.merge(req(N, "POST", "/merge", { from: L, version: await version(N) }), N),
      ],
      ["erase", await h.erase(eraseReq(L, { version: v, requestedOn: vnDay(-1) }), L)],
    ];
    for (const [what, res] of answers) {
      expect(res.status, what).toBe(409);
      expect(await res.json(), what).toEqual({ error: "erased" });
    }
    expect(await digest(C)).toBe(before);
    // Control: the same PATCH on a contact in use goes through.
    const live = await h.update(req(N, "PATCH", "", { version: await version(N), notes: "x" }), N);
    expect(live.status).toBe(200);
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

  // E4: the matrix written before the code — five people (P = LA, Q = X, the second list agent, K = BA, S = CA,
  // T = TL) × two contacts (L of P, N of K) × two layers (the API over the real handler, and a direct update of
  // erased_at under the API role). One assert per cell: 20 cells.
  it("ma trận 5 người × 2 liên hệ × 2 lớp: chỉ T xoá được qua API; câu sửa thẳng bị từ chối với cả năm", async () => {
    const C = await freshCompany();
    const ids = {
      L: await contact(C, "[Tên] Chủ 21", ["0900000021"], { owner: "LA" }),
      N: await contact(C, "[Tên] Chủ 22", ["0900000022"], { owner: "BA" }),
    };
    const PEOPLE5 = ["LA", "X", "BA", "CA", "TL"] as const;
    type Cell = [Person, keyof typeof ids, "api" | "sql", 200 | 403 | "refused"];
    const MATRIX: Cell[] = [
      ...PEOPLE5.flatMap((who) =>
        (["L", "N"] as const).map((c): Cell => [who, c, "sql", "refused"]),
      ),
      ...PEOPLE5.flatMap((who) =>
        (["L", "N"] as const).map((c): Cell => [who, c, "api", who === "TL" ? 200 : 403]),
      ),
    ];
    expect(MATRIX).toHaveLength(20);
    let asserted = 0;
    for (const [who, c, layer, want] of MATRIX) {
      const id = ids[c];
      const before = await digest(C);
      const cell = `${who} ${c} ${layer}`;
      if (layer === "sql") {
        const r = await as(
          who,
          C,
          "update contacts set erased_at = now(), erased_by = $2, erase_requested_on = current_date, full_name = null, phones = null, phone_key = null, version = version + 1 where id = $1",
          [id, w.id[who]],
        );
        // Which layer refuses whom, written before: the update rule hides every row from the company admin (no contact
        // cell, 0 rows); the other four reach the row and the trigger refuses the mark (42501).
        if (who === "CA") expect(r, cell).toMatchObject({ rowCount: 0 });
        else expect(r, cell).toBe("42501");
        expect(await digest(C), cell).toBe(before);
      } else {
        const res = await contactsAs(who, C).erase(
          eraseReq(id, { version: await version(id), requestedOn: vnDay(-1) }),
          id,
        );
        expect(res.status, cell).toBe(want);
        if (want === 403) expect(await digest(C), cell).toBe(before);
        else
          expect(
            (await w.db.owner.query("select full_name, phones from contacts where id = $1", [id]))
              .rows[0],
            cell,
          ).toEqual({ full_name: null, phones: null });
      }
      asserted += 1;
    }
    expect(asserted).toBe(MATRIX.length);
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

  // S4-r4 t1, t6: the layers E12 declares, object × layer. The same person is a team lead of A and of B, so only the
  // company of the session separates the refusal from the control.
  it("liên hệ: sàn B gọi …/erase với mã của A → 404; sửa thẳng dấu xoá đổi 0 dòng; đối chứng ở sàn A", async () => {
    const L = await contact(w.A, "[Tên] Chủ 03", ["0900000023"]);
    const body = { version: await version(L), requestedOn: vnDay(-1) };
    const before = await digest(w.A);
    const res = await contactsAs("TL", w.B).erase(eraseReq(L, body), L);
    expect(res.status).toBe(404);
    expect(await res.text()).not.toMatch(/Chủ 03|0900000023/);
    const mark = `update contacts set erased_at = now(), erased_by = $2, erase_requested_on = current_date, full_name = null,
      phones = null, phone_key = null, version = version + 1 where id = $1`;
    expect(await as("TL", w.B, mark, [L, w.id.TL])).toMatchObject({ rowCount: 0 });
    // The edit too (sweep A11): PATCH answers 404, and a direct edit of the name or the numbers changes no row.
    const patch = () =>
      new Request(`http://x/api/v1/contacts/${L}`, {
        method: "PATCH",
        body: JSON.stringify({ version: body.version, fullName: "[Tên] Đổi" }),
      });
    expect((await contactsAs("TL", w.B).update(patch(), L)).status).toBe(404);
    for (const set of [
      "full_name = '[Tên] Đổi'",
      "phones = '0900000029', phone_key = '0900000029'",
    ])
      expect(
        await as(
          "TL",
          w.B,
          `update contacts set ${set}, version = version + 1, updated_at = now(), updated_by = $2 where id = $1`,
          [L, w.id.TL],
        ),
        set,
      ).toMatchObject({ rowCount: 0 });
    expect(await as("TL", w.B, "select id from contacts where id = $1", [L])).toMatchObject({
      rowCount: 0,
    });
    expect(await digest(w.A)).toBe(before);
    // Control: in A the same statement reaches the row and is refused, and the same request erases it.
    expect(await as("TL", w.A, mark, [L, w.id.TL])).toBe("42501");
    expect((await contactsAs("TL", w.A).update(patch(), L)).status).toBe(200);
    const now = { ...body, version: await version(L) };
    expect((await contactsAs("TL", w.A).erase(eraseReq(L, now), L)).status).toBe(200);
  });

  it("căn: sàn B gọi DELETE với mã của A → 404; sửa thẳng dấu xoá đổi 0 dòng; đối chứng ở sàn A", async () => {
    const X = await listing(w.A);
    const v = await listingVersion(X);
    const before = await listingDigest(w.A);
    const res = await removerAs("TL", w.B)(deleteReq(X, v), X);
    expect(res.status).toBe(404);
    const mark =
      "update listings set removed_at = now(), removed_by = $2, version = version + 1 where id = $1";
    expect(await as("TL", w.B, mark, [X, w.id.TL])).toMatchObject({ rowCount: 0 });
    const priced = (company: string, n: number) =>
      createListingsHandlers({
        door: doorAs("TL", company),
        withCompany,
        now: () => new Date(),
      }).change(
        new Request(`http://x/api/v1/listings/${X}`, {
          method: "PATCH",
          body: JSON.stringify({
            version: n,
            change: { field: "listPrice", listPrice: 3100000000 },
          }),
        }),
        X,
      );
    expect((await priced(w.B, v)).status).toBe(404);
    const price = "update listings set list_price = 1, version = version + 1 where id = $1";
    expect(await as("TL", w.B, price, [X])).toMatchObject({ rowCount: 0 });
    expect(await listingDigest(w.A)).toBe(before);
    expect(await as("TL", w.A, mark, [X, w.id.TL])).toBe("42501");
    expect((await priced(w.A, v)).status).toBe(200);
    const last = await listingVersion(X);
    expect((await removerAs("TL", w.A)(deleteReq(X, last), X)).status).toBe(204);
  });
});

describe("hàm đặc quyền đúng khuôn", () => {
  it("app.erase_contact: definer, search_path cố định, chủ là vai danh tính, chỉ vai API gọi được, không SQL động", async () => {
    await expectNarrowDefiner("app.erase_contact(uuid, integer, date)");
  });
  // Row 18e: migration 049 replaces 045's app.removed_contact_for_phone (newest only) with every removed contact of a
  // number, and adds the same-number mark before an erase; both hold the same five rules.
  it("app.removed_contacts_for_phone (migration 049, thay hàm của 045): cùng khuôn", async () => {
    await expectNarrowDefiner("app.removed_contacts_for_phone(text)");
  });
  it("app.mark_same_number_for_erase (migration 049): cùng khuôn", async () => {
    await expectNarrowDefiner("app.mark_same_number_for_erase(uuid, text, date)");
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
  for (const t of f.src.matchAll(
    /\b(?:(?<!distinct\s)from|join|update|insert\s+into)\s+([a-z_][a-z0-9_.]*)/gi,
  ))
    expect(t[1], `${t[1]} named without its schema`).toMatch(
      /^(public|app|identity|pg_catalog)\.|^chain$/,
    );
  // Execute: nobody through public, and of the roles that are no superuser only the API role (and its members) and the
  // owner.
  expect(f.acl, "không có danh sách quyền nghĩa là ai cũng gọi được").not.toBeNull();
  expect(f.acl).not.toMatch(/(^|[{,])=X/);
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

// ---- Task 3: removing a listing created by mistake (app.remove_listing, Hỏi-5, Hỏi-9) ----

type Status = "Incomplete" | "Active" | "Pending" | "Hold" | "Withdrawn" | "Closed";
const units = () => sampleCatalog().units;
let nextUnit = 0;

/** One listing of `company` on a catalog unit, kept by `keeper` (or nobody), in `status`, version 1. */
async function listing(
  company: string,
  status: Status = "Active",
  keeper: Person | null = "LA",
): Promise<string> {
  const id = crypto.randomUUID();
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, furnished, occupant_type,
       list_agent_user_id, list_agent_full_name, close_price, close_date, withdrawn_reason)
     values ($1, $2, $3, 3000000000, 'Excluded', 'Furnished', 'Owner', $4, $5,
       case when $3 = 'Closed' then 2900000000 end, case when $3 = 'Closed' then date '2026-12-01' end,
       case when $3 = 'Withdrawn' then 'owner_changed_mind' end)`,
    [id, company, status, keeper ? w.id[keeper] : null, keeper ? "[Tên]" : null],
  );
  const all = units();
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
    [
      id,
      company,
      all[nextUnit++ % all.length]!.upi,
      ["Incomplete", "Active", "Pending", "Hold"].includes(status),
    ],
  );
  return id;
}

const listingVersion = async (id: string) =>
  (await w.db.owner.query<{ version: number }>("select version from listings where id = $1", [id]))
    .rows[0]!.version;

/** Calls app.remove_listing as `who` in `company`; answers code and reason, or the SQLSTATE. */
async function removeListing(
  who: Person,
  company: string,
  id: string,
  version?: number,
): Promise<{ code: string; reason: string | null } | string> {
  const r = await as(who, company, "select * from app.remove_listing($1, $2)", [
    id,
    version ?? (await listingVersion(id)),
  ]);
  if (typeof r === "string") return r;
  return r.rows[0] as { code: string; reason: string | null };
}

/** A digest of every listing of `company` and its unit links as the owner sees them. */
async function listingDigest(company: string): Promise<string> {
  const r = await w.db.owner.query<{ d: string }>(
    `select md5(coalesce((select string_agg(row_to_json(l)::text, ',' order by id) from listings l where company_id = $1), '')
             || coalesce((select string_agg(row_to_json(u)::text, ',' order by listing_id) from listing_units u
                           where company_id = $1), '')) as d`,
    [company],
  );
  return r.rows[0]!.d;
}

describe("căn đã xoá", () => {
  const [PHOTO1, PHOTO2] = [crypto.randomUUID(), crypto.randomUUID()];
  let C: string;
  let X1: string;
  let X2: string;
  let R: string;
  beforeAll(async () => {
    C = await freshCompany();
    X1 = await listing(C);
    X2 = await listing(C);
    // S4-r2 t2: both units are ready to send (the sample lacks only the legal status), so a send of X2 refused after
    // the removal is refused because it is removed and for no other reason.
    await w.db.owner.query(
      "update listings set legal_status = 'Sổ hồng' where id = any ($1::uuid[])",
      [[X1, X2]],
    );
    R = await contact(C, "[Tên] Chủ 07", ["0900000017"], { owner: "BA" });
    await w.db.owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, 'Seller', $4)`,
      [C, R, X2, w.id.LA],
    );
    // X2 has a photo and a history line: what the removal keeps (Hỏi-9) and what no reader may show again. X1 has the
    // same photo, the control of the door that gives a photo by its own id.
    for (const [photo, listingId] of [
      [PHOTO1, X1],
      [PHOTO2, X2],
    ] as const) {
      await w.db.owner.query(
        `insert into listing_photos (id, company_id, listing_id, permission, is_cover, mime_type, width, height,
                                     thumb_width, thumb_height, full_bytes, thumb_bytes, added_by)
         values ($1, $2, $3, 'Public', true, 'image/webp', 2560, 1920, 480, 360, 3, 3, $4)`,
        [photo, C, listingId, w.id.LA],
      );
      await w.db.owner.query(
        `insert into photo_bytes (company_id, photo_id, variant, bytes)
         values ($1, $2, 'full', '\\x010203'), ($1, $2, 'thumb', '\\x010203')`,
        [C, photo],
      );
    }
    await w.db.owner.query(
      `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
       values ($1, $2, 'Created', $3, '{ListAgent}')`,
      [C, X2, w.id.LA],
    );
  });

  it("R hết là chủ nhà căn đang dùng: trước khi xoá căn, người phụ trách R không thấy số, Trưởng nhóm thấy", async () => {
    const r = await as("BA", C, "select app.contact_phones($1) as p", [R]);
    expect(r).toMatchObject({ rows: [{ p: [] }] });
    const lead = await as("TL", C, "select app.contact_phones($1) as p", [R]);
    expect(lead).toMatchObject({ rows: [{ p: ["0900000017"] }] });
    // S4-r6 t12: the control of the Contacts grid — X2 stands on R's row before it is removed, and no longer after.
    const list = (await (
      await contactsAs("TL", C).list(new Request("http://x/api/v1/contacts"))
    ).json()) as { contacts: { id: string; ownerListings: string[] }[] };
    expect(list.contacts.find((c) => c.id === R)?.ownerListings).toEqual([X2]);
  });

  it("vai API đọc listings không thấy X2", async () => {
    // S4-r2 t2, the control before the removal: X2 is found, on offer and misses nothing to be sent.
    expect(
      await withCompany(w.pool, { userId: w.id.LA, companyId: C }, (c) => checkSendable(c, [X2])),
    ).toEqual([{ id: X2, found: true, status: "Active", missing: [] }]);
    expect(await removeListing("TL", C, X2)).toEqual({ code: "ok", reason: null });
    const seen = await as("LA", C, "select id from listings where id = any ($1)", [[X1, X2]]);
    expect(seen).toMatchObject({ rows: [{ id: X1 }], rowCount: 1 });
    // S4-r1 t11: pinned, with its control — X1's unit link is read, X2's link stays in the table (Hỏi-9) but closed.
    const units = await as(
      "LA",
      C,
      "select listing_id, open from listing_units where listing_id = any ($1) order by listing_id = $2",
      [[X1, X2], X1],
    );
    expect(units).toMatchObject({
      rows: [
        { listing_id: X2, open: false },
        { listing_id: X1, open: true },
      ],
    });
  });

  it("ảnh, lịch sử, chủ nhà của X2 còn trong bảng", async () => {
    const o = w.db.owner;
    const l = (
      await o.query("select removed_at, removed_by, version from listings where id = $1", [X2])
    ).rows[0];
    expect(l).toMatchObject({ removed_by: w.id.TL, version: 2 });
    expect(l?.removed_at).not.toBeNull();
    expect(
      (await o.query("select open from listing_units where listing_id = $1", [X2])).rows,
    ).toEqual([{ open: false }]);
    expect(
      (
        await o.query("select 1 from listing_owners where listing_id = $1 and removed_at is null", [
          X2,
        ])
      ).rowCount,
    ).toBe(1);
    for (const table of ["listing_photos", "listing_events"])
      expect(
        (await o.query(`select 1 from ${table} where listing_id = $1`, [X2])).rowCount,
        table,
      ).toBe(1);
  });

  // E8: the table written before the code — twelve readers of a listing, each one assert that X2 is gone from it, read
  // as LA, who kept X2. Where the reader also lists X1 (kept, in use), the same read shows X1: the control.
  it("bảng 12 bên đọc: không bên nào còn trả X2", async () => {
    const asLA = <T>(fn: (c: DbClient) => Promise<T>) =>
      withCompany(w.pool, { userId: w.id.LA, companyId: C }, fn);
    const door = doorAs("LA", C);
    const get = (path: string) => new Request(`http://x${path}`);
    const unitOf = async (id: string) =>
      (
        await w.db.owner.query<{ upi: string; code: string }>(
          `select lu.upi, cu.building_name || '-' || cu.unit_number as code
             from listing_units lu join catalog_units cu on cu.upi = lu.upi where lu.listing_id = $1`,
          [id],
        )
      ).rows[0]!;
    const [u1, u2] = [await unitOf(X1), await unitOf(X2)];
    const search = createUnitSearchHandlers({ door, withCompany });
    const searchText = async (code: string) =>
      JSON.stringify(
        await (
          await search.search(get(`/api/v1/catalog/units?code=${encodeURIComponent(code)}`))
        ).json(),
      );
    const READERS: [string, () => Promise<void>][] = [
      [
        "Bảng hàng và hồ sơ căn (một lối đọc)",
        async () => {
          const ids = (await asLA((c) => readInventory(c, w.id.LA))).current.map((l) => l.id);
          expect(ids).toContain(X1);
          expect(ids).not.toContain(X2);
        },
      ],
      [
        "Hôm nay",
        async () => {
          // S4-r2 t3: read a year on, when every unit LA keeps on offer is due a call — X1 among them — so the read is
          // shown to list a unit before it is shown not to list X2.
          const later = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
          const today = JSON.stringify(await asLA((c) => readToday(c, w.id.LA, later)));
          expect(today).toContain(X1);
          expect(today).not.toContain(X2);
        },
      ],
      [
        "tìm theo mã",
        async () => {
          expect(await searchText(u1.code)).toContain(X1);
          expect(await searchText(u2.code)).not.toContain(X2);
        },
      ],
      [
        "tìm theo nơi",
        async () => {
          expect(await asLA((c) => openListingOnPlace(c, { upi: u1.upi }))).toBe(X1);
          expect(await asLA((c) => openListingOnPlace(c, { upi: u2.upi }))).toBeUndefined();
        },
      ],
      [
        "chọn gửi",
        async () => {
          expect(await asLA((c) => checkSendable(c, [X2]))).toEqual([{ id: X2, found: false }]);
        },
      ],
      [
        // S4-r9 t8: the door by the photo's own id, which a page opened before the removal still holds. The record
        // itself reads what Bảng hàng reads, so it is no reader of its own.
        "ảnh theo mã ảnh",
        async () => {
          const photos = createPhotoHandlers({ door, withCompany, store: postgresPhotoStore });
          const at = (id: string) => get(`/api/v1/listing-photos/${id}`);
          const move = (id: string) =>
            new Request(at(id), { method: "PATCH", body: JSON.stringify({ action: "cover" }) });
          for (const size of ["full", "thumb"]) {
            expect((await photos.bytes(at(PHOTO1), PHOTO1, size)).status, size).toBe(200);
            expect((await photos.bytes(at(PHOTO2), PHOTO2, size)).status, size).toBe(404);
          }
          expect((await photos.change(move(PHOTO1), PHOTO1)).status).toBe(200);
          expect((await photos.change(move(PHOTO2), PHOTO2)).status).toBe(404);
        },
      ],
      [
        "ảnh",
        async () => {
          const photos = createPhotoHandlers({ door, withCompany, store: () => ({}) as never });
          expect((await photos.list(get(`/api/v1/listings/${X1}/photos`), X1)).status).toBe(200);
          expect((await photos.list(get(`/api/v1/listings/${X2}/photos`), X2)).status).toBe(404);
        },
      ],
      [
        "lịch sử",
        async () => {
          const events = createEventsHandlers({ door, withCompany });
          expect((await events.read(get(`/api/v1/listings/${X1}/events`), X1)).status).toBe(200);
          expect((await events.read(get(`/api/v1/listings/${X2}/events`), X2)).status).toBe(404);
        },
      ],
      [
        "chủ nhà",
        async () => {
          const owners = createOwnersHandlers({ door, withCompany });
          expect((await owners.list(get(`/api/v1/listings/${X1}/owners`), X1)).status).toBe(200);
          expect((await owners.list(get(`/api/v1/listings/${X2}/owners`), X2)).status).toBe(404);
        },
      ],
      [
        "mã căn",
        async () => {
          const codes = await asLA((c) => listingUnitCodes(c, [X1, X2]));
          expect(codes.map((r) => r.id)).toEqual([X1]);
        },
      ],
      [
        "link đã gửi",
        async () => {
          const links = createShareLinksHandlers({
            door: door as never,
            withCompany,
            checkSendable,
            newCode: () => `x${crypto.randomUUID().replace(/-/g, "").slice(0, 21)}`,
          });
          // S4-r2 t2: both units were made ready to send before the removal (beforeAll, and its control in «vai API
          // đọc listings»), so the one reason left to refuse X2 is that it is removed. X1, in use, goes into a link.
          const send = (id: string) =>
            links.create(
              new Request("http://x/api/v1/share-links", {
                method: "POST",
                body: JSON.stringify({ listingIds: [id] }),
              }),
            );
          const res = await send(X2);
          expect(res.status).toBe(422);
          expect(await res.json()).toEqual({
            error: "listing_not_found",
            listingIds: [X2],
            refused: [{ id: X2, why: "listing_not_found" }],
          });
          const sent = await send(X1);
          expect(sent.status, await sent.clone().text()).toBeLessThan(300);
          expect(
            (await w.db.owner.query("select 1 from share_link_listing where listing_id = $1", [X1]))
              .rowCount,
          ).toBe(1);
          expect(
            (await w.db.owner.query("select 1 from share_link_listing where listing_id = $1", [X2]))
              .rowCount,
          ).toBe(0);
        },
      ],
      [
        "chủ nhà còn dùng của liên hệ",
        async () => {
          const list = (await (await contactsAs("TL", C).list(get("/api/v1/contacts"))).json()) as {
            contacts: { id: string; ownerListings: string[] }[];
          };
          // R is on the list, with no unit left; before the removal its row named X2 (the first case of this table).
          expect(list.contacts.find((c) => c.id === R)?.ownerListings).toEqual([]);
        },
      ],
    ];
    expect(READERS).toHaveLength(12);
    for (const [name, check] of READERS) {
      try {
        await check();
      } catch (err) {
        throw new Error(`bên đọc «${name}»: ${String(err)}`, { cause: err });
      }
    }
  });

  // S4-r8 t9: the two doors by listing id the table above does not read (row 14b). The comparables also list other
  // units of the building, so a removed one must leave the answer about its neighbour too.
  it("hai cửa theo mã căn ngoài bảng 12: giá đáy và căn so sánh trả 404, căn bên cạnh thôi kể căn đã xoá", async () => {
    const D = await freshCompany();
    const floor = createFloorPricesHandlers({ door: doorAs("LA", D), withCompany });
    const near = createComparablesHandlers({ door: doorAs("LA", D), withCompany });
    const get = (id: string, what: string) => new Request(`http://x/api/v1/listings/${id}/${what}`);
    const [kept, gone] = [await listing(D), await listing(D)];
    // Two units of one building with as many bedrooms: each is a comparable of the other.
    const pair = units().flatMap((a) =>
      units()
        .filter(
          (b) =>
            b.upi !== a.upi &&
            b.buildingKey === a.buildingKey &&
            b.bedroomsTotal === a.bedroomsTotal,
        )
        .map((b) => [a.upi, b.upi] as const),
    )[0]!;
    for (const [id, upi] of [
      [kept, pair[0]],
      [gone, pair[1]],
    ] as const)
      await w.db.owner.query("update listing_units set upi = $2 where listing_id = $1", [id, upi]);
    const neighbours = async () =>
      (
        (await (await near.read(get(kept, "comparables"), kept)).json()) as {
          items: { listingId: string }[];
        }
      ).items.map((i) => i.listingId);
    expect(await neighbours(), "đối chứng: trước khi xoá").toEqual([gone]);
    expect((await floor.read(get(gone, "floor-prices"), gone)).status).toBe(200);
    expect((await near.read(get(gone, "comparables"), gone)).status).toBe(200);
    expect(await removeListing("TL", D, gone)).toMatchObject({ code: "ok" });
    expect(await neighbours()).toEqual([]);
    expect((await floor.read(get(gone, "floor-prices"), gone)).status).toBe(404);
    expect((await near.read(get(gone, "comparables"), gone)).status).toBe(404);
    expect((await floor.read(get(kept, "floor-prices"), kept)).status).toBe(200);
  });

  it("dưới vai API của cả năm vai: listings và app.listing_kept_by_me theo X2 không trả gì", async () => {
    for (const who of ["LA", "X", "BA", "CA", "TL"] as const) {
      const seen = await as(who, C, "select id from listings where id = $1", [X2]);
      expect(seen, who).toMatchObject({ rowCount: 0 });
      // S4-r2 (out of contract, routed to a fix): pinned to false for every role, beside the control on X1, which is
      // in use and kept by LA — true for LA alone. A call that fails reads as its error and fails the pin.
      const kept = await as(
        who,
        C,
        "select app.listing_kept_by_me($1) as removed, app.listing_kept_by_me($2) as in_use",
        [X2, X1],
      );
      expect(kept, who).toMatchObject({ rows: [{ removed: false, in_use: who === "LA" }] });
    }
  });

  it("R hết là chủ nhà căn đang dùng: người phụ trách R và Trưởng nhóm đọc được số theo quyền Liên hệ", async () => {
    for (const who of ["BA", "TL"] as const) {
      const r = await as(who, C, "select app.contact_phones($1) as p", [R]);
      expect(r, who).toMatchObject({ rows: [{ p: ["0900000017"] }] });
    }
  });

  it("R hết là chủ nhà căn đang dùng: lưới Liên hệ không còn X2 ở dòng R, và Trưởng nhóm xoá được R", async () => {
    const h = contactsAs("TL", C);
    const list = (await (await h.list(new Request("http://x/api/v1/contacts"))).json()) as {
      contacts: { id: string; ownerListings: string[] }[];
    };
    expect(list.contacts.find((c) => c.id === R)?.ownerListings).toEqual([]);
    const res = await h.remove(
      new Request(`http://x/api/v1/contacts/${R}`, { method: "DELETE" }),
      R,
    );
    expect(res.status).toBe(204);
    // Đối chứng: liên hệ còn là chủ nhà của căn đang dùng X1 vẫn bị chặn «still-owner».
    const S = await contact(C, "[Tên] Chủ 08", ["0900000018"]);
    await w.db.owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, 'Seller', $4)`,
      [C, S, X1, w.id.LA],
    );
    const kept = await h.remove(
      new Request(`http://x/api/v1/contacts/${S}`, { method: "DELETE" }),
      S,
    );
    expect(kept.status).toBe(409);
    expect(await kept.json()).toMatchObject({ error: "still-owner" });
  });

  // Sweep of `expected` (15/12, A1): LA kept the unit and read its owner's number through it. Once the unit is removed
  // no path gives LA the number any more: the function, the raw columns, the unit's owners and the contact's reveal.
  it("căn đã xoá: người từng giữ căn không còn đọc được số chủ nhà, ở API lẫn dưới vai API; đối chứng trước khi xoá", async () => {
    const C2 = await freshCompany();
    const X = await listing(C2);
    const owner = await contact(C2, "[Tên] Chủ 09", ["0900000019"], { owner: "BA" });
    await w.db.owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, 'Seller', $4)`,
      [C2, owner, X, w.id.LA],
    );
    const owners = createOwnersHandlers({ door: doorAs("LA", C2), withCompany });
    const contacts = contactsAs("LA", C2);
    const listed = await owners.list(new Request(`http://x/api/v1/listings/${X}/owners`), X);
    const ownerRow = ((await listed.json()) as { owners: { id: string }[] }).owners[0]!.id;
    const revealInUnit = () =>
      owners.reveal(
        new Request(`http://x/api/v1/listings/${X}/owners/${ownerRow}/reveal`, { method: "POST" }),
        X,
        ownerRow,
      );
    const numberByFunction = () => as("LA", C2, "select app.contact_phones($1) as p", [owner]);

    expect(await numberByFunction()).toMatchObject({ rows: [{ p: ["0900000019"] }] });
    const before = await revealInUnit();
    expect(before.status).toBe(200);
    expect((await before.text()).replace(/\D/g, "")).toContain("900000019");

    expect(await removeListing("TL", C2, X)).toMatchObject({ code: "ok" });

    expect(await numberByFunction()).toMatchObject({ rows: [{ p: [] }] });
    for (const column of ["phones", "phone_key"])
      expect(
        await as("LA", C2, `select ${column} from contacts where id = $1`, [owner]),
        column,
      ).toBe("42501");
    const answers: [string, number, Response][] = [
      ["hiện số trong căn", 404, await revealInUnit()],
      [
        "chủ nhà của căn",
        404,
        await owners.list(new Request(`http://x/api/v1/listings/${X}/owners`), X),
      ],
      [
        "hiện số ở Liên hệ",
        403,
        await contacts.reveal(
          new Request(`http://x/api/v1/contacts/${owner}/reveal`, { method: "POST" }),
          owner,
        ),
      ],
      ["lưới Liên hệ", 200, await contacts.list(new Request("http://x/api/v1/contacts"))],
    ];
    for (const [what, want, res] of answers) {
      expect.soft(res.status, what).toBe(want);
      expect((await res.text()).replace(/\D/g, " "), what).not.toMatch(/900 ?000 ?019/);
    }
  });

  it("một căn đã xoá không xoá lại, không sửa được", async () => {
    expect(await removeListing("TL", C, X2, 2)).toMatchObject({ code: "not-found" });
    // S4-r9 t9: the save of someone who had the record open, with the version they saw and with the one it has now.
    const save = (id: string, v: number) =>
      createListingsHandlers({
        door: doorAs("TL", C),
        withCompany,
        now: () => new Date(),
      }).change(
        new Request(`http://x/api/v1/listings/${id}`, {
          method: "PATCH",
          body: JSON.stringify({
            version: v,
            change: { field: "listPrice", listPrice: 3100000000 },
          }),
        }),
        id,
      );
    const now = await listingVersion(X2);
    for (const v of [now - 1, now]) expect((await save(X2, v)).status, `version ${v}`).toBe(404);
    const r = await as(
      "TL",
      C,
      "update listings set list_price = 1, version = version + 1 where id = $1",
      [X2],
    );
    expect(r).toMatchObject({ rowCount: 0 });
  });
});

describe("ai xoá được căn", () => {
  // Written before the code (Hỏi-5): [who, keeper of the unit, code].
  const MATRIX: [Person, Person | null, string][] = [
    ["LA", "LA", "ok"],
    ["LA", "X", "forbidden"],
    ["LA", null, "forbidden"],
    ["BA", "BA", "forbidden"],
    ["CA", "LA", "forbidden"],
    ["TL", "LA", "ok"],
    ["TL", null, "ok"],
  ];
  it.each(MATRIX)("%s xoá căn của %s → %s", async (who, keeper, code) => {
    const C = await freshCompany();
    const X = await listing(C, "Active", keeper);
    const before = await listingDigest(C);
    expect(await removeListing(who, C, X)).toMatchObject({ code });
    if (code !== "ok") expect(await listingDigest(C)).toBe(before);
  });

  // E9: the matrix written before the code — five people (P = LA, Q = X, K = BA, S = CA, T = TL) × three units (kept
  // by P, kept by Q, kept by no one) × two layers (DELETE over the real handler, and a direct update of removed_at under
  // the API role). A list agent removes the unit they keep, the team lead any; one assert per cell: 30 cells.
  it("ma trận 5 người × 3 căn × 2 lớp: P và Q xoá căn mình giữ, T xoá cả ba, K và S nhận 403; câu sửa thẳng bị từ chối", async () => {
    const C = await freshCompany();
    const PEOPLE5 = ["LA", "X", "BA", "CA", "TL"] as const;
    const KEEPERS = ["LA", "X", null] as const;
    type Cell = [Person, Person | null, "api" | "sql", 204 | 403 | "refused"];
    const allowed = (who: Person, keeper: Person | null) =>
      who === "TL" || ((who === "LA" || who === "X") && keeper === who);
    const MATRIX: Cell[] = (["sql", "api"] as const).flatMap((layer) =>
      PEOPLE5.flatMap((who) =>
        KEEPERS.map((keeper): Cell => [
          who,
          keeper,
          layer,
          layer === "sql" ? "refused" : allowed(who, keeper) ? 204 : 403,
        ]),
      ),
    );
    expect(MATRIX).toHaveLength(30);
    let asserted = 0;
    for (const [who, keeper, layer, want] of MATRIX) {
      const X = await listing(C, "Active", keeper);
      const before = await listingDigest(C);
      const cell = `${who} on ${keeper ?? "none"} ${layer}`;
      if (layer === "sql") {
        const r = await as(
          who,
          C,
          "update listings set removed_at = now(), removed_by = $2, version = version + 1 where id = $1",
          [X, w.id[who]],
        );
        // As for contacts: no row for the company admin, who may not update a listing; the trigger for the others.
        if (who === "CA") expect(r, cell).toMatchObject({ rowCount: 0 });
        else expect(r, cell).toBe("42501");
        expect(await listingDigest(C), cell).toBe(before);
      } else {
        const res = await removerAs(who, C)(deleteReq(X, await listingVersion(X)), X);
        expect(res.status, cell).toBe(want);
        if (want === 403) expect(await listingDigest(C), cell).toBe(before);
        else
          expect(
            (await w.db.owner.query("select removed_by from listings where id = $1", [X])).rows[0],
            cell,
          ).toEqual({ removed_by: w.id[who] });
      }
      asserted += 1;
    }
    expect(asserted).toBe(MATRIX.length);
  });

  it("lần sửa lệch → conflict, không đổi gì", async () => {
    const C = await freshCompany();
    const X = await listing(C);
    const before = await listingDigest(C);
    expect(await removeListing("TL", C, X, 7)).toMatchObject({ code: "conflict" });
    expect(await listingDigest(C)).toBe(before);
  });
});

describe("căn nào xoá được", () => {
  it.each(["Incomplete", "Active", "Pending", "Hold", "Withdrawn"] as const)(
    "%s → ok",
    async (status) => {
      const C = await freshCompany();
      const X = await listing(C, status);
      expect(await removeListing("TL", C, X)).toEqual({ code: "ok", reason: null });
      const u = await w.db.owner.query("select open from listing_units where listing_id = $1", [X]);
      expect(u.rows).toEqual([{ open: false }]);
    },
  );

  // E9 (S4-r1 t8, t9): the table written before the code — eight states of a listing × what DELETE answers, over the real
  // handler. A sold unit, a leased unit and a sent unit are made by the real commands (the status change of row 10 and
  // the send of row 16), never written into the tables by hand. The database holds no lease kind yet
  // (src/modules/listings/comparables-read.ts): «Đã cho thuê» is the Closed status under its lease word, closed by the
  // same command on its own unit.
  const changer = (C: string) =>
    createListingsHandlers({ door: doorAs("LA", C), withCompany, now: () => new Date() });
  const closeBy = async (C: string, X: string, closeDate: string) => {
    const res = await changer(C).change(
      new Request(`http://x/api/v1/listings/${X}`, {
        method: "PATCH",
        body: JSON.stringify({
          version: await listingVersion(X),
          change: {
            field: "standardStatus",
            standardStatus: "Closed",
            closePrice: 2900000000,
            closeDate,
          },
        }),
      }),
      X,
    );
    expect(res.status, "lệnh đổi trạng thái").toBe(200);
  };
  const sendBy = async (C: string, X: string) => {
    // Ready to list: the one condition the sample listing lacks is its legal status.
    await w.db.owner.query("update listings set legal_status = 'Sổ hồng' where id = $1", [X]);
    const res = await createShareLinksHandlers({
      door: doorAs("LA", C) as never,
      withCompany,
      checkSendable,
      newCode: () => newShareCode(),
    }).create(
      new Request("http://x/api/v1/share-links", {
        method: "POST",
        body: JSON.stringify({ listingIds: [X] }),
      }),
    );
    expect(res.status, "lệnh gửi").toBeLessThan(300);
  };
  type Row = [string, Status, ((C: string, X: string) => Promise<void>) | null, number, unknown];
  const STATES: Row[] = [
    ["Chưa đủ để rao", "Incomplete", null, 204, null],
    ["Đang bán", "Active", null, 204, null],
    ["Đặt cọc", "Pending", null, 204, null],
    ["Tạm giữ", "Hold", null, 204, null],
    ["Ngừng hẳn", "Withdrawn", null, 204, null],
    [
      "Đã bán",
      "Active",
      (C, X) => closeBy(C, X, "2026-12-01"),
      409,
      { error: "blocked", reason: "closed" },
    ],
    [
      "Đã cho thuê",
      "Active",
      (C, X) => closeBy(C, X, "2026-12-02"),
      409,
      { error: "blocked", reason: "closed" },
    ],
    ["đã nằm trong link đã gửi", "Active", sendBy, 409, { error: "blocked", reason: "shared" }],
  ];
  it("bảng 8 trạng thái qua lệnh thật: năm trạng thái xoá được, Đã bán, Đã cho thuê, đã gửi bị chặn kèm lý do và không dòng nào đổi", async () => {
    expect(STATES).toHaveLength(8);
    for (const [name, status, make, want, body] of STATES) {
      const C = await freshCompany();
      const X = await listing(C, status);
      if (make) await make(C, X);
      const before = await listingDigest(C);
      const res = await removerAs("TL", C)(deleteReq(X, await listingVersion(X)), X);
      expect(res.status, name).toBe(want);
      if (want === 409) {
        expect(await res.json(), name).toEqual(body);
        expect(await listingDigest(C), name).toBe(before);
        // Control in the same company: a unit on offer beside the blocked one goes.
        const twin = await listing(C);
        const gone = await removerAs("TL", C)(deleteReq(twin, await listingVersion(twin)), twin);
        expect(gone.status, `đối chứng cùng sàn: ${name}`).toBe(204);
      } else
        expect(
          (await w.db.owner.query("select removed_by from listings where id = $1", [X])).rows,
          name,
        ).toEqual([{ removed_by: w.id.TL }]);
    }
  });

  it("đối chứng: căn đang bán trước khi gửi xoá được; sau khi gửi bằng lệnh thật thì bị chặn", async () => {
    const C = await freshCompany();
    const twin = await listing(C);
    expect(await removeListing("TL", C, twin)).toMatchObject({ code: "ok" });
    const X = await listing(C);
    await sendBy(C, X);
    expect(await removeListing("TL", C, X)).toEqual({ code: "blocked", reason: "shared" });
  });

  // Security review of migration 044, LOW-4 (migration 045): a link never holds a removed listing, even when the send
  // and the removal run at the same moment.
  // The link as the send command writes it: the link, then its listing, two statements in one transaction.
  const sendAs = async (who: Person, C: string, X: string): Promise<Answer> => {
    try {
      return await withCompany(w.pool, { userId: w.id[who], companyId: C }, async (c) => {
        const link = await c.query(
          "insert into share_link (company_id, sender_id, code) values ($1, $2, $3) returning id",
          [C, w.id[who], `x${crypto.randomUUID().replace(/-/g, "").slice(0, 21)}`],
        );
        const r = await c.query(
          "insert into share_link_listing (share_link_id, listing_id, company_id, position) values ($1, $2, $3, 0)",
          [(link.rows[0] as { id: string }).id, X, C],
        );
        return { rows: [], rowCount: r.rowCount ?? 0 };
      });
    } catch (err) {
      return (err as { code?: string }).code ?? "error";
    }
  };
  const linksOf = async (X: string) =>
    (
      await w.db.owner.query<{ n: number }>(
        "select count(*)::int as n from share_link_listing where listing_id = $1",
        [X],
      )
    ).rows[0]!.n;

  it("link không nhận căn đã xoá; đối chứng: căn còn dùng gửi được", async () => {
    const C = await freshCompany();
    const kept = await listing(C);
    expect(await sendAs("LA", C, kept)).toMatchObject({ rowCount: 1 });
    const X = await listing(C);
    expect(await removeListing("TL", C, X)).toMatchObject({ code: "ok" });
    expect(await sendAs("LA", C, X)).toBe("23503");
    expect(await linksOf(X)).toBe(0);
  });

  it("gửi và xoá cùng lúc: lần gửi đợi lần xoá rồi bị từ chối, căn đã xoá không vào link nào", async () => {
    const C = await freshCompany();
    const X = await listing(C);
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    let removed!: () => void;
    const didRemove = new Promise<void>((r) => (removed = r));
    // The removal takes its lock and holds the transaction open.
    const removal = withCompany(w.pool, { userId: w.id.TL, companyId: C }, async (c) => {
      const r = await c.query("select code from app.remove_listing($1, $2)", [
        X,
        await listingVersion(X),
      ]);
      removed();
      await held;
      return (r.rows[0] as { code: string }).code;
    });
    await didRemove;
    const send = sendAs("LA", C, X);
    // The send waits on the removal's lock before the removal commits. The wait is pinned (S4-r6 t16): without it the
    // case would measure «removed, then sent», which the case above already does. The lock is let go either way.
    let waited = false;
    for (let i = 0; i < 100 && !waited; i += 1) {
      const waiting = await w.db.owner.query<{ n: number }>(
        `select count(*)::int as n from pg_stat_activity
          where datname = current_database() and wait_event_type = 'Lock' and query like '%share_link_listing%'`,
      );
      waited = waiting.rows[0]!.n > 0;
      if (!waited) await new Promise((r) => setTimeout(r, 50));
    }
    release();
    expect(waited, "lần gửi đã đứng đợi khoá của lần xoá").toBe(true);
    expect(await removal).toBe("ok");
    expect(await send).toBe("23503");
    expect(await linksOf(X)).toBe(0);
  });

  // S4-r8 t8: the same moment through the real send command, so what the trigger of migration 045 says is read by the
  // code that reads it: the sender hears which unit is gone, not a server error.
  it("gửi và xoá cùng lúc qua lệnh gửi thật: 422 nêu đúng căn vừa bị xoá, không link nào được ghi", async () => {
    const C = await freshCompany();
    const X = await listing(C);
    await w.db.owner.query("update listings set legal_status = 'Sổ hồng' where id = $1", [X]);
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    let removed!: () => void;
    const didRemove = new Promise<void>((r) => (removed = r));
    const version = await listingVersion(X);
    const removal = withCompany(w.pool, { userId: w.id.TL, companyId: C }, async (c) => {
      const r = await c.query("select code from app.remove_listing($1, $2)", [X, version]);
      removed();
      await held;
      return (r.rows[0] as { code: string }).code;
    });
    await didRemove;
    const send = createShareLinksHandlers({
      door: doorAs("LA", C) as never,
      withCompany,
      checkSendable,
      newCode: () => newShareCode(),
    }).create(
      new Request("http://x/api/v1/share-links", {
        method: "POST",
        body: JSON.stringify({ listingIds: [X] }),
      }),
    );
    let waited = false;
    for (let i = 0; i < 100 && !waited; i += 1) {
      const waiting = await w.db.owner.query<{ n: number }>(
        `select count(*)::int as n from pg_stat_activity
          where datname = current_database() and wait_event_type = 'Lock' and query like '%share_link_listing%'`,
      );
      waited = waiting.rows[0]!.n > 0;
      if (!waited) await new Promise((r) => setTimeout(r, 50));
    }
    release();
    expect(waited, "lệnh gửi đã đứng đợi khoá của lần xoá").toBe(true);
    expect(await removal).toBe("ok");
    const res = await send;
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({
      error: "listing_not_found",
      listingIds: [X],
      refused: [{ id: X, why: "listing_not_found" }],
    });
    expect(await linksOf(X)).toBe(0);
    const links = await w.db.owner.query("select 1 from share_link where company_id = $1", [C]);
    expect(links.rowCount).toBe(0);
  });

  it("đặt removed_at dưới vai API bị từ chối, kể cả sau cờ phiên", async () => {
    const C = await freshCompany();
    const X = await listing(C);
    const before = await listingDigest(C);
    for (const flags of [
      "",
      "select set_config('app.removing', 'on', true), set_config('app.erasing', 'on', true);",
    ]) {
      const r = await as(
        "TL",
        C,
        `${flags} update listings set removed_at = now(), removed_by = '${w.id.TL}', version = version + 1
          where id = '${X}'`,
      );
      expect(r).toBe("42501");
    }
    expect(await listingDigest(C)).toBe(before);
  });

  // S4-r4 t5, same shape on the other object: the row rule and the trigger each measured on its own.
  it("căn đã xoá không đổi nữa: sửa thẳng đổi 0 dòng, trigger từ chối; đối chứng căn còn dùng", async () => {
    const C = await freshCompany();
    const X = await listing(C);
    const kept = await listing(C);
    expect(await removeListing("TL", C, X)).toMatchObject({ code: "ok" });
    const edit = "update listings set version = version + 1 where id = $1";
    const before = await listingDigest(C);
    expect(await as("TL", C, edit, [X])).toMatchObject({ rowCount: 0 });
    await expect(w.db.owner.query(edit, [X])).rejects.toMatchObject({
      code: "42501",
      message: "listings: listing removed, it does not change",
    });
    expect(await listingDigest(C)).toBe(before);
    expect(await as("TL", C, edit, [kept])).toMatchObject({ rowCount: 1 });
  });

  it("sàn khác: người sàn B gọi với mã căn của A → not-found, căn của A không đổi", async () => {
    const X = await listing(w.A);
    const before = await listingDigest(w.A);
    expect(await removeListing("TL", w.B, X)).toMatchObject({ code: "not-found" });
    expect(await listingDigest(w.A)).toBe(before);
  });

  it("hàm đặc quyền đúng khuôn: app.remove_listing", async () => {
    await expectNarrowDefiner("app.remove_listing(uuid, integer)");
  });
});

// ---- Task 4: the erase command over HTTP, on the real database ----

/** The stand-in door: the scope is the widest cell of the person's roles in `company`, as app.allowed reads it. */
function doorAs(who: Person, company: string) {
  return async (_req: Request, action: ActionName) => {
    const r = await w.db.owner.query<{ scope: string | null }>(
      `select max(p.scope) as scope from app.permissions p join company_members m on p.role = any (m.roles)
        where m.company_id = $1 and m.user_id = $2 and p.action = $3`,
      [company, w.id[who], action],
    );
    const scope = r.rows[0]?.scope ?? null;
    if (!scope) return "forbidden" as const;
    return { pool: w.pool, ctx: { userId: w.id[who], companyId: company }, scope } as never;
  };
}

function contactsAs(who: Person, company: string) {
  return createContactsHandlers({ door: doorAs(who, company), withCompany });
}

const eraseReq = (id: string, body: unknown) =>
  new Request(`http://x/api/v1/contacts/${id}/erase`, {
    method: "POST",
    body: JSON.stringify(body),
  });

// Hỏi-10 and Hỏi-12 (owner, 14/12): a team lead finds a removed contact by its whole number, to erase it.
describe("tra số liên hệ đã gỡ", () => {
  const lookupReq = (phone: string) =>
    new Request("http://x/api/v1/contacts/lookup", {
      method: "POST",
      body: JSON.stringify({ phone }),
    });

  it("TL thấy dòng của liên hệ đã gỡ, không số đủ; LA và sàn khác không thấy; xoá rồi thì thôi", async () => {
    const C = await freshCompany();
    const R = await contact(C, "[Tên] Chủ 05", ["0900000015"], { removed: true });
    const body = (await (await contactsAs("TL", C).lookup(lookupReq("0900 000 015"))).json()) as {
      id: string | null;
      removed?: Record<string, unknown>[];
    };
    expect(body.id).toBeNull();
    // Row 18e: every removed contact of the number, here the one there is.
    expect(body.removed).toEqual([
      expect.objectContaining({ id: R, fullName: "[Tên] Chủ 05", phoneTail: "015" }),
    ]);
    expect(JSON.stringify(body)).not.toContain("0900000015");
    expect(await (await contactsAs("LA", C).lookup(lookupReq("0900 000 015"))).json()).toEqual({
      id: null,
    });
    const other = await freshCompany();
    expect(await (await contactsAs("TL", other).lookup(lookupReq("0900 000 015"))).json()).toEqual({
      id: null,
    });
    const res = await contactsAs("TL", C).erase(
      eraseReq(R, { version: await version(R), requestedOn: vnDay(-1) }),
      R,
    );
    expect(res.status).toBe(200);
    expect(await (await contactsAs("TL", C).lookup(lookupReq("0900 000 015"))).json()).toEqual({
      id: null,
    });
  });
});

describe("xoá tên và số", () => {
  it("qua lệnh thật: 200, dòng ở lại rỗng; liên hệ đã gỡ từ trước cũng xoá được; lần hai 409 erased", async () => {
    const C = await freshCompany();
    const L = await contact(C, "[Tên] Chủ 01", ["0900000011", "0900000012"], {
      email: "chu01@example.test",
      notes: "[Tên] Chủ 01",
    });
    const L2 = await contact(C, "[Tên] Chủ 02", ["0900000013"], { removed: true });
    const h = contactsAs("TL", C);
    const count = async () =>
      (
        await w.db.owner.query<{ n: number }>(
          "select count(*)::int as n from contacts where company_id = $1",
          [C],
        )
      ).rows[0]!.n;
    const listed = async () =>
      (
        (await (await h.list(new Request("http://x/api/v1/contacts"))).json()) as {
          contacts: { id: string }[];
        }
      ).contacts.map((c) => c.id);
    // Controls: both people are in the table and L is in the list the grid draws, before anything is erased.
    expect(await sightings(C)).toEqual({
      "[Tên] Chủ 01": 1,
      "[Tên] Chủ 02": 1,
      "900000011": 1,
      "900000012": 1,
      "900000013": 1,
    });
    expect(await count()).toBe(2);
    expect(await listed()).toEqual([L]);
    for (const id of [L, L2]) {
      const v = await version(id);
      const res = await h.erase(eraseReq(id, { version: v, requestedOn: vnDay(-1) }), id);
      expect(res.status, id).toBe(200);
      const row = (
        await w.db.owner.query(
          `select full_name, phones, phone_key, phone_tail, email, notes, erased_by, erase_requested_on::text as on, version
             from contacts where id = $1`,
          [id],
        )
      ).rows;
      expect(row, id).toEqual([
        {
          full_name: null,
          phones: null,
          phone_key: null,
          phone_tail: null,
          email: null,
          notes: null,
          erased_by: w.id.TL,
          on: vnDay(-1),
          version: v + 1,
        },
      ]);
    }
    expect(await count(), "không dòng nào mất hay thêm").toBe(2);
    expect(await listed()).toEqual([]);
    expect(Object.values(await sightings(C))).toEqual([0, 0, 0, 0, 0]);
    const again = await h.erase(
      eraseReq(L, { version: await version(L), requestedOn: vnDay(-1) }),
      L,
    );
    expect(again.status).toBe(409);
    expect(await again.json()).toEqual({ error: "erased" });
    // A PATCH of someone who had the dialog open answers erased too.
    const patch = await h.update(
      new Request(`http://x/api/v1/contacts/${L}`, {
        method: "PATCH",
        body: JSON.stringify({ version: 1, notes: "x" }),
      }),
      L,
    );
    expect(patch.status).toBe(409);
    const la = await contactsAs("LA", C).erase(
      eraseReq(L2, { version: 1, requestedOn: vnDay(-1) }),
      L2,
    );
    expect(la.status).toBe(403);
  });

  // S4-r7 t7 (0056 L2): a number is unique among the contacts in use only, so a person removed, added again and removed
  // again leaves several removed contacts with one number. Erasing one answers the others, so no screen says it is done
  // while a name and a number stay.
  interface ErasedBody {
    version: number;
    left?: { id: string; version: number; fullName: string; eraseDueOn?: string }[];
  }
  const eraseOk = async (C: string, id: string, extra: Record<string, unknown> = {}) => {
    const res = await contactsAs("TL", C).erase(
      eraseReq(id, { version: await version(id), requestedOn: vnDay(-1), ...extra }),
      id,
    );
    const text = await res.text();
    expect(res.status, text).toBe(200);
    // Ids masked first: a made-up id may hold ten digits in a row.
    expect(text.replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g, "‹id›")).not.toMatch(/\d{9}/);
    return JSON.parse(text) as ErasedBody;
  };
  const idsOf = (b: ErasedBody) => (b.left ?? []).map((c) => c.id).sort();

  // Row 18e (migration 049): the erase now marks them in the database, with the request day and nothing else, so a lost
  // answer loses nobody. Was: «không đổi dòng nào của họ» (the 18b savepoint walk changed nothing).
  it("còn liên hệ cùng số: xoá liên hệ đang mở trả mọi liên hệ đã gỡ mang một trong các số, chỉ đặt ngày yêu cầu vào dấu đến hạn của họ; xoá nốt từng dòng thì hết", async () => {
    const C = await freshCompany();
    const A = await contact(C, "[Tên] Chủ 01", ["0900000011", "0900000012"]);
    const twins = [
      await contact(C, "[Tên] Chủ 01", ["0900000011"], { removed: true }),
      await contact(C, "[Tên] Chủ 01 cũ", ["0900000011"], { removed: true }),
      await contact(C, "[Tên] Chủ 01 khác", ["0900000012"], { removed: true }),
    ];
    const apart = await contact(C, "[Tên] Chủ 02", ["0900000013"], { removed: true });
    /** Each row as JSON without its mark, and the marks apart. */
    const rowsOfTwins = async () => {
      const rows = (
        await w.db.owner.query<{ r: Record<string, unknown> }>(
          "select to_jsonb(c) as r from contacts c where id = any ($1) order by id",
          [[...twins, apart]],
        )
      ).rows.map(({ r }) => r);
      return {
        rest: rows.map(({ erase_due_on: _mark, ...r }) => JSON.stringify(r)),
        marks: Object.fromEntries(rows.map((r) => [r.id as string, r.erase_due_on ?? null])),
      };
    };
    const before = await rowsOfTwins();
    expect(Object.values(before.marks), "đối chứng: chưa ai mang dấu").toEqual([
      null,
      null,
      null,
      null,
    ]);
    const first = await eraseOk(C, A);
    expect(idsOf(first)).toEqual([...twins].sort());
    expect(first).not.toHaveProperty("unchecked");
    const after = await rowsOfTwins();
    expect(after.rest, "dấu đến hạn là thứ duy nhất đổi").toEqual(before.rest);
    expect(after.marks, "mỗi người cùng số mang ngày yêu cầu, người khác số không").toEqual({
      ...Object.fromEntries(twins.map((id) => [id, vnDay(-1)])),
      [apart]: null,
    });
    for (const c of first.left!) expect((c as { eraseDueOn?: string }).eraseDueOn).toBe(vnDay(-1));
    for (const { id, version: v } of first.left!) expect(v).toBe(await version(id));
    for (const id of twins) await eraseOk(C, id);
    const seen = await sightings(C);
    expect(seen).toEqual({
      "[Tên] Chủ 01": 0,
      "[Tên] Chủ 02": 1,
      "900000011": 0,
      "900000012": 0,
      "900000013": 1,
    });
  });

  // Row 18e: the numbers of a removed contact, which the server cannot read, are compared inside the database (049). Was:
  // «số không tra được thì máy chủ nói còn mấy số» (unchecked 1); now the one who keeps that number is named.
  it("còn liên hệ cùng số: xoá liên hệ đã gỡ kèm số đã gõ trả các dòng cũ hơn; số của chính liên hệ đã gỡ cũng được so, người giữ nó được nêu", async () => {
    const C = await freshCompany();
    const [r1, r2, r3] = [
      await contact(C, "[Tên] Chủ 01", ["0900000011"], { removed: true }),
      await contact(C, "[Tên] Chủ 01", ["0900000011"], { removed: true }),
      await contact(C, "[Tên] Chủ 01", ["0900000011", "0900000012"], { removed: true }),
    ];
    const r5 = await contact(C, "[Tên] Chủ 01 khác", ["0900000012"], { removed: true });
    expect(idsOf(await eraseOk(C, r1, { phone: "0900 000 011" }))).toEqual([r2, r3].sort());
    expect(await eraseOk(C, r2, { phone: "0900000011" })).toMatchObject({ left: [{ id: r3 }] });
    const last = await eraseOk(C, r3, { phone: "0900000011" });
    expect(idsOf(last), "0900 000 012 của r3 được so, r5 được nêu").toEqual([r5]);
    expect(last).not.toHaveProperty("unchecked");
    expect((await eraseOk(C, r5)).left).toBeUndefined();
    const r4 = await contact(C, "[Tên] Chủ 02", ["0900000013"], { removed: true });
    const r6 = await contact(C, "[Tên] Chủ 02 cũ", ["0900000013"], { removed: true });
    expect(idsOf(await eraseOk(C, r4)), "không gõ số nào: số của r4 vẫn được so").toEqual([r6]);
    expect((await eraseOk(C, r6)).left).toBeUndefined();
    expect(Object.values(await sightings(C))).toEqual([0, 0, 0, 0, 0]);
  });

  // S4-r9 t7 (0056 L2): the merge copies every number of the merged contact to the one kept, so they are looked up with it
  // — until the one kept is edited and drops one. The merged row still keeps it, and no one may read it there.
  // Row 18e: the merged row's numbers are compared whole inside the database (049). Was: «số chỉ còn ở liên hệ đã gộp
  // thì máy chủ nói chưa tra» (unchecked 1); now the one who keeps that number is named.
  it("còn liên hệ cùng số: số chỉ còn ở liên hệ đã gộp vẫn được so đủ, người giữ nó được nêu; chưa sửa sau khi gộp thì cũng vậy, không nhắc thừa", async () => {
    const C = await freshCompany();
    const h = contactsAs("TL", C);
    const send = async (what: "merge" | "update", id: string, body: Record<string, unknown>) => {
      const req = new Request(`http://x/api/v1/contacts/${id}`, {
        method: what === "merge" ? "POST" : "PATCH",
        body: JSON.stringify({ version: await version(id), ...body }),
      });
      const res = await h[what](req, id);
      expect(res.status, await res.clone().text()).toBe(200);
    };
    /** An old removed contact with 011, then A (012) into which one with 011 is merged. */
    const merged = async () => {
      const old = await contact(C, "[Tên] Chủ 01 cũ", ["0900000011"], { removed: true });
      const from = await contact(C, "[Tên] Chủ 01", ["0900000011"]);
      const A = await contact(C, "[Tên] Chủ 01", ["0900000012"]);
      await send("merge", A, { from });
      return { old, A };
    };
    const whole = await merged();
    const all = await eraseOk(C, whole.A);
    expect(idsOf(all), "đối chứng: số của dòng đã gộp đi cùng").toEqual([whole.old]);
    expect(all).not.toHaveProperty("unchecked");
    await eraseOk(C, whole.old);

    const noted = await merged();
    await send("update", noted.A, { notes: "[ghi chú]", phones: ["0900000012"] });
    const dropped = await eraseOk(C, noted.A);
    expect(idsOf(dropped), "0900 000 011 chỉ còn ở dòng đã gộp: người giữ nó vẫn được nêu").toEqual(
      [noted.old],
    );
    expect(dropped).not.toHaveProperty("unchecked");
    await eraseOk(C, noted.old);

    const same = await merged();
    await send("update", same.A, { notes: "[ghi chú]" });
    const kept = await eraseOk(C, same.A);
    expect(idsOf(kept), "sửa ghi chú không bỏ số nào, không nhắc thừa").toEqual([same.old]);
    expect(kept).not.toHaveProperty("unchecked");
  });

  it("còn liên hệ cùng số: số sai khuôn trả 400 và không xoá gì; liên hệ của sàn khác không bao giờ được trả", async () => {
    const C = await freshCompany();
    const other = await freshCompany();
    await contact(other, "[Tên] Chủ 01", ["0900000011"], { removed: true });
    const R = await contact(C, "[Tên] Chủ 01", ["0900000011"], { removed: true });
    const before = await digest(C);
    const bad = await contactsAs("TL", C).erase(
      eraseReq(R, { version: await version(R), requestedOn: vnDay(-1), phone: "0900" }),
      R,
    );
    expect(bad.status).toBe(400);
    expect(await digest(C)).toBe(before);
    expect(await eraseOk(C, R, { phone: "0900000011" })).toEqual({ version: 2 });
  });

  /** Every row of every table that carries a company, by table: what a trial erase may leave no mark in. */
  const companyRows = async (C: string) => {
    const tables = (
      await w.db.owner.query<{ t: string }>(
        `select c.table_name as t from information_schema.columns c
           join information_schema.tables b using (table_schema, table_name)
          where c.table_schema = 'public' and c.column_name = 'company_id' and b.table_type = 'BASE TABLE'
          order by 1`,
      )
    ).rows.map((r) => r.t);
    const out: Record<string, string[]> = {};
    for (const t of tables)
      out[t] = (
        await w.db.owner.query<{ r: string }>(
          `select row_to_json(x)::text as r from ${t} x where company_id = $1 order by 1`,
          [C],
        )
      ).rows.map((r) => r.r);
    return out;
  };
  /** The ledger of numbers (row ZL-3, migration 074): each line belongs to the contact that has the number. */
  const numbersOf = (rows: Record<string, string[]>) =>
    rows.contact_numbers!.map((r) => JSON.parse(r) as { contact_id: string; phone: string });
  /** What the server writes while `run` goes, every console method. */
  const consoleOf = async <T>(run: () => Promise<T>): Promise<{ got: T; lines: string[] }> => {
    const lines: string[] = [];
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((m) =>
      vi.spyOn(console, m).mockImplementation((...args: unknown[]) => {
        lines.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
      }),
    );
    try {
      return { got: await run(), lines };
    } finally {
      for (const s of spies) s.mockRestore();
    }
  };

  // Row 18e: the one trace is now the request day on the rows of the same number (049). Was: «không để lại dấu ở bảng nào».
  it("còn liên hệ cùng số: việc tra ai còn chỉ để lại ngày yêu cầu ở dấu đến hạn của người cùng số, không gì khác ở bảng nào, và nhật ký chỉ nêu người được yêu cầu xoá", async () => {
    const C = await freshCompany();
    const A = await contact(C, "[Tên] Chủ 01", ["0900000011"]);
    const twins = [
      await contact(C, "[Tên] Chủ 01 cũ", ["0900000011"], { removed: true }),
      await contact(C, "[Tên] Chủ 01 xưa", ["0900000011"], { removed: true }),
    ];
    const before = await companyRows(C);
    expect(Object.keys(before)).toEqual(
      expect.arrayContaining([
        "contacts",
        "admin_events",
        "listing_events",
        "contact_phone_reveals",
      ]),
    );
    const { got, lines } = await consoleOf(() => eraseOk(C, A));
    expect(idsOf(got)).toEqual([...twins].sort());
    const after = await companyRows(C);
    /** Every row but A's, the mark of the same-number rows taken out after it is checked against `mark`. */
    const others = (rows: Record<string, string[]>, mark: string | null) => ({
      ...rows,
      contact_numbers: numbersOf(rows).filter((r) => r.contact_id !== A),
      contacts: rows
        .contacts!.map((r) => JSON.parse(r) as Record<string, unknown>)
        .filter((r) => r.id !== A)
        .map((r) => {
          if (!twins.includes(r.id as string)) return JSON.stringify(r);
          const { erase_due_on: due, ...rest } = r;
          expect(due ?? null, `dấu của ${String(r.id)}`).toBe(mark);
          return JSON.stringify(rest);
        }),
    });
    expect(others(after, vnDay(-1))).toEqual(others(before, null));
    expect(after.contacts, "đối chứng: dòng được yêu cầu xoá có đổi").not.toEqual(before.contacts);
    const ofA = (rows: Record<string, string[]>) =>
      numbersOf(rows).filter((r) => r.contact_id === A).length;
    expect([ofA(before), ofA(after)], "số của người bị xoá còn ở sổ số").toEqual([1, 0]);
    expect(
      lines.some((l) => l.includes(A)),
      "đối chứng: lệnh có ghi nhật ký",
    ).toBe(true);
    for (const id of twins) expect(lines.join("\n")).not.toContain(id);
  });

  // Row 18e: there is no walk any more; what can fail between the two is the mark (049), and a refused erase rolls the
  // marks back (savepoint erase_marks). Was: «lỗi giữa lúc tra» on the 18b walk's trial erase of `last`.
  it("còn liên hệ cùng số: lỗi giữa lúc đánh dấu thì không ai bị xoá hay mang dấu, kể cả người được yêu cầu; lệnh xoá bị từ chối thì dấu lùi theo", async () => {
    const C = await freshCompany();
    const A = await contact(C, "[Tên] Chủ 01", ["0900000011"]);
    await contact(C, "[Tên] Chủ 01 cũ", ["0900000011"], { removed: true });
    const last = await contact(C, "[Tên] Chủ 01 xưa", ["0900000011"], { removed: true });
    const before = await companyRows(C);
    const body = { version: await version(A), requestedOn: vnDay(-1) };

    // The database fails on one of them.
    await w.db.owner.query(`
      create function public.thu_hong_giua_chung() returns trigger language plpgsql as
        $f$ begin raise exception 'hong giua chung' using errcode = 'XX000'; end $f$;
      create trigger thu_hong_giua_chung before update on contacts for each row
        when (new.id = '${last}' and new.erase_due_on is not null)
        execute function public.thu_hong_giua_chung();`);
    try {
      const { got: res } = await consoleOf(() => contactsAs("TL", C).erase(eraseReq(A, body), A));
      expect(res.status).toBe(500);
      expect(await res.json()).toEqual({ error: "server-error" });
    } finally {
      await w.db.owner.query(
        "drop trigger thu_hong_giua_chung on contacts; drop function public.thu_hong_giua_chung()",
      );
    }
    expect(await companyRows(C), "cơ sở dữ liệu báo lỗi").toEqual(before);

    // The erase of A itself is refused after the marks were set (its answer is replaced; the other queries, the mark
    // among them, run for real): the marks go back with it.
    let marked = 0;
    const refusing = createContactsHandlers({
      door: doorAs("TL", C),
      withCompany: (pool, ctx, fn) =>
        withCompany(pool, ctx, (client) =>
          fn({
            query: async (sql: string, values?: unknown[]) => {
              if (sql.includes("app.erase_contact") && values?.[0] === A)
                return { rows: [{ code: "conflict", version: null }], rowCount: 1 };
              const r = await client.query(sql, values as never);
              if (sql.includes("app.mark_same_number_for_erase")) marked += r.rowCount ?? 0;
              return r;
            },
          } as never),
        ),
    });
    const { got: refused } = await consoleOf(() => refusing.erase(eraseReq(A, body), A));
    expect(refused.status).toBe(409);
    expect(marked, "đối chứng: hai người đã được đánh dấu trước khi bị từ chối").toBe(2);
    expect(await companyRows(C), "lệnh xoá bị từ chối: dấu lùi theo").toEqual(before);

    // Control: with nothing in the way the same request goes through.
    expect((await eraseOk(C, A)).left).toHaveLength(2);
  });

  // Security review, 16/12.
  it("còn liên hệ cùng số: hai Trưởng nhóm xoá hai liên hệ cùng số một lúc thì cả hai lệnh đều xong", async () => {
    for (let i = 0; i < 5; i += 1) {
      const C = await freshCompany();
      const pair = [
        await contact(C, "[Tên] Chủ 01", ["0900000011"], { removed: true }),
        await contact(C, "[Tên] Chủ 01 cũ", ["0900000011"], { removed: true }),
      ];
      const got = await Promise.all(pair.map((id) => eraseOk(C, id, { phone: "0900000011" })));
      // The second in turn finds the first one gone.
      expect(got.map((g) => g.left?.length ?? 0).sort(), `lượt ${i}`).toEqual([0, 1]);
      expect(Object.values(await sightings(C))).toEqual([0, 0, 0, 0, 0]);
    }
  });

  /** What the screen does with a request, through its own rules (erase-steps.ts) and the real server: who is erased, in
   * turn, with exactly the body the screen sends, until no dialog opens; then what is left, null for «done». */
  const asTheScreen = async (C: string, first: string, typed?: string) => {
    const rowOf = (id: string) => ({ id }) as unknown as ContactRow;
    let step: EraseStep = firstStep(
      rowOf(first),
      typed === undefined ? [] : [{ typed, rows: [rowOf(first)], found: true }],
    );
    for (let erased = 1; ; erased += 1) {
      const answer = await eraseOk(
        C,
        step.row.id,
        step.typed === undefined ? {} : { phone: step.typed },
      );
      const rest = restOf(
        { ...answer, left: (answer.left ?? []).map((c) => rowOf(c.id)) },
        vnDay(-1),
      );
      const next = nextStep(step, rest);
      if (!next) return { erased, unfinished: unfinishedAfter(step, rest), last: answer };
      step = next;
    }
  };
  const stillThere = async (C: string) =>
    (
      await w.db.owner.query<{ n: number }>(
        "select count(*)::int as n from contacts where company_id = $1 and full_name is not null",
        [C],
      )
    ).rows[0]!.n;
  const crowd = async (n: number, active: boolean) => {
    const C = await freshCompany();
    for (let i = 0; i < n; i += 1)
      await contact(C, "[Tên] Chủ 01 cũ", ["0900000011"], { removed: true });
    const first = await contact(C, "[Tên] Chủ 01", ["0900000011"], active ? {} : { removed: true });
    return { C, first };
  };

  // The browser never holds the number of a contact in use: after the first erase it sends none. Row 18e: every answer
  // reads the due rows anew (dueOf), so past the limit the next ones come without typing the number again. Was: «màn
  // xoá hết người được kể rồi vẫn nói còn, và gõ lại số thì xoá nốt được» (51 erased, two left until the number was typed).
  it("còn liên hệ cùng số: quá trần, đi từ liên hệ đang mở: mỗi câu trả lời đọc lại người đến hạn, nên xoá hết người được kể thì người kế tới mà không gõ lại số", async () => {
    const { C, first } = await crowd(52, true);
    const firstAnswer = await eraseOk(C, first);
    expect(firstAnswer.left, "50 named").toHaveLength(50);
    expect((firstAnswer as { more?: boolean }).more, "others stay").toBe(true);
    const walked = await asTheScreen(C, firstAnswer.left![0]!.id);
    expect(walked.erased, "every one of the 52 reached, one by one").toBe(52);
    expect(walked.unfinished, "the screen's own rules say done at the end").toBeNull();
    expect(walked.last, "the last answer names nobody and no more").toEqual({
      version: expect.any(Number),
    });
    expect(await stillThere(C)).toBe(0);
  }, 60_000);

  it("còn liên hệ cùng số: đúng bằng trần thì hết là hết; quá trần mà có số đã gõ thì máy kể tiếp tới người cuối", async () => {
    const even = await crowd(50, true);
    expect(await asTheScreen(even.C, even.first)).toMatchObject({ erased: 51, unfinished: null });
    expect(await stillThere(even.C)).toBe(0);
    const typed = await crowd(52, false);
    expect(await asTheScreen(typed.C, typed.first, "0900000011")).toMatchObject({
      erased: 53,
      unfinished: null,
    });
    expect(await stillThere(typed.C)).toBe(0);
  }, 120_000);

  it("còn liên hệ cùng số: số đã gõ không vào nhật ký, bảng hay câu trả lời nào; người không có quyền xoá không biết thêm gì nhờ nó", async () => {
    const C = await freshCompany();
    const typed = ["0900000011", "0900 000 011", "0900000098", "0900"];
    const R = await contact(C, "[Tên] Chủ 01", ["0900000011"], { removed: true });
    const kept = await contact(C, "[Tên] Chủ 01 cũ", ["0900000011"], { removed: true });
    const before = await companyRows(C);
    const seen: string[] = [];
    const send = async (who: Person, body: unknown) => {
      const { got, lines } = await consoleOf(() => contactsAs(who, C).erase(eraseReq(R, body), R));
      const text = await got.text();
      seen.push(text, ...lines);
      return { status: got.status, text, lines: lines.length };
    };
    const v = await version(R);
    for (const who of ["LA", "BA", "CA"] as const) {
      const bare = await send(who, { version: v, requestedOn: vnDay(-1) });
      expect(bare.status, who).toBe(403);
      for (const phone of typed)
        expect(
          await send(who, { version: v, requestedOn: vnDay(-1), phone }),
          `${who} ${phone}`,
        ).toEqual(bare);
    }
    expect((await send("TL", { version: v, requestedOn: vnDay(-1), phone: "0900" })).status).toBe(
      400,
    );
    expect(
      (await send("TL", { version: v + 5, requestedOn: vnDay(-1), phone: "0900000011" })).status,
    ).toBe(409);
    expect(await companyRows(C), "chưa lệnh nào được nhận").toEqual(before);
    const ok = await send("TL", { version: v, requestedOn: vnDay(-1), phone: "0900000011" });
    expect(ok.status).toBe(200);
    expect(ok.lines, "đối chứng: có ghi nhật ký").toBeGreaterThan(0);
    const bare = (s: string) =>
      s.replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g, "‹id›").replace(/\D/g, "");
    expect(bare("x 0900 000 011"), "đối chứng của phép quét").toContain("900000011");
    for (const s of seen)
      for (const n of ["900000011", "900000098"]) expect(bare(s)).not.toContain(n);
    // No table but the one contact that still has it and that contact's own line in the ledger of numbers (row ZL-3, migration
    // 074), nor any of the rows the command wrote.
    const after = await companyRows(C);
    for (const [table, rows] of Object.entries(after))
      expect(rows.filter((r) => r.includes("900000011")).length, table).toBe(
        table === "contacts" || table === "contact_numbers" ? 1 : 0,
      );
    expect(numbersOf(after).map((r) => r.contact_id)).toEqual([kept]);
  });

  // S4-r7 t6: the contact left the list while the dialog was open. The answer names who, what they did and the version to
  // send next, so the person's request can still be finished.
  it("gỡ hay gộp lúc hộp đang mở: 409 nêu người làm và việc đã làm; gỡ thì gửi lại với version mới là xoá được", async () => {
    const C = await freshCompany();
    await w.db.owner.query(
      "update company_members set name = '[Tên] LA' where company_id = $1 and user_id = $2",
      [C, w.id.LA],
    );
    const L = await contact(C, "[Tên] Chủ 01", ["0900000011"]);
    const R = await contact(C, "[Tên] Chủ 01 cũ", ["0900000011"], { removed: true });
    const del = await contactsAs("LA", C).remove(
      new Request(`http://x/api/v1/contacts/${L}`, { method: "DELETE" }),
      L,
    );
    expect(del.status).toBe(204);
    const stale = await contactsAs("TL", C).erase(
      eraseReq(L, { version: 1, requestedOn: vnDay(-1) }),
      L,
    );
    expect(stale.status).toBe(409);
    expect(await stale.json()).toEqual({
      error: "conflict",
      by: "[Tên] LA",
      latest: { version: 2 },
      gone: "removed",
    });
    // Row 18e: the numbers of a removed contact are compared inside the database (049). Was: unchecked 1, «số của liên hệ
    // đã gỡ không đọc được».
    const after = await eraseOk(C, L);
    expect(
      idsOf(after),
      "số của liên hệ đã gỡ được so trong cơ sở dữ liệu, người cùng số được nêu",
    ).toEqual([R]);
    expect(after).not.toHaveProperty("unchecked");

    const M = await contact(C, "[Tên] Chủ 02", ["0900000013"]);
    const keep = await contact(C, "[Tên] Chủ 03", ["0900000014"]);
    const merged = await contactsAs("TL", C).merge(
      new Request(`http://x/api/v1/contacts/${keep}/merge`, {
        method: "POST",
        body: JSON.stringify({ from: M, version: 1 }),
      }),
      keep,
    );
    expect(merged.status, await merged.clone().text()).toBe(200);
    const gone = await contactsAs("TL", C).erase(
      eraseReq(M, { version: 1, requestedOn: vnDay(-1) }),
      M,
    );
    expect(gone.status).toBe(409);
    expect(await gone.json()).toMatchObject({
      error: "conflict",
      latest: { version: null },
      gone: "merged",
    });
  });

  it("bản cũ: 409 conflict nêu người lưu sau cùng và version hiện tại, dòng không đổi", async () => {
    const C = await freshCompany();
    // S4-r3 t1, S4-r4 t7: BA writes the contact, TL hands it to LA, X (a second team lead) saves last, TL erases — four
    // names, so the answer passes only by naming who saved last (updated_by): not the writer, the member in charge or
    // the one erasing.
    for (const k of ["LA", "BA", "TL", "X"] as const)
      await w.db.owner.query(
        "update company_members set name = $3 where company_id = $1 and user_id = $2",
        [C, w.id[k], `[Tên] ${k}`],
      );
    await w.db.owner.query(
      "update company_members set roles = '{TeamLead}' where company_id = $1 and user_id = $2",
      [C, w.id.X],
    );
    const L = await contact(C, "[Tên] Chủ 01", ["0900000011"], { owner: "BA" });
    const handed = await contactsAs("TL", C).update(
      new Request(`http://x/api/v1/contacts/${L}`, {
        method: "PATCH",
        body: JSON.stringify({ version: await version(L), ownerMember: w.id.LA }),
      }),
      L,
    );
    expect(handed.status, await handed.clone().text()).toBe(200);
    const seen = await version(L);
    // S4-r2 t1 (AC-6): a colleague saves new notes after the team lead read the contact. The erase answer names only
    // the version (no name, number or note, AC-5); the list the screen reads again after the conflict carries the
    // whole record as it is now — the colleague's notes with that version — which the screen puts in place of its copy.
    const saved = await contactsAs("X", C).update(
      new Request(`http://x/api/v1/contacts/${L}`, {
        method: "PATCH",
        body: JSON.stringify({ version: seen, notes: "Chủ hẹn gọi lại sau Tết" }),
      }),
      L,
    );
    expect(saved.status, await saved.clone().text()).toBe(200);
    const now = await version(L);
    expect(now).toBe(seen + 1);
    const res = await contactsAs("TL", C).erase(
      eraseReq(L, { version: seen, requestedOn: vnDay(-1) }),
      L,
    );
    expect(res.status).toBe(409);
    const body = (await res.json()) as { error: string; by: string; latest: unknown };
    expect({ error: body.error, latest: body.latest }).toEqual({
      error: "conflict",
      latest: { version: now },
    });
    const list = (await (
      await contactsAs("TL", C).list(new Request("http://x/api/v1/contacts"))
    ).json()) as {
      contacts: { id: string; version: number; fullName: string; notes: string }[];
    };
    expect(list.contacts.find((c) => c.id === L)).toMatchObject({
      version: now,
      fullName: "[Tên] Chủ 01",
      notes: "Chủ hẹn gọi lại sau Tết",
    });
    // X saved last: the dialog names X, not BA who wrote it, LA who is in charge nor TL who is erasing it.
    expect(body.by).toBe("[Tên] X");
    const row = (
      await w.db.owner.query("select full_name, erased_at from contacts where id = $1", [L])
    ).rows[0];
    expect(row).toEqual({ full_name: "[Tên] Chủ 01", erased_at: null });
  });

  it("dấu vết: đủ ai, lúc nào, ngày nhận; không cột nào mang chữ cũ", async () => {
    const C = await freshCompany();
    const L = await contact(C, "[Tên] Chủ 01", ["0900000011", "0900000012"], {
      email: "chu01@example.test",
    });
    await contact(C, "[Tên] Chủ 02", ["0900000013"], { mergedInto: L });
    // S4-r1 t14: the scan reads the email too, and is shown to see each old value before the erase (the control).
    const OLD_WITH_MAIL = [...OLD, "chu01@example.test"];
    const before = await textOf(C);
    for (const s of OLD_WITH_MAIL) expect(before, `đối chứng ${s}`).toContain(s);
    // S4-r4 t2: the company's admin log too. The control row carries every old value in its one free text column, and the
    // same scan must see them; it belongs to another company, so it is not in the way of C's own scan below.
    const other = await freshCompany();
    for (const s of OLD_WITH_MAIL)
      await w.db.owner.query(
        "insert into admin_events (company_id, kind, part, change, item) values ($1, 'config', 'labels', 'edit', $2)",
        [other, s],
      );
    const logOfOther = (await adminLogOf(other)).text;
    for (const s of OLD_WITH_MAIL) expect(logOfOther, `đối chứng nhật ký ${s}`).toContain(s);
    const logBefore = await adminLogOf(C);
    const dbNow = async () =>
      (await w.db.owner.query<{ t: string }>("select clock_timestamp()::text as t")).rows[0]!.t;
    const started = await dbNow();
    const res = await contactsAs("TL", C).erase(
      eraseReq(L, { version: await version(L), requestedOn: vnDay(-2) }),
      L,
    );
    const ended = await dbNow();
    expect(res.status).toBe(200);
    const row = (
      await w.db.owner.query(
        `select erased_by, erased_at between $2::timestamptz and $3::timestamptz as in_call,
                erase_requested_on::text as on from contacts where id = $1`,
        [L, started, ended],
      )
    ).rows[0];
    expect(row).toEqual({ erased_by: w.id.TL, on: vnDay(-2), in_call: true });
    const after = await textOf(C);
    for (const s of OLD_WITH_MAIL) expect(after, s).not.toContain(s);
    expect(Object.values(await sightings(C))).toEqual([0, 0, 0, 0, 0]);
    const logAfter = await adminLogOf(C);
    for (const s of OLD_WITH_MAIL) expect(logAfter.text, `nhật ký ${s}`).not.toContain(s);
    expect(logAfter.rows).toBe(logBefore.rows);
  });
});

// ---- Task 6: the remove command over HTTP, on the real database ----

function removerAs(who: Person, company: string) {
  return createRemoveListingHandler({ door: doorAs(who, company), withCompany });
}

const deleteReq = (id: string, version: number) =>
  new Request(`http://x/api/v1/listings/${id}`, {
    method: "DELETE",
    body: JSON.stringify({ version }),
  });

describe("xoá căn", () => {
  it("qua lệnh thật: 204, dòng ở lại, chỗ của căn đóng, căn ấy chào lại được; Bảng hàng không còn căn", async () => {
    const C = await freshCompany();
    const X = await listing(C, "Incomplete");
    const upi = (
      await w.db.owner.query<{ upi: string }>(
        "select upi from listing_units where listing_id = $1",
        [X],
      )
    ).rows[0]!.upi;
    const count = async () =>
      (
        await w.db.owner.query<{ n: number }>(
          "select count(*)::int as n from listings where company_id = $1",
          [C],
        )
      ).rows[0]!.n;
    // The real add command, as its form sends it: refused while X holds the unit's open place, accepted after.
    const addAgain = () =>
      createAddListingHandlers({ door: doorAs("LA", C), withCompany }).add(
        new Request("http://x/api/v1/listings", {
          method: "POST",
          body: JSON.stringify({ unit: { upi } }),
        }),
      );
    expect((await addAgain()).status, "đối chứng: căn đang có lần chào mở").toBe(409);
    const res = await removerAs("LA", C)(deleteReq(X, 1), X);
    expect(res.status).toBe(204);
    expect(await count()).toBe(1);
    expect(
      (
        await w.db.owner.query(
          `select l.removed_by, l.removed_at is not null as removed, u.open
             from listings l join listing_units u on u.listing_id = l.id where l.id = $1`,
          [X],
        )
      ).rows,
    ).toEqual([{ removed_by: w.id.LA, removed: true, open: false }]);
    // The unit is free: a new listing takes the open place of the same unit.
    const added = await addAgain();
    expect(added.status, await added.clone().text()).toBe(201);
    const again = ((await added.json()) as { id: string }).id;
    const read = await withCompany(w.pool, { userId: w.id.TL, companyId: C }, (c) =>
      readInventory(c, w.id.TL),
    );
    const ids = JSON.stringify(read);
    expect(ids).toContain(again);
    expect(ids).not.toContain(X);
    // A second remove, or a remove of someone who had the record open: not found.
    expect((await removerAs("TL", C)(deleteReq(X, 2), X)).status).toBe(404);
  });

  // Sweep A16 (AC-7): the API role deletes no listing outright. The one exception is undoing a file import (migration 015),
  // which this unit does not come from.
  it("xoá hẳn dòng dưới vai API: 0 dòng với mọi vai, trước và sau khi xoá căn", async () => {
    const C = await freshCompany();
    const X = await listing(C);
    for (const moment of ["trước", "sau"]) {
      const before = await listingDigest(C);
      for (const who of ["LA", "X", "BA", "CA", "TL"] as const)
        expect(
          await as(who, C, "delete from listings where id = $1", [X]),
          `${who} ${moment}`,
        ).toMatchObject({ rowCount: 0 });
      expect(await listingDigest(C)).toBe(before);
      if (moment === "trước") expect(await removeListing("TL", C, X)).toMatchObject({ code: "ok" });
    }
  });

  it("đã bán → 409 blocked closed; không phải căn mình giữ → 403", async () => {
    const C = await freshCompany();
    const sold = await listing(C, "Closed");
    const res = await removerAs("TL", C)(deleteReq(sold, 1), sold);
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "blocked", reason: "closed" });
    const other = await listing(C, "Active", "X");
    expect((await removerAs("LA", C)(deleteReq(other, 1), other)).status).toBe(403);
    const stale = await listing(C);
    const conflict = await removerAs("TL", C)(deleteReq(stale, 9), stale);
    expect(conflict.status).toBe(409);
    expect(await conflict.json()).toEqual({ error: "conflict", latest: { version: 1 } });
  });
});

// ---- Task 5: the history stays right after an erase (AC-2) ----

describe("lịch sử vẫn đúng", () => {
  const HISTORY = [
    "listing_owners",
    "listing_events",
    "owner_calls",
    "owner_phone_reveals",
    "contact_phone_reveals",
  ] as const;

  /** Every history row of listing X and contact L, whole, as the owner reads it: who, when, what. */
  async function history(X: string, L: string): Promise<Record<string, unknown[]>> {
    const by: Record<(typeof HISTORY)[number], [string, string[]]> = {
      listing_owners: ["listing_id = $1 or contact_id = $2", [X, L]],
      listing_events: ["listing_id = $1", [X]],
      owner_calls: ["listing_id = $1", [X]],
      owner_phone_reveals: ["listing_id = $1 or contact_id = $2", [X, L]],
      contact_phone_reveals: ["contact_id = $1", [L]],
    };
    const out: Record<string, unknown[]> = {};
    for (const t of HISTORY) {
      const [where, params] = by[t];
      out[t] = (
        await w.db.owner.query(
          `select to_jsonb(x) as r from ${t} x where ${where} order by id`,
          params,
        )
      ).rows.map((r: { r: unknown }) => r.r);
    }
    return out;
  }

  it("xoá L: mọi dòng lịch sử của X và L giữ người và lúc; hồ sơ căn còn một dòng chủ nhà rỗng; số ấy ghi lại được", async () => {
    const C = await freshCompany();
    const X = await listing(C);
    const L = await contact(C, "[Tên] Chủ 11", ["0900000011"]);
    const o = w.db.owner;
    await o.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, 'Seller', $4)`,
      [C, L, X, w.id.LA],
    );
    for (const kind of ["Created", "PriceChanged", "StatusChanged"])
      await o.query(
        `insert into listing_events (company_id, listing_id, kind, actor_user_id, actor_roles)
         values ($1, $2, $3, $4, '{ListAgent}')`,
        [C, X, kind, w.id.LA],
      );
    for (const note of ["Chủ hẹn gọi lại", "Chủ giữ giá"])
      await o.query(
        `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles)
         values ($1, $2, 'PriceKept', $3, $4, '{ListAgent}')`,
        [C, X, note, w.id.LA],
      );
    await o.query(
      "insert into owner_phone_reveals (company_id, listing_id, contact_id, user_id) values ($1, $2, $3, $4)",
      [C, X, L, w.id.LA],
    );
    await o.query(
      "insert into contact_phone_reveals (company_id, contact_id, user_id) values ($1, $2, $3)",
      [C, L, w.id.TL],
    );
    // Control: before the erase the same lookup, and the function under it, find L by this number.
    const lookUp = async () =>
      (
        await contactsAs("TL", C).lookup(
          new Request("http://x/api/v1/contacts/lookup", {
            method: "POST",
            body: JSON.stringify({ phone: "0900 000 011" }),
          }),
        )
      ).json();
    const byFunction = () => as("TL", C, "select app.contact_for_phone('0900000011') as id");
    expect(await lookUp()).toMatchObject({ id: L });
    expect(await byFunction()).toMatchObject({ rows: [{ id: L }] });
    const before = await history(X, L);
    expect(Object.values(before).map((rows) => rows.length)).toEqual([1, 3, 2, 1, 1]);

    const res = await contactsAs("TL", C).erase(
      eraseReq(L, { version: await version(L), requestedOn: vnDay(0) }),
      L,
    );
    expect(res.status).toBe(200);
    expect(await history(X, L)).toEqual(before);

    // The listing record: one owner line, erased, no name, no digits; no number to reveal.
    const owners = createOwnersHandlers({ door: doorAs("TL", C), withCompany });
    const list = await owners.list(new Request(`http://x/api/v1/listings/${X}/owners`), X);
    const read = (await list.json()) as { owners: Record<string, unknown>[] };
    expect(read.owners).toHaveLength(1);
    expect(read.owners[0]).toMatchObject({
      contactId: L,
      fullName: "",
      phoneTail: null,
      erased: true,
    });
    const ownerId = read.owners[0]!.id as string;
    const reveal = await owners.reveal(
      new Request(`http://x/api/v1/listings/${X}/owners/${ownerId}/reveal`, { method: "POST" }),
      X,
      ownerId,
    );
    // S4-r1 t13: pinned — no number is left to give, so the door refuses (403); the digits of the answer are read
    // without spaces or dots. The control below shows the same call gives a number while the owner still has one.
    expect(reveal.status).toBe(403);
    expect((await reveal.text()).replace(/\D/g, "")).not.toContain("0900000011");
    const Y = await listing(C);
    const K = await contact(C, "[Tên] Chủ 19", ["0900000019"], { owner: "LA" });
    await w.db.owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, 'Seller', $4)`,
      [C, K, Y, w.id.LA],
    );
    const kRead = (await (
      await owners.list(new Request(`http://x/api/v1/listings/${Y}/owners`), Y)
    ).json()) as { owners: { id: string }[] };
    const kOwner = kRead.owners[0]!.id;
    const shown = await owners.reveal(
      new Request(`http://x/api/v1/listings/${Y}/owners/${kOwner}/reveal`, { method: "POST" }),
      Y,
      kOwner,
    );
    expect(shown.status).toBe(200);
    expect((await shown.text()).replace(/\D/g, "")).toContain("0900000019");

    // The number is free: lookup finds no one, and an owner with that number is recorded anew on X.
    expect(await lookUp()).toEqual({ id: null });
    expect(await byFunction()).toMatchObject({ rows: [{ id: null }] });
    const added = await createOwnersHandlers({ door: doorAs("LA", C), withCompany }).add(
      new Request(`http://x/api/v1/listings/${X}/owners`, {
        method: "POST",
        body: JSON.stringify({
          fullName: "[Tên] Chủ 12",
          phone: "0900 000 011",
          contactType: "Seller",
        }),
      }),
      X,
    );
    expect(added.status).toBe(201);
    const fresh = ((await added.json()) as { owner: { contactId: string } }).owner.contactId;
    expect(fresh).not.toBe(L);
  });
});

// ---- Task 8: which listings were sent, for hiding «Xoá căn» (AC-7, Hỏi-5) ----

describe("căn đã gửi", () => {
  /** One link of `company` sent by `sender`, carrying `listingIds`, written as the send command writes it. */
  async function sendLink(company: string, sender: Person, listingIds: string[]): Promise<void> {
    const link = (
      await w.db.owner.query<{ id: string }>(
        `insert into share_link (company_id, sender_id, recipient_name, code)
         values ($1, $2, '[Tên] Khách', $3) returning id`,
        [company, w.id[sender], `x${crypto.randomUUID().replace(/-/g, "").slice(0, 21)}`],
      )
    ).rows[0]!.id;
    for (const [position, id] of listingIds.entries())
      await w.db.owner.query(
        "insert into share_link_listing (share_link_id, listing_id, company_id, position) values ($1, $2, $3, $4)",
        [link, id, company, position],
      );
  }

  const sentAs = (who: Person, company: string, ids: string[]) =>
    withCompany(w.pool, { userId: w.id[who], companyId: company }, (c) =>
      readSentListingIds(c, ids),
    );

  it("đã gửi và chưa gửi; sàn khác không bao giờ trả căn nào", async () => {
    const C = await freshCompany();
    const D = await freshCompany();
    const sent = await listing(C);
    const kept = await listing(C);
    const other = await listing(D);
    await sendLink(C, "LA", [sent]);
    await sendLink(D, "LA", [other]);
    expect(await sentAs("TL", C, [sent, kept])).toEqual([sent]);
    expect(await sentAs("TL", C, [kept])).toEqual([]);
    // Cross-company: D's sent listing asked from C, and C's asked from D, are never answered.
    expect(await sentAs("TL", C, [other])).toEqual([]);
    expect(await sentAs("TL", D, [sent, kept])).toEqual([]);
    expect(await sentAs("TL", D, [other])).toEqual([other]);
  });

  it("giới hạn đã khai: Đầu chủ chỉ thấy link mình gửi; máy chủ vẫn chặn căn người khác gửi", async () => {
    const C = await freshCompany();
    const X = await listing(C);
    await sendLink(C, "BA", [X]);
    expect(await sentAs("LA", C, [X])).toEqual([]);
    expect(await sentAs("TL", C, [X])).toEqual([X]);
    const res = await removerAs("LA", C)(deleteReq(X, 1), X);
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "blocked", reason: "shared" });
  });
});

// S4-r2 (out of contract, routed to a fix): merging contacts against Postgres, where the read rule of migration 044
// hides a removed listing. Before, only a stand-in database with the rows already filtered measured this promise.
describe("gộp liên hệ chủ căn đã xoá", () => {
  it("liên kết chủ nhà của căn đã xoá giữ nguyên; liên kết của căn đang dùng chuyển sang liên hệ giữ lại", async () => {
    const C = await freshCompany();
    const gone = await listing(C);
    const inUse = await listing(C);
    const B = await contact(C, "[Tên] Chủ 08", ["0900000018"]);
    const A = await contact(C, "[Tên] Chủ 09", ["0900000019"]);
    for (const X of [gone, inUse])
      await w.db.owner.query(
        `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
         values ($1, $2, $3, 'Seller', $4)`,
        [C, B, X, w.id.LA],
      );
    expect(await removeListing("TL", C, gone)).toEqual({ code: "ok", reason: null });
    const res = await contactsAs("TL", C).merge(
      new Request(`http://x/api/v1/contacts/${A}/merge`, {
        method: "POST",
        body: JSON.stringify({ from: B, version: await version(A) }),
      }),
      A,
    );
    expect(res.status, await res.clone().text()).toBe(200);
    const links = async (X: string) =>
      (
        await w.db.owner.query<{ contact_id: string; open: boolean }>(
          `select contact_id, removed_at is null as open from listing_owners
            where listing_id = $1 order by contact_id = $2 desc`,
          [X, B],
        )
      ).rows;
    // The removed listing: B's link stays open and A gets none (Hỏi-9).
    expect(await links(gone)).toEqual([{ contact_id: B, open: true }]);
    // The control: the listing in use moves — B's link closes, A's opens.
    expect(await links(inUse)).toEqual([
      { contact_id: B, open: false },
      { contact_id: A, open: true },
    ]);
  });
});

// Round 5 of S4: the guard of migration 044 refuses every change of a removed listing, also one made by the handover
// functions of row 18a, so one removed listing failed the whole handover of its keeper. Migration 048: a removed listing
// stays with the keeper who had it; the handover, its undo and its list pass over it. The scene is row 18a's: LA keeps
// three listings and four contacts in A, X receives the listings and BA the contacts.
describe("căn đã xoá và bàn giao", () => {
  afterEach(dropWorlds);

  /** Removes one listing of the scene as `who`, through the product's function. */
  async function removeInScene(s: Scene, who: Person, id: string): Promise<void> {
    const r = await inScene(
      s.w,
      who,
      s.w.A,
      "select code from app.remove_listing($1, (select version from listings where id = $1))",
      [id],
    );
    expect(r.rows).toEqual([{ code: "ok" }]);
  }
  const rowOf = async (s: Scene, id: string) =>
    (
      await s.w.db.owner.query<{ keeper: string; name: string; version: number; removed: boolean }>(
        `select list_agent_user_id as keeper, list_agent_full_name as name, version, removed_at is not null as removed
           from listings where id = $1`,
        [id],
      )
    ).rows[0]!;
  const keepersOf = async (s: Scene, ids: string[]) =>
    (
      await s.w.db.owner.query<{ k: string }>(
        "select list_agent_user_id as k from listings where id = any ($1) order by id",
        [ids],
      )
    ).rows.map((r) => r.k);
  const itemOf = async (s: Scene, handover: string, listing: string) =>
    (
      await s.w.db.owner.query<{ undo_result: string | null }>(
        "select undo_result from member_handover_items where handover_id = $1 and listing_id = $2",
        [handover, listing],
      )
    ).rows;

  it("bàn giao bỏ qua căn đã xoá: mọi căn và khách còn lại chuyển đi, căn ấy ở lại với người giữ cũ", async () => {
    const s = await scene("xoa_giao");
    const { w } = s;
    const [gone, ...rest] = s.listings as [string, ...string[]];
    await removeInScene(s, "LA", gone);
    const before = await rowOf(s, gone);
    expect(before).toMatchObject({ keeper: w.id.LA, removed: true });
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");

    const r = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect(r).toMatchObject({ status: "ok", listings: 2, contacts: 4 });
    expect(await keepersOf(s, rest)).toEqual([w.id.X, w.id.X]);
    expect(await rowOf(s, gone), "căn đã xoá không đổi gì").toEqual(before);
    expect(await itemOf(s, r.handover_id!, gone)).toEqual([]);
    // The undo of that handover gives back what moved and has nothing to say about the removed listing.
    expect(await undo(s, "TL", w.A, r.handover_id!)).toEqual({
      status: "ok",
      restored_listings: 2,
      restored_contacts: 4,
      kept: 0,
    });
    expect(await rowOf(s, gone)).toEqual(before);
  });

  it("bàn giao người chỉ còn căn đã xoá: khách chuyển đi mà không đòi người nhận căn", async () => {
    const s = await scene("xoa_het");
    const { w } = s;
    for (const id of s.listings) await removeInScene(s, "LA", id);
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    expect(await handOver(s, "TL", w.A, w.id.LA, null, w.id.BA)).toMatchObject({
      status: "ok",
      listings: 0,
      contacts: 4,
    });
    // Nothing is left to hand over: the second call is refused as it is for anyone with no listing and no contact.
    expect((await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA)).status).toBe(
      "nothing-to-hand-over",
    );
    expect(await keepersOf(s, s.listings)).toEqual([w.id.LA, w.id.LA, w.id.LA]);
  });

  it("hoàn tác bàn giao bỏ qua căn người nhận đã xoá: căn ấy ở lại với người nhận, phần còn lại trả về", async () => {
    const s = await scene("xoa_hoan");
    const { w } = s;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const r = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect(r).toMatchObject({ status: "ok", listings: 3, contacts: 4 });
    const [gone, ...rest] = s.listings as [string, ...string[]];
    await removeInScene(s, "X", gone);
    const before = await rowOf(s, gone);
    expect(before).toMatchObject({ keeper: w.id.X, removed: true });

    expect(await undo(s, "TL", w.A, r.handover_id!)).toEqual({
      status: "ok",
      restored_listings: 2,
      restored_contacts: 4,
      kept: 1,
    });
    expect(await keepersOf(s, rest)).toEqual([w.id.LA, w.id.LA]);
    expect(await rowOf(s, gone), "căn đã xoá không đổi gì").toEqual(before);
    expect(await itemOf(s, r.handover_id!, gone)).toEqual([{ undo_result: "kept" }]);
  });

  it("danh sách bàn giao không đếm căn đã xoá; đối chứng: trước khi xoá đếm đủ ba căn", async () => {
    const s = await scene("xoa_dem");
    const { w } = s;
    const counts = async () =>
      (await inScene(w, "TL", w.A, "select user_id, listings, contacts from app.handover_list()"))
        .rows;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    expect(await counts()).toEqual([{ user_id: w.id.LA, listings: 3, contacts: 4 }]);
    // LA is locked, so the team lead removes it: its keeper stays LA.
    await removeInScene(s, "TL", s.listings[0]!);
    expect(await counts()).toEqual([{ user_id: w.id.LA, listings: 2, contacts: 4 }]);
  });

  it("đối chứng: không căn nào bị xoá thì bàn giao và hoàn tác đủ ba căn, bốn khách như trước", async () => {
    const s = await scene("xoa_khong");
    const { w } = s;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const r = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    expect(r).toMatchObject({ status: "ok", listings: 3, contacts: 4 });
    expect(await keepersOf(s, s.listings)).toEqual([w.id.X, w.id.X, w.id.X]);
    expect(await undo(s, "TL", w.A, r.handover_id!)).toEqual({
      status: "ok",
      restored_listings: 3,
      restored_contacts: 4,
      kept: 0,
    });
    expect(await keepersOf(s, s.listings)).toEqual([w.id.LA, w.id.LA, w.id.LA]);
  });
});

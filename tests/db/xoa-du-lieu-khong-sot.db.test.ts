// Row 18e (xoa-du-lieu-khong-sot, _acceptance/xoa-du-lieu-khong-sot/evals.yaml E1, E4–E8) in the database: migration 049.
// Before a team lead erases a contact's name and numbers, app.mark_same_number_for_erase marks every removed, not erased
// contact of the company that still keeps one of its full numbers — its own or a merged row's — with the request day;
// app.removed_contacts_for_phone answers every removed contact of a number, not the newest alone. Both go around forced
// row level security, so the cases pin who may call them, that they answer ids only and nothing across companies. Every
// measure has its broken copy in «bản phá thử»: the same check, red with its pinned message. Fixtures are written as the
// owner; calls run through the door, withCompany, under the API role. Sample data only: [Tên], 0900 000 0xx, and the
// deliberate off-pattern fake 0900 001 011 (contract Notes: two numbers sharing their last three digits). The second
// half runs the product's own handlers (contacts-http.ts) over the same scene: the erase answer, the list and the lookup.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createContactsHandlers } from "@/modules/contacts/contacts-http";
import type { ContactList } from "@/modules/contacts/contacts";
import type { ActionName } from "@/modules/identity";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

let w: World;
beforeAll(async () => {
  w = await world(`xdks_${process.pid}`);
  // TL is also a team lead of B: the sharpest cross-company case is the same person with the other company's id.
  await w.db.owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{TeamLead}')",
    [w.B, w.id.TL],
  );
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

type Answer = { rows: Record<string, unknown>[] } | string;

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
      return { rows: r.rows as Record<string, unknown>[] };
    });
  } catch (err) {
    return (err as { code?: string }).code ?? String(err);
  }
}

/** The ids a call answers as `who` (team lead of A unless named); a refusal throws its SQLSTATE. */
async function ids(
  sql: string,
  params: unknown[] = [],
  who: Person = "TL",
  company?: string,
): Promise<string[]> {
  const r = await as(who, company ?? w.A, sql, params);
  if (typeof r === "string") throw new Error(`refused: ${r}`);
  return r.rows.map((x) => String(Object.values(x)[0]));
}

/** A day in Vietnam (UTC+7), `days` from today, as YYYY-MM-DD. */
function vnDay(days: number): string {
  return new Date(Date.now() + 7 * 3_600_000 + days * 86_400_000).toISOString().slice(0, 10);
}
const YESTERDAY = vnDay(-1);

/** One contact written as the owner, kept by P (ListAgent; B's team lead in B), removed `removedDaysAgo` days ago when given. */
async function contact(
  company: string,
  name: string,
  phones: string[],
  extra: { mergedInto?: string; removedDaysAgo?: number } = {},
): Promise<string> {
  const removed = extra.mergedInto !== undefined || extra.removedDaysAgo !== undefined;
  return (
    await w.db.owner.query<{ id: string }>(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source,
         merged_into, removed_at, removed_by)
       values ($1, $2, '{Seller}', $3, $4, $5, 'Referral', $6,
         case when $7 then now() - make_interval(days => $8) end, case when $7 then $5::uuid end)
       returning id`,
      [
        company,
        name,
        phones.join(", "),
        phones[0],
        company === w.A ? w.id.LA : w.id.TL,
        extra.mergedInto ?? null,
        removed,
        extra.removedDaysAgo ?? 0,
      ],
    )
  ).rows[0]!.id;
}

const dueOn = async (id: string): Promise<string | null> =>
  (
    await w.db.owner.query<{ d: string | null }>(
      "select to_char(erase_due_on, 'YYYY-MM-DD') as d from contacts where id = $1",
      [id],
    )
  ).rows[0]!.d;

const versionOf = async (id: string) =>
  (
    await w.db.owner.query<{ version: number; updated_at: string; updated_by: string | null }>(
      "select version, updated_at::text, updated_by from contacts where id = $1",
      [id],
    )
  ).rows[0]!;

interface Scene {
  L: string;
  M: string;
  R1: string;
  R2: string;
  R3: string;
  R4: string;
  R5: string;
  R5m: string;
  X: string;
  RB: string;
}

/**
 * The scene of the contract: L («[Tên] Chủ 01», 0900000011, 0900000012) in charge of P; M («[Tên] Chủ 02») merged into L
 * keeping 0900001011, which L no longer has and which shares its last three digits with 0900000011; R1 (0900000011,
 * removed today), R4 (0900000011, removed two days ago), R2 (0900000012), R3 (0900001011); R5 removed with an unrelated
 * number of its own and R5m merged into it keeping 0900000012; X removed with 0900000022 (control: never marked); RB in
 * company B with 0900000011. Every scene starts from empty contact tables of A and B.
 */
async function scene(opts: { lRemoved?: boolean } = {}): Promise<Scene> {
  await w.db.owner.query("delete from contacts where company_id in ($1, $2)", [w.A, w.B]);
  const L = await contact(w.A, "[Tên] Chủ 01", ["0900000011", "0900000012"], {
    ...(opts.lRemoved ? { removedDaysAgo: 1 } : {}),
  });
  const M = await contact(w.A, "[Tên] Chủ 02", ["0900001011"], { mergedInto: L });
  const R1 = await contact(w.A, "[Tên] Chủ 11", ["0900000011"], { removedDaysAgo: 0 });
  const R4 = await contact(w.A, "[Tên] Chủ 14", ["0900000011"], { removedDaysAgo: 2 });
  const R2 = await contact(w.A, "[Tên] Chủ 12", ["0900000012"], { removedDaysAgo: 1 });
  const R3 = await contact(w.A, "[Tên] Chủ 13", ["0900001011"], { removedDaysAgo: 1 });
  const R5 = await contact(w.A, "[Tên] Chủ 15", ["0900000055"], { removedDaysAgo: 1 });
  const R5m = await contact(w.A, "[Tên] Chủ 16", ["0900000012"], { mergedInto: R5 });
  const X = await contact(w.A, "[Tên] Chủ 17", ["0900000022"], { removedDaysAgo: 1 });
  const RB = await contact(w.B, "[Tên] Chủ 18", ["0900000011"], { removedDaysAgo: 1 });
  return { L, M, R1, R2, R3, R4, R5, R5m, X, RB };
}

const mark = (contactId: string, phone: string | null, on: string = YESTERDAY) =>
  ids("select * from app.mark_same_number_for_erase($1, $2, $3)", [contactId, phone, on]);

/** Every contact of A that carries a mark, as the owner sees it. */
const markedInA = async () =>
  (
    await w.db.owner.query<{ id: string }>(
      "select id from contacts where company_id = $1 and erase_due_on is not null",
      [w.A],
    )
  ).rows.map((r) => r.id);

// ---- The checks. Each is one promise; «bản phá thử» runs the same check on a broken copy. ----

async function checkEveryRemovedOfANumber(s: Scene): Promise<void> {
  const got = await ids("select id from app.removed_contacts_for_phone('0900000011') as id");
  expect([...got].sort(), "R4 missing").toEqual([s.R1, s.R4].sort());
  expect(got, "newest first").toEqual([s.R1, s.R4]);
}

async function checkMergedNumberReminded(s: Scene): Promise<void> {
  const marked = await mark(s.L, null);
  expect(marked, "R3 not reminded").toContain(s.R3);
  expect(new Set(marked), "R3 not reminded").toEqual(new Set([s.R1, s.R2, s.R3, s.R4, s.R5]));
  expect(new Set(await markedInA())).toEqual(new Set([s.R1, s.R2, s.R3, s.R4, s.R5]));
  expect(await dueOn(s.X), "X marked").toBeNull();
}

/** R1 is the person: its number 0900000011 shares only the tail 011 with R3's 0900001011, so R3 is somebody else. */
async function checkTailIsNotANumber(s: Scene): Promise<void> {
  const marked = await mark(s.R1, null);
  expect(new Set(marked), "R3 counted with R1").toEqual(new Set([s.R4]));
  expect(await dueOn(s.R3), "R3 counted with R1").toBeNull();
}

async function checkMarkKeepsVersion(s: Scene): Promise<void> {
  const before = await versionOf(s.R1);
  await mark(s.L, null);
  expect(await dueOn(s.R1)).toBe(YESTERDAY);
  expect(await versionOf(s.R1), "mark keeps version").toEqual(before);
}

async function checkEraseClearsMark(s: Scene): Promise<void> {
  await mark(s.L, null);
  expect(await dueOn(s.R1)).toBe(YESTERDAY);
  const r = await as("TL", w.A, "select * from app.erase_contact($1, $2, $3)", [
    s.R1,
    (await versionOf(s.R1)).version,
    YESTERDAY,
  ]);
  expect(r).toMatchObject({ rows: [{ code: "ok" }] });
  expect(await dueOn(s.R1), "erase_due_on cleared").toBeNull();
}

/** The erase of the server in one transaction: the mark first, then app.erase_contact (or the other way round). */
async function eraseInOrder(s: Scene, order: "mark-first" | "erase-first"): Promise<void> {
  const v = (await versionOf(s.L)).version;
  await withCompany(w.pool, { userId: w.id.TL, companyId: w.A }, async (c) => {
    const markIt = () =>
      c.query("select * from app.mark_same_number_for_erase($1, null, $2)", [s.L, YESTERDAY]);
    const eraseIt = () =>
      c.query("select * from app.erase_contact($1, $2, $3)", [s.L, v, YESTERDAY]);
    if (order === "mark-first") {
      await markIt();
      await eraseIt();
    } else {
      await eraseIt();
      await markIt();
    }
  });
}

async function checkMarkedInTheErase(s: Scene, order: "mark-first" | "erase-first"): Promise<void> {
  await eraseInOrder(s, order);
  const L = (
    await w.db.owner.query<{ full_name: string | null; phones: string | null }>(
      "select full_name, phones from contacts where id = $1",
      [s.L],
    )
  ).rows[0]!;
  expect(L).toEqual({ full_name: null, phones: null });
  expect(await dueOn(s.R3), "R3 not marked").toBe(YESTERDAY);
  expect(new Set(await markedInA()), "R3 not marked").toEqual(
    new Set([s.R1, s.R2, s.R3, s.R4, s.R5]),
  );
}

// ---- The cases ----

describe("mọi liên hệ đã gỡ của một số", () => {
  let s: Scene;
  beforeEach(async () => {
    s = await scene();
  });
  it("T gets R1 and R4, newest first, not RB", async () => {
    await checkEveryRemovedOfANumber(s);
  });
  it("a number that is not ten digits matches nobody", async () => {
    expect(await ids("select id from app.removed_contacts_for_phone('011') as id")).toEqual([]);
    expect(await ids("select id from app.removed_contacts_for_phone(null) as id")).toEqual([]);
  });
  it("P, K, S → 42501 for both functions", async () => {
    for (const who of ["LA", "BA", "CA"] as const) {
      expect(await as(who, w.A, "select * from app.removed_contacts_for_phone('0900000011')")).toBe(
        "42501",
      );
      expect(
        await as(who, w.A, "select * from app.mark_same_number_for_erase($1, null, $2)", [
          s.L,
          YESTERDAY,
        ]),
      ).toBe("42501");
    }
    expect(await markedInA()).toEqual([]);
  });
  it("B's team lead gets nothing of A, and marks nothing of A", async () => {
    expect(
      await ids("select id from app.removed_contacts_for_phone('0900000011') as id", [], "TL", w.B),
    ).toEqual([s.RB]);
    // A's own contact id, from B: not found in B, so nothing to compare and nothing marked.
    expect(
      await ids(
        "select * from app.mark_same_number_for_erase($1, '0900000011', $2)",
        [s.L, YESTERDAY],
        "TL",
        w.B,
      ),
    ).toEqual([s.RB]);
    expect(await markedInA()).toEqual([]);
  });
  it("both functions answer ids only", async () => {
    const r = await w.db.owner.query<{ name: string; ret: string; set: boolean }>(
      `select p.oid::regprocedure::text as name, format_type(p.prorettype, null) as ret, p.proretset as set
         from pg_proc p
        where p.oid in ('app.removed_contacts_for_phone(text)'::regprocedure,
                        'app.mark_same_number_for_erase(uuid, text, date)'::regprocedure)
        order by 1`,
    );
    expect(r.rows.map((x) => [x.ret, x.set])).toEqual([
      ["uuid", true],
      ["uuid", true],
    ]);
  });
  it("app.removed_contact_for_phone (045) is gone", async () => {
    const r = await w.db.owner.query(
      "select to_regprocedure('app.removed_contact_for_phone(text)') as f",
    );
    expect(r.rows[0]!.f).toBeNull();
  });
});

describe("trùng ba số cuối", () => {
  let s: Scene;
  beforeEach(async () => {
    s = await scene();
  });
  it("marking L marks R1, R2, R3, R4 and R5, nobody else", async () => {
    await checkMergedNumberReminded(s);
  });
  it("R1 and R3 share the last three digits and are two people", async () => {
    await checkTailIsNotANumber(s);
  });
  it("a typed number joins the set: erasing X with 0900000011 typed marks R1 and R4", async () => {
    expect(new Set(await mark(s.X, "0900000011"))).toEqual(new Set([s.R1, s.R4]));
  });
});

describe("dấu: ngày, lần sửa, ai đặt", () => {
  let s: Scene;
  beforeEach(async () => {
    s = await scene();
  });
  it("ngày sớm hơn: a second mark with a later day keeps the earlier one, an earlier day replaces it", async () => {
    await mark(s.L, null, vnDay(-3));
    await mark(s.L, null, vnDay(-1));
    expect(await dueOn(s.R1)).toBe(vnDay(-3));
    await mark(s.L, null, vnDay(-5));
    expect(await dueOn(s.R1)).toBe(vnDay(-5));
  });
  it("a day empty or after today marks nobody", async () => {
    expect(await mark(s.L, null, vnDay(1))).toEqual([]);
    expect(
      await ids("select * from app.mark_same_number_for_erase($1, null, null)", [s.L]),
    ).toEqual([]);
    expect(await markedInA()).toEqual([]);
  });
  it("mark keeps version: R1's version and updated_at are unchanged", async () => {
    await checkMarkKeepsVersion(s);
  });
  it("erase_due_on cleared: app.erase_contact on R1 empties its mark", async () => {
    await checkEraseClearsMark(s);
  });
  it("the API role cannot set erase_due_on: update and insert → 42501", async () => {
    expect(
      await as("TL", w.A, "update contacts set erase_due_on = current_date where id = $1", [s.L]),
    ).toBe("42501");
    // A removed row is out of the API role's reach (028 §9): refused or untouched, never marked.
    const onRemoved = await as(
      "TL",
      w.A,
      "update contacts set erase_due_on = current_date where id = $1 returning id",
      [s.R1],
    );
    expect(
      onRemoved === "42501" || (typeof onRemoved !== "string" && onRemoved.rows.length === 0),
    ).toBe(true);
    expect(
      await as(
        "TL",
        w.A,
        "update contacts set erase_due_on = current_date, notes = 'x' where id = $1",
        [s.L],
      ),
    ).toBe("42501");
    expect(
      await as(
        "TL",
        w.A,
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source, erase_due_on)
         values ($1, '[Tên] Chủ 19', '{Seller}', '0900000019', '0900000019', $2, 'Referral', current_date)`,
        [w.A, w.id.TL],
      ),
    ).toBe("42501");
    expect(await markedInA()).toEqual([]);
  });
  it("never marks the contact itself or its own merge chain (L removed, 0900000011 typed)", async () => {
    const r = await scene({ lRemoved: true });
    const marked = await mark(r.L, "0900000011");
    expect(marked).not.toContain(r.L);
    expect(marked).not.toContain(r.M);
    expect(new Set(marked)).toEqual(new Set([r.R1, r.R2, r.R3, r.R4, r.R5]));
  });
  it("mark before erase in one transaction: L emptied, R1–R5 marked with the request day", async () => {
    await checkMarkedInTheErase(s, "mark-first");
  });
});

// ---- Broken copies: each measure above goes red with its pinned message ----

/** Replaces `from` by `to` in the definition of `signature` (as the owner), runs `check`, then puts the original back. */
async function broken(
  signature: string,
  from: string,
  to: string,
  check: () => Promise<void>,
): Promise<void> {
  const o = w.db.owner;
  const def = (
    await o.query<{ d: string }>("select pg_get_functiondef($1::regprocedure) as d", [signature])
  ).rows[0]!.d;
  expect(def, `break of ${signature} does not apply`).toContain(from);
  const owner = (
    await o.query<{ r: string }>(
      "select pg_get_userbyid(proowner) as r from pg_proc where oid = $1::regprocedure",
      [signature],
    )
  ).rows[0]!.r;
  await o.query(def.replace(from, to));
  await o.query(`alter function ${signature} owner to ${owner}`);
  try {
    await check();
  } finally {
    await o.query(def);
    await o.query(`alter function ${signature} owner to ${owner}`);
  }
}

/** The red run: the check fails, and its message carries `pinned`. */
async function red(run: () => Promise<void>, pinned: string): Promise<void> {
  let message = "";
  try {
    await run();
  } catch (err) {
    message = (err as Error).message;
  }
  console.log(`bản phá thử → ${message.split("\n")[0]}`);
  expect(message, "the broken copy stayed green").toContain(pinned);
}

describe("bản phá thử", () => {
  it("limit 1 in removed_contacts_for_phone → R4 missing", async () => {
    const s = await scene();
    await red(
      () =>
        broken(
          "app.removed_contacts_for_phone(text)",
          "order by c.removed_at desc, c.id;",
          "order by c.removed_at desc, c.id limit 1;",
          () => checkEveryRemovedOfANumber(s),
        ),
      "R4 missing",
    );
  });
  it("mark without L's merge chain → R3 not reminded", async () => {
    const s = await scene();
    await red(
      () =>
        broken(
          "app.mark_same_number_for_erase(uuid, text, date)",
          "where m.company_id = v_company\n  )\n  select array_agg(chain.id)",
          "where m.company_id = v_company and false\n  )\n  select array_agg(chain.id)",
          () => checkMergedNumberReminded(s),
        ),
      "R3 not reminded",
    );
  });
  it("mark comparing the last three digits → R3 counted with R1", async () => {
    const s = await scene();
    await red(
      () =>
        broken(
          "app.mark_same_number_for_erase(uuid, text, date)",
          "string_to_array(c.phones, ', ') && v_numbers",
          "exists (select from unnest(string_to_array(c.phones, ', ')) a, unnest(v_numbers) b where right(a, 3) = right(b, 3))",
          () => checkTailIsNotANumber(s),
        ),
      "R3 counted with R1",
    );
  });
  it("guard bumping version on a mark → mark keeps version", async () => {
    const s = await scene();
    await red(
      () =>
        broken(
          "app.contact_change_guard()",
          "= (to_jsonb(old) - 'erase_due_on' - 'phone_tail' - 'phone_count') then\n      return new;",
          "= (to_jsonb(old) - 'erase_due_on' - 'phone_tail' - 'phone_count') then\n      new.version := old.version + 1;\n      return new;",
          () => checkMarkKeepsVersion(s),
        ),
      "mark keeps version",
    );
  });
  it("erase_contact without erase_due_on = null → erase_due_on cleared", async () => {
    const s = await scene();
    await red(
      () =>
        broken(
          "app.erase_contact(uuid, integer, date)",
          "erase_requested_on = p_requested_on, erase_due_on = null,",
          "erase_requested_on = p_requested_on,",
          () => checkEraseClearsMark(s),
        ),
      "erase_due_on cleared",
    );
  });
  it("mark called after erase_contact → R3 not marked", async () => {
    const s = await scene();
    await red(() => checkMarkedInTheErase(s, "erase-first"), "R3 not marked");
  });
});

// ---- Through the handlers (contacts-http.ts): the erase answer, GET /api/v1/contacts, the lookup ----

/** The door of the permission table for `who` in `company`, as the route would open it. */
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
const contactsAs = (who: Person, company: string = w.A) =>
  createContactsHandlers({ door: doorAs(who, company), withCompany });

/** T's erase of `id` with the version read now and `requestedOn`; the answer as it came. */
async function eraseAs(
  id: string,
  extra: { requestedOn?: string; phone?: string; version?: number } = {},
): Promise<Response> {
  const body = {
    version: extra.version ?? (await versionOf(id)).version,
    requestedOn: extra.requestedOn ?? YESTERDAY,
    ...(extra.phone ? { phone: extra.phone } : {}),
  };
  return contactsAs("TL").erase(
    new Request(`http://x/api/v1/contacts/${id}/erase`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
    id,
  );
}

/** GET /api/v1/contacts as `who`: the status and the text, and the list when it is one. */
async function listAs(who: Person): Promise<{ status: number; text: string; list: ContactList }> {
  const res = await contactsAs(who).list(new Request("http://x/api/v1/contacts"));
  const text = await res.text();
  return { status: res.status, text, list: (res.ok ? JSON.parse(text) : {}) as ContactList };
}
const dueIds = async () => (await listAs("TL")).list.due?.rows.map((r) => r.id) ?? [];

describe("câu trả lời bị mất", () => {
  it("T erases L with requestedOn = yesterday and drops the answer: L empty, R1–R4 due yesterday, nobody else", async () => {
    const s = await scene();
    void (await eraseAs(s.L)); // the answer is never read
    const L = (
      await w.db.owner.query("select full_name, phones from contacts where id = $1", [s.L])
    ).rows[0];
    expect(L).toEqual({ full_name: null, phones: null });
    for (const id of [s.R1, s.R2, s.R3, s.R4, s.R5])
      expect(await dueOn(id), "R3 not marked").toBe(YESTERDAY);
    expect(new Set(await markedInA()), "nobody else").toEqual(
      new Set([s.R1, s.R2, s.R3, s.R4, s.R5]),
    );
    expect(await dueOn(s.X)).toBeNull();
    expect(await dueOn(s.RB)).toBeNull();
  });
});

describe("dòng đến hạn", () => {
  it("GET as T returns R1–R4 (and R5) with since = yesterday; 51 due rows → 50 and more", async () => {
    const s = await scene();
    await eraseAs(s.L);
    const { list } = await listAs("TL");
    expect(list.due, "due rows gone after reload").toBeDefined();
    const due = list.due!;
    expect(new Set(due.rows.map((r) => r.id))).toEqual(new Set([s.R1, s.R2, s.R3, s.R4, s.R5]));
    expect(due.rows[0]!.id, "newest removed first within a day").toBe(s.R1);
    expect(due.rows.at(-1)!.id).toBe(s.R4);
    for (const r of due.rows) expect(r.eraseDueOn).toBe(YESTERDAY);
    expect(due.more).toBe(false);
    expect(due.since).toBe(YESTERDAY);
    // An earlier request's mark comes first and names the day.
    const X2 = await contact(w.A, "[Tên] Chủ 19", ["0900000022"], { removedDaysAgo: 3 });
    expect(await mark(s.X, null, vnDay(-4))).toEqual([X2]);
    const two = (await listAs("TL")).list.due!;
    expect(two.since).toBe(vnDay(-4));
    expect(two.rows[0]!.eraseDueOn).toBe(vnDay(-4));

    await scene();
    for (let i = 0; i < 51; i += 1)
      await contact(w.A, `[Tên] Chủ ${String(i).padStart(2, "0")} cũ`, ["0900000031"], {
        removedDaysAgo: 1,
      });
    const active = await contact(w.A, "[Tên] Chủ 31", ["0900000031"]);
    const answer = (await (await eraseAs(active)).json()) as { left?: unknown[]; more?: boolean };
    expect(answer.left).toHaveLength(50);
    expect(answer.more).toBe(true);
    const many = (await listAs("TL")).list.due!;
    expect(many.rows).toHaveLength(50);
    expect(many.more, "51 due rows → more").toBe(true);
  }, 60_000);
});

describe("trùng ba số cuối", () => {
  it("erase L answers left = R1, R2, R3, R4, R5 and no unchecked", async () => {
    const s = await scene();
    const res = await eraseAs(s.L);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { left?: { id: string }[]; unchecked?: number };
    expect(new Set(body.left?.map((r) => r.id)), "R3 not reminded").toEqual(
      new Set([s.R1, s.R2, s.R3, s.R4, s.R5]),
    );
    expect(body).not.toHaveProperty("unchecked");
  });
});

describe("mọi liên hệ đã gỡ của một số", () => {
  const lookupAs = async (who: Person, phone: string) => {
    const res = await contactsAs(who).lookup(
      new Request("http://x/api/v1/contacts/lookup", {
        method: "POST",
        body: JSON.stringify({ phone }),
      }),
    );
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  it("lookup 0900000011 as T answers removed = [R1, R4]; a number of one person answers one; P gets 403 on nothing more", async () => {
    const s = await scene({ lRemoved: true });
    const ids = (b: Record<string, unknown>) =>
      ((b.removed as { id: string }[] | undefined) ?? []).map((r) => r.id);
    const both = await lookupAs("TL", "0900 000 011");
    expect(both.body.id).toBeNull();
    expect(ids(both.body), "lookup returns every removed contact").toEqual([s.R1, s.L, s.R4]);
    expect(ids((await lookupAs("TL", "0900001011")).body), "a number of one person").toEqual([
      s.R3,
    ]);
    expect(JSON.stringify(both.body)).not.toMatch(/0900000011|900000011/);
    // Nobody but the team lead learns anything more from a lookup: a null id, as for a number nobody keeps.
    for (const who of ["LA", "BA"] as const)
      expect(await lookupAs(who, "0900 000 011"), who).toEqual({ status: 200, body: { id: null } });
    expect((await lookupAs("CA", "0900 000 011")).status).toBe(403);
    // Company B's team lead sees only B's.
    const b = await contactsAs("TL", w.B).lookup(
      new Request("http://x/api/v1/contacts/lookup", {
        method: "POST",
        body: JSON.stringify({ phone: "0900000011" }),
      }),
    );
    expect(ids((await b.json()) as Record<string, unknown>)).toEqual([s.RB]);
  });
});

describe("xoá hết người được nhắc", () => {
  it("erasing R1…R5 one by one: each GET has one due row fewer, then no due field", async () => {
    const s = await scene();
    await eraseAs(s.L);
    let left = await dueIds();
    expect(left).toHaveLength(5);
    for (const id of [...left]) {
      const res = await eraseAs(id);
      expect(res.status, id).toBe(200);
      expect(await dueOn(id), "erase_due_on cleared").toBeNull();
      const now = await dueIds();
      expect(now, "one due row fewer").toEqual(left.filter((x) => x !== id));
      left = now;
    }
    expect((await listAs("TL")).list.due, "no due field once nobody is due").toBeUndefined();
  });
  it("mark keeps version: an erase of R1 with the version read before L's erase succeeds", async () => {
    const s = await scene();
    const before = (await versionOf(s.R1)).version;
    await eraseAs(s.L);
    expect(await dueOn(s.R1)).toBe(YESTERDAY);
    const res = await eraseAs(s.R1, { version: before });
    expect(res.status, "mark keeps version").toBe(200);
  });
  it("dấu lùi khi xoá bị từ chối: an erase refused for its version marks nobody", async () => {
    const s = await scene();
    const res = await eraseAs(s.L, { version: (await versionOf(s.L)).version + 3 });
    expect(res.status).toBe(409);
    expect(await markedInA(), "marks of a refused erase rolled back").toEqual([]);
  });
});

describe("ai thấy dòng đến hạn", () => {
  it("GET as P and K holds no id, name or tail of R1–R5; S is 403; T has them (control)", async () => {
    const s = await scene();
    await eraseAs(s.L);
    const due = [s.R1, s.R2, s.R3, s.R4, s.R5];
    const carries = (text: string) =>
      due.some((id) => text.includes(id)) ||
      /\[Tên\] Chủ 1[1-6]/.test(text) ||
      /"phoneTail":"0(11|12|55)"/.test(text) ||
      /eraseDueOn|"due"/.test(text);
    const lead = await listAs("TL");
    expect(carries(lead.text), "control: T's list has them").toBe(true);
    for (const who of ["LA", "BA"] as const) {
      const got = await listAs(who);
      expect(got.status, who).toBe(200);
      expect(carries(got.text), `ListAgent sees due rows (${who})`).toBe(false);
    }
    expect((await listAs("CA")).status).toBe(403);
  });
});

// ---- The scan: no erased name or number in any table of the company ----

/** Every table with a company_id, pinned: a new one must be read by the scan before this file is green. */
const SCAN_TABLES: readonly string[] = [
  "identity.sessions",
  "public.admin_events",
  "public.agreements",
  "public.company_catalog_aliases",
  "public.company_fee_items",
  "public.company_fee_schedule_versions",
  "public.company_fields",
  "public.company_import_templates",
  "public.company_labels",
  "public.company_members",
  "public.company_pending_subdivisions",
  "public.company_pending_units",
  "public.company_value_aliases",
  // Only a company, a project, a phân khu, a kind, a price unit and a time (row NT-D, migration 066): no name, number or
  // text of a person, so the scan reads it and erasing a contact has nothing to remove here.
  "public.company_work_areas",
  // Row ZL-3 (migration 074): for whom and when a number was typed. Erasing a contact removes its rows by the trigger of 074.
  "public.contact_numbers",
  "public.contact_phone_reveals",
  "public.contacts",
  // The conversations with owners, what was written in them and the tasks for the messaging service (row ZL-2): erasing a
  // contact removes every row of theirs, by the trigger of migration 072, so the scan must find nothing left here.
  // Row ZL-7 (migration 081): the public words of a unit that went with a message, and which photo of a unit came from which
  // line; ids beside them. Both go with the line.
  "public.conversation_cards",
  "public.conversation_entries",
  "public.conversation_photos",
  // Only who of the company has a conversation open and when (row ZL-3); it goes with the conversation.
  "public.conversation_viewers",
  // Which sides a conversation has, how far each was read and answered, and which waiting tasks are a buyer's (row ZL-8a,
  // migration 082): no name, number or text, and the rows go with their conversation or task.
  "public.conversation_sides",
  "public.conversations",
  // Only a company, a day and a count of AI calls: no name, number or text of a person, so the scan reads it and erasing
  // a contact has nothing to remove here (migration 052).
  "public.import_ai_call_days",
  "public.import_runs",
  "public.listing_events",
  "public.listing_owners",
  "public.listing_pending_units",
  "public.listing_photos",
  "public.listing_units",
  "public.listings",
  "public.member_handover_items",
  "public.member_handovers",
  "public.messaging_buyer_tasks",
  // The brokerage's own Zalo account and a scan of it: the account's name, never a contact's name or number, nor what a
  // message says (row ZL-1, migration 064), so the scan reads them and erasing a contact has nothing to remove here.
  "public.messaging_channel_codes",
  "public.messaging_channels",
  // What the brokerage last knew of an owner on Zalo (row ZL-4, migration 073): no name, number or Zalo id. Erasing a contact
  // removes its rows, by the key to the conversation and by the trigger.
  "public.messaging_relations",
  "public.messaging_tasks",
  // Only ids, the account and two times: which conversation a number was found to be (row ZL-3); it goes with the conversation.
  "public.number_lookups",
  "public.owner_calls",
  "public.owner_floor_prices",
  "public.owner_phone_reveals",
  // What was understood of an owner's reply (row ZL-6, migration 085): no name, number or word of theirs. Erasing a contact
  // removes the readings, what was recorded from them and who set them aside, with the conversation; the count of a day and
  // the switch say nothing of a contact.
  "public.owner_reply_call_days",
  "public.owner_reply_dismissals",
  "public.owner_reply_records",
  "public.owner_reply_suggestions",
  "public.owner_reply_switches",
  "public.photo_bytes",
  "public.saved_view",
  "public.share_link",
  "public.share_link_listing",
  // Only a company, a metric, a number, a screen name from a fixed list, a device width and a time: no name, number or
  // text of a person (row 20a, migration 051), so the scan reads it and erasing a contact has nothing to remove here.
  "public.web_vital_samples",
];

/** The live list of tables with a company_id, schema-qualified. */
async function companyTables(): Promise<string[]> {
  return (
    await w.db.owner.query<{ t: string }>(
      `select format('%I.%I', c.table_schema, c.table_name) as t
         from information_schema.columns c
         join information_schema.tables b using (table_schema, table_name)
        where c.column_name = 'company_id' and b.table_type = 'BASE TABLE'
          and c.table_schema not in ('pg_catalog', 'information_schema')
        order by 1`,
    )
  ).rows.map((r) => r.t);
}

const NAMES = ["[Tên] Chủ 01", "[Tên] Chủ 02"];
const DIGITS = ["900000011", "900000012", "900001011"];

/** Every leaf value of a JSON value, as text. */
function leaves(v: unknown): string[] {
  if (v === null || v === undefined) return [];
  if (Array.isArray(v)) return v.flatMap(leaves);
  if (typeof v === "object") return Object.values(v as Record<string, unknown>).flatMap(leaves);
  return [String(v)];
}

/**
 * How many rows of each table of company A hold each name (as text) or number (the value's digits), read as the owner;
 * each value is searched alone, so digits of two columns never join. Every table on the live list is read, and the rows
 * read must be its count: a table the scan could not read is no clean table.
 */
async function scanFor(): Promise<Record<string, Record<string, number>>> {
  const out: Record<string, Record<string, number>> = {};
  for (const t of await companyTables()) {
    const rows = (
      await w.db.owner.query<{ r: unknown }>(
        `select row_to_json(x) as r from ${t} x where x.company_id = $1`,
        [w.A],
      )
    ).rows;
    const n = Number(
      (
        await w.db.owner.query<{ n: string }>(
          `select count(*) as n from ${t} where company_id = $1`,
          [w.A],
        )
      ).rows[0]!.n,
    );
    expect(rows.length, `${t} not read whole`).toBe(n);
    const hits: Record<string, number> = {};
    for (const { r } of rows) {
      const values = leaves(r);
      for (const name of NAMES)
        if (values.some((v) => v.includes(name))) hits[name] = (hits[name] ?? 0) + 1;
      for (const d of DIGITS)
        if (values.some((v) => v.replace(/\D/g, "").includes(d))) hits[d] = (hits[d] ?? 0) + 1;
    }
    if (Object.keys(hits).length > 0) out[t] = hits;
  }
  return out;
}

/** The pinned list is the live one: a new company table fails until someone has looked at what it keeps. */
async function checkScanList(): Promise<void> {
  const live = await companyTables();
  for (const t of live) expect(SCAN_TABLES, `table not in the scan list: ${t}`).toContain(t);
  expect([...SCAN_TABLES].sort()).toEqual([...live].sort());
}

/** Nothing of the erased person anywhere: a sighting names its table and what was seen. */
function expectNothingLeft(seen: Record<string, Record<string, number>>): void {
  for (const [t, hits] of Object.entries(seen)) {
    const where =
      t === "public.contacts"
        ? "erased number survives"
        : "erased number found in another table — erased number survives";
    expect(hits, `${where}: ${t}`).toEqual({});
  }
}

/** L erased through the handler, then every due row, one by one: the whole request done. */
async function eraseTheWholeRequest(s: Scene): Promise<void> {
  expect((await eraseAs(s.L)).status).toBe(200);
  for (const id of await dueIds()) expect((await eraseAs(id)).status, id).toBe(200);
}

describe("dấu không mang dữ liệu", () => {
  it("before the erase the scan finds the names and the nine-digit tails; after, nowhere", async () => {
    const s = await scene();
    // The positive control, pinned: L and M by name; 011 in L, R1, R4; 012 in L, R2, R5m; 001011 in M, R3.
    // Whose each number is (row ZL-3) follows the living contacts: this scene writes M and R5m already merged, so they have no row.
    expect(await scanFor()).toEqual({
      "public.contact_numbers": { "900000011": 3, "900000012": 2, "900001011": 1 },
      "public.contacts": {
        "[Tên] Chủ 01": 1,
        "[Tên] Chủ 02": 1,
        "900000011": 3,
        "900000012": 3,
        "900001011": 2,
      },
    });
    await eraseTheWholeRequest(s);
    expectNothingLeft(await scanFor());
    const type = (
      await w.db.owner.query<{ t: string }>(
        `select data_type as t from information_schema.columns
          where table_schema = 'public' and table_name = 'contacts' and column_name = 'erase_due_on'`,
      )
    ).rows[0]?.t;
    expect(type, "the mark is a day, nothing else").toBe("date");
  });
  it("every table with company_id is in SCAN_TABLES", async () => {
    await checkScanList();
  });
});

describe("bản phá thử của phép quét", () => {
  it("a number planted in owner_calls.note after the erase → erased number found in another table", async () => {
    const s = await scene();
    await eraseTheWholeRequest(s);
    const o = w.db.owner;
    await o.query("begin");
    try {
      const listing = (
        await o.query<{ id: string }>(
          "insert into listings (id, company_id, standard_status, list_price) values (gen_random_uuid(), $1, 'Incomplete', 3000000000) returning id",
          [w.A],
        )
      ).rows[0]!.id;
      await o.query(
        `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles)
         values ($1, $2, 'NoAnswer', 'gọi 0900 000 011', $3, '{TeamLead}')`,
        [w.A, listing, w.id.TL],
      );
      const seen = await scanFor();
      await red(async () => expectNothingLeft(seen), "erased number found in another table");
    } finally {
      await o.query("rollback");
    }
  });
  it("a mark that also keeps the compared numbers in a real table → erased number survives", async () => {
    const s = await scene();
    const o = w.db.owner;
    await o.query(
      "create table public.contacts_erase_scratch (company_id uuid not null, n text not null)",
    );
    await o.query("grant insert on public.contacts_erase_scratch to quy_hang_identity");
    try {
      await red(
        () =>
          broken(
            "app.mark_same_number_for_erase(uuid, text, date)",
            "  update public.contacts x\n     set erase_due_on",
            "  insert into public.contacts_erase_scratch select v_company, unnest(v_numbers);\n  update public.contacts x\n     set erase_due_on",
            async () => {
              await eraseTheWholeRequest(s);
              expectNothingLeft(await scanFor());
            },
          ),
        "erased number survives",
      );
    } finally {
      await o.query("drop table public.contacts_erase_scratch");
    }
  });
  it("a new table with company_id → table not in the scan list", async () => {
    const o = w.db.owner;
    await o.query("create table public.xdks_new_table (company_id uuid not null, note text)");
    try {
      await red(checkScanList, "table not in the scan list");
    } finally {
      await o.query("drop table public.xdks_new_table");
    }
  });
  it("the due read without the company erase cell → ListAgent sees due rows", async () => {
    const s = await scene();
    await eraseAs(s.L);
    // The broken copy: the list answers as if the viewer held the cell (the door of contactListOf skipped).
    const skipping = createContactsHandlers({
      door: doorAs("LA", w.A),
      withCompany: (pool, ctx, fn) =>
        withCompany(pool, ctx, (client) =>
          fn({
            query: (sql: string, values?: unknown[]) =>
              sql.includes("app.allowed('eraseContactPersonalData')")
                ? Promise.resolve({ rows: [{ erase: "company" }], rowCount: 1 })
                : client.query(sql, values as never),
          } as never),
        ),
    });
    const text = await (await skipping.list(new Request("http://x/api/v1/contacts"))).text();
    await red(async () => {
      expect(text.includes(s.R1), "ListAgent sees due rows (LA)").toBe(false);
    }, "ListAgent sees due rows");
  });
});

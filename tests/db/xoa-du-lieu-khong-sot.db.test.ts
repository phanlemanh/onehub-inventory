// Row 18e (xoa-du-lieu-khong-sot, _acceptance/xoa-du-lieu-khong-sot/evals.yaml E1, E4–E8) in the database: migration 049.
// Before a team lead erases a contact's name and numbers, app.mark_same_number_for_erase marks every removed, not erased
// contact of the company that still keeps one of its full numbers — its own or a merged row's — with the request day;
// app.removed_contacts_for_phone answers every removed contact of a number, not the newest alone. Both go around forced
// row level security, so the cases pin who may call them, that they answer ids only and nothing across companies. Every
// measure has its broken copy in «bản phá thử»: the same check, red with its pinned message. Fixtures are written as the
// owner; calls run through the door, withCompany, under the API role. Sample data only: [Tên], 0900 000 0xx, and the
// deliberate off-pattern fake 0900 001 011 (contract Notes: two numbers sharing their last three digits).
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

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

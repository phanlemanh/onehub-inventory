// Row doc-moc-nhac-nhanh-e10-cua, evals E1, E2, E6, E7 (AC-1 to AC-4): migration 063 asks every RLS permission once for
// each statement instead of once for each row, on all 65 rules that still called app.allowed bare, and who reads or writes
// what stays the same. Every case runs on a world whose migrations stop just before 063 — at 062, plus any migration of the
// same number that db/scripts/migrate.sh runs first by file name — then on the same world after 063, so the rule before is
// the real rule of 062 and never one rebuilt from the database it is compared with.
//   «quet-luat» — every call of app.allowed in pg_policies is the wrapped form with a literal action, and no table's plan
//     keeps a SubPlan that asks the permission; a bare call or a correlated wrap is named.
//   «doi-luat» — between 062 and 063 a rule changes only where the call is wrapped, on all seven columns of pg_policies;
//     no rule is added, lost, or turned from RESTRICTIVE into PERMISSIVE; applying 063 again changes nothing.
//   «ai-doc-gi» — eleven callers read the pinned number of rows of four tables, and six writes are taken or refused the
//     same way, before and after 063; a rule that drops the company clause is named.
//   «mot-lan» — the status read of Today asks the permission in an InitPlan, not in the filter of each row.
//   «doi-vai» — a role changed between two statements of one transaction holds from the second statement.
// Test data only: [MAU] codes, [Tên] names, 0900 000 0xx numbers.
import { readdirSync, readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

vi.mock("server-only", () => ({}));

const MIGRATION = "db/migrations/063_hoi_quyen_mot_lan_moi_luat.sql";
/** The last migration before this row: the world of «before». */
const STOP = 62;
/**
 * Migrations numbered like this row's that migrate.sh applies before it, since it sorts by full file name: since main took
 * row DT-5, 063_du_an_cho_hoi_quyen_mot_lan.sql. `upTo` counts by number only, so the world of «before» applies them itself.
 */
const SAME_NUMBER_FIRST = readdirSync("db/migrations")
  .filter((f) => f.startsWith(`0${STOP + 1}_`) && `db/migrations/${f}` < MIGRATION)
  .sort();
/** The rules that still asked for each row at 062 (lop-luat-hoi-quyen-tung-dong.md of the record). */
const BARE_AT_062 = 65;

/** The form PostgreSQL prints back for `(select app.allowed('<action>'))`. */
const WRAPPED = /\( SELECT app\.allowed\('(\w+)'::text\) AS allowed\)/g;
/** The same form without the global flag, for a yes-or-no test that keeps no position between calls. */
const HAS_WRAPPED = new RegExp(WRAPPED.source);

type Rule = {
  tablename: string;
  policyname: string;
  permissive: string;
  roles: string[];
  cmd: string;
  qual: string | null;
  with_check: string | null;
};
const EXPRS = ["qual", "with_check"] as const;
const name = (r: Rule): string => `${r.tablename}.${r.policyname}`;

/** The rule text with every wrapped call turned back into the bare call it replaced. */
function unwrap(expr: string): string {
  return expr.replace(WRAPPED, "app.allowed('$1'::text)");
}

/** One message for each rule that still asks the permission for each row. */
function scanRules(rules: readonly Rule[]): string[] {
  const out: string[] = [];
  for (const r of rules) {
    const rest = EXPRS.map((c) => (r[c] ?? "").replace(WRAPPED, "")).join("\n");
    if (/\(\s*SELECT\s+app\.allowed\(/i.test(rest))
      out.push(`policy wraps app.allowed in a correlated sub-select: ${name(r)}`);
    else if (/app\.allowed\(/.test(rest)) out.push(`policy calls app.allowed per row: ${name(r)}`);
  }
  return out;
}

/** Empty when every difference between two sets of rules is a wrapped call; else one message for each other change. */
function compareRules(before: readonly Rule[], after: readonly Rule[]): string[] {
  const out: string[] = [];
  const old = new Map(before.map((r) => [name(r), r]));
  const now = new Map(after.map((r) => [name(r), r]));
  for (const [key, a] of old) {
    const b = now.get(key);
    if (!b) {
      out.push(`policy changed beyond the sub-select: ${key} removed`);
      continue;
    }
    for (const col of ["permissive", "cmd"] as const)
      if (a[col] !== b[col]) out.push(`policy changed beyond the sub-select: ${key} ${col}`);
    if (JSON.stringify(a.roles) !== JSON.stringify(b.roles))
      out.push(`policy changed beyond the sub-select: ${key} roles`);
    for (const col of EXPRS)
      if (unwrap(a[col] ?? "") !== unwrap(b[col] ?? ""))
        out.push(`policy changed beyond the sub-select: ${key} ${col}`);
  }
  for (const key of now.keys())
    if (!old.has(key)) out.push(`policy changed beyond the sub-select: ${key} added`);
  return out;
}

/** The names of the rules whose expressions differ, wrapped or not. */
const changedNames = (before: readonly Rule[], after: readonly Rule[]): string[] => {
  const now = new Map(after.map((r) => [name(r), r]));
  return before
    .filter((a) => EXPRS.some((c) => a[c] !== now.get(name(a))?.[c]))
    .map(name)
    .sort();
};

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

async function rules(w: World): Promise<Rule[]> {
  const { rows } = await w.db.owner.query<Rule>(
    `select tablename::text, policyname::text, permissive, roles::text[] as roles, cmd, qual, with_check
       from pg_policies order by schemaname, tablename, policyname`,
  );
  return rows;
}

type Seeded = World & { more: Record<string, string>; listing: { A: string[]; B: string[] } };

const ROWS = { A: 3, B: 2 } as const;

/** A world stopped at 062 with three rows of each table in A and two in B, and three more people in A. */
async function before(suffix: string): Promise<Seeded> {
  const w = await world(suffix, undefined, STOP);
  worlds.push(w);
  const o = w.db.owner;
  for (const f of SAME_NUMBER_FIRST) {
    await o.query(readFileSync(`db/migrations/${f}`, "utf8"));
    await o.query("insert into public.schema_migrations (name) values ($1)", [f]);
  }
  const listing: Seeded["listing"] = { A: [], B: [] };
  let phone = 10;
  for (const co of ["A", "B"] as const) {
    for (let i = 0; i < ROWS[co]; i++) {
      const id = (
        await o.query<{ id: string }>(
          `insert into listings (id, company_id, standard_status, list_price, original_entry_timestamp)
           values (gen_random_uuid(), $1, 'Active', 3000000000, now()) returning id`,
          [w[co]],
        )
      ).rows[0]!.id;
      listing[co].push(id);
      await o.query(
        `insert into listing_events (company_id, listing_id, kind, change, actor_user_id, actor_roles)
         values ($1, $2, 'StatusChanged',
                 jsonb_build_object('standardStatus', jsonb_build_object('from', 'Active', 'to', 'Pending')),
                 $3, array['ListAgent'])`,
        [w[co], id, w.id.LA],
      );
      await o.query(
        `insert into owner_calls (company_id, listing_id, outcome, caller_user_id, caller_roles)
         values ($1, $2, 'NoAnswer', $3, array['ListAgent'])`,
        [w[co], id, w.id.LA],
      );
      const number = `09000000${String(phone++).padStart(2, "0")}`;
      await o.query(
        `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
         values ($1, '[Tên]', array['Seller'], $2, $2, $3)`,
        // A contact belongs to a member of its own company: LA in A, Y in B.
        [w[co], number, co === "A" ? w.id.LA : w.id.Y],
      );
    }
  }
  const more: Record<string, string> = {};
  for (const [key, roles] of [
    ["two-roles", ["BuyerAgent", "TeamLead"]],
    ["locked", ["CompanyAdmin"]],
    ["removed", ["CompanyAdmin"]],
  ] as const) {
    more[key] = (
      await o.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
        [`${key}-${suffix}@example.test`],
      )
    ).rows[0]!.id;
    await o.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', $3)",
      [w.A, more[key], roles],
    );
  }
  await o.query("update company_members set locked_at = now(), locked_by = $2 where user_id = $1", [
    more["locked"],
    w.id.CA,
  ]);
  await o.query(
    "update company_members set locked_at = now(), locked_by = $2, removed_at = now(), removed_by = $2 where user_id = $1",
    [more["removed"], w.id.CA],
  );
  return Object.assign(w, { more, listing });
}

const TABLES = ["listings", "listing_events", "owner_calls", "contacts"] as const;
type Table = (typeof TABLES)[number];

/**
 * Who, in which company, and how many rows of each table they read — written by hand from ontology/actions.yaml:
 * viewListings is 'company' for all four roles (listings, listing_events, owner_calls); viewContacts is held by
 * ListAgent, BuyerAgent and TeamLead, not CompanyAdmin. X is ListAgent in A and CompanyAdmin in B; Y is only in B.
 */
const CALLERS: readonly [string, string, "A" | "B" | null, Record<Table, number>][] = [
  ["list agent", "LA", "A", { listings: 3, listing_events: 3, owner_calls: 3, contacts: 3 }],
  ["buyer agent", "BA", "A", { listings: 3, listing_events: 3, owner_calls: 3, contacts: 3 }],
  ["team lead", "TL", "A", { listings: 3, listing_events: 3, owner_calls: 3, contacts: 3 }],
  ["company admin", "CA", "A", { listings: 3, listing_events: 3, owner_calls: 3, contacts: 0 }],
  [
    "a person with two roles",
    "two-roles",
    "A",
    { listings: 3, listing_events: 3, owner_calls: 3, contacts: 3 },
  ],
  [
    "a person of two companies, in A",
    "X",
    "A",
    { listings: 3, listing_events: 3, owner_calls: 3, contacts: 3 },
  ],
  [
    "a person of two companies, in B",
    "X",
    "B",
    { listings: 2, listing_events: 2, owner_calls: 2, contacts: 0 },
  ],
  [
    "an outsider who names A",
    "Y",
    "A",
    { listings: 0, listing_events: 0, owner_calls: 0, contacts: 0 },
  ],
  [
    "a locked member",
    "locked",
    "A",
    { listings: 0, listing_events: 0, owner_calls: 0, contacts: 0 },
  ],
  [
    "a removed member",
    "removed",
    "A",
    { listings: 0, listing_events: 0, owner_calls: 0, contacts: 0 },
  ],
  [
    "a list agent who chose no company",
    "LA",
    null,
    { listings: 0, listing_events: 0, owner_calls: 0, contacts: 0 },
  ],
];
const SEEN = Object.fromEntries(CALLERS.map(([label, , , n]) => [label, n]));

const who = (w: Seeded, key: string): string => w.more[key] ?? w.id[key as keyof World["id"]];

/** The permissive read rules of a table whose condition does not hold rows to the chosen company. */
async function openRules(w: World, table: string): Promise<string> {
  const { rows } = await w.db.owner.query(
    `select policyname::text as name from pg_policies
      where schemaname = 'public' and tablename = $1 and permissive = 'PERMISSIVE' and cmd in ('SELECT', 'ALL')
        and coalesce(qual, '') not like '%company_id = app.current_company_id()%'
      order by policyname`,
    [table],
  );
  const names = (rows as { name: string }[]).map((r) => r.name);
  return names.length > 0 ? names.join(",") : "(no read rule lacks the company clause)";
}

/** What each caller reads, and one message for each row of another company that shows. */
async function reads(
  w: Seeded,
): Promise<{ seen: Record<string, Record<Table, number>>; leaks: string[] }> {
  const seen: Record<string, Record<Table, number>> = {};
  const leaks: string[] = [];
  for (const [label, key, company] of CALLERS) {
    const chosen = company && w[company];
    seen[label] = await withCompany(
      w.pool,
      { userId: who(w, key), companyId: chosen },
      async (c) => {
        const n = {} as Record<Table, number>;
        for (const t of TABLES) {
          const row = (
            await c.query(
              `select count(*)::int as all, count(*) filter (where company_id is distinct from $1::uuid)::int as other from ${t}`,
              [chosen],
            )
          ).rows[0] as { all: number; other: number };
          n[t] = row.all;
          if (row.other > 0)
            leaks.push(`rows of another company visible: ${t}.${await openRules(w, t)}`);
        }
        return n;
      },
    );
  }
  return { seen, leaks: [...new Set(leaks)].sort() };
}

class Undo extends Error {
  constructor(readonly outcome: string) {
    super("undo");
  }
}

/** Runs one write in its own transaction, then rolls it back: 'ok', `rows:<n>` for an update, or the SQLSTATE. */
async function tryWrite(
  w: Seeded,
  key: string,
  company: "A" | "B",
  sql: string,
  params: unknown[],
): Promise<string> {
  try {
    await withCompany(w.pool, { userId: who(w, key), companyId: w[company] }, async (c) => {
      let outcome: string;
      try {
        const r = await c.query(sql, params);
        outcome = /^\s*update/i.test(sql) ? `rows:${r.rowCount}` : "ok";
      } catch (e) {
        outcome = String((e as { code?: string }).code ?? e);
      }
      throw new Undo(outcome);
    });
  } catch (e) {
    if (e instanceof Undo) return e.outcome;
    throw e;
  }
  return "no outcome";
}

const INSERT_EVENT = `insert into listing_events (company_id, listing_id, kind, change, actor_user_id, actor_roles)
  values ($1, $2, 'DetailsChanged', '{}'::jsonb, $3, $4)`;
const UPDATE_LISTING = "update listings set list_price = list_price where id = $1";

/** Six writes and what the rules of 062 say about each (the same after 063). */
async function writes(w: Seeded): Promise<Record<string, string>> {
  const [a1] = w.listing.A;
  const [b1] = w.listing.B;
  return {
    "list agent adds an event in A": await tryWrite(w, "LA", "A", INSERT_EVENT, [
      w.A,
      a1,
      w.id.LA,
      ["ListAgent"],
    ]),
    "company admin adds an event in A": await tryWrite(w, "CA", "A", INSERT_EVENT, [
      w.A,
      a1,
      w.id.CA,
      ["CompanyAdmin"],
    ]),
    "list agent adds an event of B": await tryWrite(w, "LA", "A", INSERT_EVENT, [
      w.B,
      b1,
      w.id.LA,
      ["ListAgent"],
    ]),
    "list agent updates a listing in A": await tryWrite(w, "LA", "A", UPDATE_LISTING, [a1]),
    "company admin updates a listing in A": await tryWrite(w, "CA", "A", UPDATE_LISTING, [a1]),
    "list agent updates a listing of B": await tryWrite(w, "LA", "A", UPDATE_LISTING, [b1]),
  };
}
const WROTE = {
  "list agent adds an event in A": "ok",
  "company admin adds an event in A": "42501",
  "list agent adds an event of B": "42501",
  "list agent updates a listing in A": "rows:1",
  "company admin updates a listing in A": "rows:0",
  "list agent updates a listing of B": "rows:0",
};

/** The status read of Today, copied from src/modules/listings/today-read.ts (STATUS_EVENTS, the LATERAL form). */
const STATUS_EVENTS = `
  select l.listing_id::text as id, s.status, s.at
    from unnest($1::uuid[]) as l (listing_id)
   cross join lateral (
     select distinct on (change -> 'standardStatus' ->> 'to')
            change -> 'standardStatus' ->> 'to' as status, occurred_at as at
       from listing_events e
      where e.listing_id = l.listing_id and e.kind = 'StatusChanged' and e.change ? 'standardStatus'
      order by change -> 'standardStatus' ->> 'to', occurred_at desc, seq desc
   ) s
   order by l.listing_id, s.status`;

async function plan(w: Seeded, sql: string, params: unknown[] = []): Promise<string[]> {
  return withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, async (c) =>
    ((await c.query(`explain (verbose) ${sql}`, params)).rows as Record<string, string>[]).map(
      (r) => String(Object.values(r)[0]),
    ),
  );
}

/** Lines of a plan subtree headed by `head` that call app.allowed, leaving out subtrees headed by `skip`. */
function asking(lines: readonly string[], head: RegExp, skip?: RegExp): string[] {
  const out: string[] = [];
  lines.forEach((line, i) => {
    if (!head.test(line)) return;
    const depth = line.search(/\S/);
    let skipDepth = Infinity;
    for (const next of lines.slice(i + 1)) {
      const d = next.search(/\S/);
      if (d <= depth) break;
      if (d <= skipDepth) skipDepth = Infinity;
      if (skipDepth !== Infinity) continue;
      if (skip?.test(next)) {
        skipDepth = d;
        continue;
      }
      if (/app\.allowed\(/.test(next)) out.push(line.trim());
    }
  });
  return [...new Set(out)];
}

/** SubPlans that call app.allowed for each row; an InitPlan nested in one is asked once and does not count. */
const subPlansAsking = (lines: readonly string[]): string[] =>
  asking(lines, /SubPlan \d+$/, /InitPlan \d+/);

/** InitPlans that call app.allowed once for the statement. */
const initPlansAsking = (lines: readonly string[]): string[] => asking(lines, /InitPlan \d+/);

const rule = (over: Partial<Rule>): Rule => ({
  tablename: "listing_events",
  policyname: "listing_events_read_by_permission",
  permissive: "RESTRICTIVE",
  roles: ["public"],
  cmd: "SELECT",
  qual: "(( SELECT app.allowed('viewListings'::text) AS allowed) = 'company'::text)",
  with_check: null,
  ...over,
});

describe("hoi-quyen-mot-lan-moi-luat", () => {
  describe("quet-luat", () => {
    it("names a bare call and a correlated wrap, and passes the wrapped form", () => {
      expect(scanRules([rule({})])).toEqual([]);
      expect(
        scanRules([rule({ qual: "(app.allowed('viewListings'::text) = 'company'::text)" })]),
      ).toEqual([
        "policy calls app.allowed per row: listing_events.listing_events_read_by_permission",
      ]);
      expect(
        scanRules([
          rule({
            qual: "(( SELECT app.allowed(t.action) AS allowed FROM t WHERE (t.id = listing_events.id)) = 'company'::text)",
          }),
        ]),
      ).toEqual([
        "policy wraps app.allowed in a correlated sub-select: listing_events.listing_events_read_by_permission",
      ]);
    });

    it("after 063 no rule asks for each row, and no table's plan asks in a SubPlan", async () => {
      const w = await before("hqmm_quet");
      migrate(w.db.name);
      const after = await rules(w);
      expect(scanRules(after)).toEqual([]);
      const read = new Set(
        after
          .filter((r) => ["SELECT", "ALL"].includes(r.cmd) && HAS_WRAPPED.test(r.qual ?? ""))
          .map((r) => r.tablename),
      );
      const found: string[] = [];
      const planned: string[] = [];
      const denied: string[] = [];
      for (const t of read) {
        try {
          found.push(
            ...subPlansAsking(await plan(w, `select 1 from ${t}`)).map((l) => `${t}: ${l}`),
          );
          planned.push(t);
        } catch (e) {
          if ((e as { code?: string }).code !== "42501") throw e;
          denied.push(t);
        }
      }
      expect(
        planned.length,
        `no table could be planned; denied: ${denied.join(", ")}`,
      ).toBeGreaterThan(10);
      const granted = await w.db.owner.query(
        "select t from unnest($1::text[]) t where has_table_privilege('quy_hang_app', 'public.' || t, 'SELECT')",
        [denied],
      );
      expect(granted.rows, "a table the app role may read was skipped").toEqual([]);
      expect(found).toEqual([]);
      // Positive control: a correlated wrap on the same world is found.
      await w.db.owner.query(
        "alter policy listing_events_read_by_permission on listing_events using ((select app.allowed('viewListings') from listings l2 where l2.id = listing_events.listing_id) is not null)",
      );
      expect(subPlansAsking(await plan(w, "select 1 from listing_events"))).toEqual(["SubPlan 2"]);
    });
  });

  describe("doi-luat", () => {
    it("names a rule turned from RESTRICTIVE into PERMISSIVE", () => {
      expect(compareRules([rule({})], [rule({ permissive: "PERMISSIVE" })])).toEqual([
        "policy changed beyond the sub-select: listing_events.listing_events_read_by_permission permissive",
      ]);
    });

    it("063 changes only the bare calls, on all seven columns, and applying it again changes nothing", async () => {
      const w = await before("hqmm_doi_luat");
      const start = await rules(w);
      const bare = start
        .filter((r) => scanRules([r]).length > 0)
        .map(name)
        .sort();
      expect(bare).toHaveLength(BARE_AT_062);
      const sql = readFileSync(MIGRATION, "utf8");
      await w.db.owner.query(sql);
      const once = await rules(w);
      expect(compareRules(start, once)).toEqual([]);
      expect(changedNames(start, once)).toEqual(bare);
      expect(once.every((r) => !bare.includes(name(r)) || r.permissive === "RESTRICTIVE")).toBe(
        true,
      );
      await w.db.owner.query(sql);
      expect(await rules(w)).toEqual(once);
    });
  });

  describe("ai-doc-gi", () => {
    it("each caller reads the pinned rows and each write is taken or refused the same, before and after 063", async () => {
      const w = await before("hqmm_ai_doc");
      const at062 = await reads(w);
      expect(at062.seen, "the rules of 062").toEqual(SEEN);
      expect(at062.leaks).toEqual([]);
      expect(await writes(w), "the rules of 062").toEqual(WROTE);
      migrate(w.db.name);
      const at063 = await reads(w);
      expect(at063.seen, "the rules of 063").toEqual(SEEN);
      expect(at063.leaks).toEqual([]);
      expect(await writes(w), "the rules of 063").toEqual(WROTE);
    });

    it("names a rule that drops the company clause", async () => {
      const w = await before("hqmm_ai_doc_do");
      migrate(w.db.name);
      await w.db.owner.query("alter policy listing_events_read on listing_events using (true)");
      expect((await reads(w)).leaks).toEqual([
        "rows of another company visible: listing_events.listing_events_read",
      ]);
    });
  });

  describe("mot-lan", () => {
    it("the status read of Today asks the permission once, not for each row", async () => {
      expect(
        readFileSync("src/modules/listings/today-read.ts", "utf8"),
        "the copy of STATUS_EVENTS no longer matches Today's read",
      ).toContain(STATUS_EVENTS);
      const w = await before("hqmm_mot_lan");
      const ids = w.listing.A;
      const perRow = (lines: string[]) => lines.some((l) => /Filter:.*app\.allowed\(/.test(l));
      const at062 = await plan(w, STATUS_EVENTS, [ids]);
      expect(perRow(at062), "the rule of 062 asks for each row").toBe(true);
      migrate(w.db.name);
      const at063 = await plan(w, STATUS_EVENTS, [ids]);
      expect(initPlansAsking(at062), "the rule of 062 already asks once").toEqual([]);
      expect(perRow(at063), "the rule of 063 asks for each row").toBe(false);
      const once = initPlansAsking(at063);
      expect(once, "no InitPlan of 063 calls app.allowed").toHaveLength(1);
      const param = /returns (\$\d+)/.exec(once[0]!)?.[1];
      expect(param, "the InitPlan returns no parameter").toBeDefined();
      expect(
        at063.some((l) => /Filter:/.test(l) && l.includes(`(${param} = 'company'::text)`)),
        "no Filter reads the answer of the InitPlan",
      ).toBe(true);
    });
  });

  describe("doi-vai", () => {
    it("a role changed between two statements of one transaction holds from the second statement", async () => {
      const w = await before("hqmm_doi_vai");
      migrate(w.db.name);
      // Every role may read the event log, so this world takes the right from one of them to tell two roles apart.
      await w.db.owner.query(
        "delete from app.permissions where action = 'viewListings' and role = 'ListAgent'",
      );
      const counts = await withCompany(w.pool, { userId: w.id.TL, companyId: w.A }, async (c) => {
        const count = async () =>
          (
            (await c.query("select count(*)::int as n from listing_events")).rows[0] as {
              n: number;
            }
          ).n;
        const set = (roles: string[]) =>
          w.db.owner.query(
            "update company_members set roles = $1 where company_id = $2 and user_id = $3",
            [roles, w.A, w.id.TL],
          );
        const one = await count();
        await set(["ListAgent"]);
        const two = await count();
        await set(["TeamLead"]);
        return [one, two, await count()];
      });
      expect(counts).toEqual([3, 0, 3]);
    });
  });
});

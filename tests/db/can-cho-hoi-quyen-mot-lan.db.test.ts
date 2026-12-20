// Row DT-5a (ten-du-an-can-cho-ra-mat), eval E10 (AC-4): migration 062 asks the read permission of a company's waiting
// units once for each statement instead of once for each row, and who reads what stays the same.
//   «ai doc gi» — eleven callers read the same rows on the rule of 010 and on the rule of 062, and both are the table
//     written here: one role, two roles, two companies, an outsider, a locked member, a removed one, no company chosen.
//   «doi vai» — a role changed between two reads of one transaction holds from the second read.
//   «mot luat» — the migration changes this one rule, and applying it again changes nothing.
//   «mot lan» — the plan asks before it reads the rows, not for each of them.
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

vi.mock("server-only", () => ({}));

const MIGRATION = "db/migrations/062_can_cho_hoi_quyen_mot_lan.sql";
const RULE = "company_pending_units.company_pending_units_read_by_permission";
const READ = "select raw_code from company_pending_units order by raw_code";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

/** A world whose migrations stop before 062, with two waiting units in A, one in B and three more people. */
async function before(suffix: string): Promise<World & { more: Record<string, string> }> {
  const w = await world(suffix, undefined, 61);
  worlds.push(w);
  const o = w.db.owner;
  await o.query(
    `insert into company_pending_units (company_id, raw_code)
     values ($1, '[MAU] A1'), ($1, '[MAU] A2'), ($2, '[MAU] B1')`,
    [w.A, w.B],
  );
  const more: Record<string, string> = {};
  for (const [key, roles] of [
    ["two-roles", ["BuyerAgent", "TeamLead"]],
    ["locked", ["CompanyAdmin"]],
    ["removed", ["CompanyAdmin"]],
  ] as const) {
    more[key] = (
      await o.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
        [`${key}@example.test`],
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
  // A removed member keeps the row, locked and marked (migration 050).
  await o.query(
    "update company_members set locked_at = now(), locked_by = $2, removed_at = now(), removed_by = $2 where user_id = $1",
    [more["removed"], w.id.CA],
  );
  return Object.assign(w, { more });
}

const A = ["[MAU] A1", "[MAU] A2"];
/** Who, in which company, and the codes they read — written by hand from actions.yaml (readCompanyLayer). */
const CALLERS: readonly [string, string, "A" | "B" | null, readonly string[]][] = [
  ["list agent", "LA", "A", A],
  ["buyer agent", "BA", "A", A],
  ["team lead", "TL", "A", A],
  ["company admin", "CA", "A", A],
  ["a person with two roles", "two-roles", "A", A],
  ["a person of two companies, in A", "X", "A", A],
  ["a person of two companies, in B", "X", "B", ["[MAU] B1"]],
  ["an outsider who names A", "Y", "A", []],
  ["a locked member", "locked", "A", []],
  ["a removed member", "removed", "A", []],
  ["a list agent who chose no company", "LA", null, []],
];

type More = Awaited<ReturnType<typeof before>>;
const who = (w: More, key: string): string => w.more[key] ?? w.id[key as keyof World["id"]];

async function reads(w: More): Promise<Record<string, string[]>> {
  const out: Record<string, string[]> = {};
  for (const [label, key, company] of CALLERS)
    out[label] = await withCompany(
      w.pool,
      { userId: who(w, key), companyId: company && w[company] },
      async (c) => ((await c.query(READ)).rows as { raw_code: string }[]).map((r) => r.raw_code),
    );
  return out;
}

const WANT = Object.fromEntries(CALLERS.map(([label, , , codes]) => [label, [...codes]]));

/** Every rule of every table, by name. */
async function rules(w: World): Promise<Map<string, string>> {
  const { rows } = await w.db.owner.query<{ name: string; rule: string }>(
    `select tablename || '.' || policyname as name, to_jsonb(p)::text as rule from pg_policies p order by 1`,
  );
  return new Map(rows.map((r) => [r.name, r.rule]));
}
const changed = (a: Map<string, string>, b: Map<string, string>): string[] =>
  [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).sort();

describe("can-cho-hoi-quyen-mot-lan (E10)", () => {
  it("ai doc gi: each caller reads the same waiting units on the rule of 010 and on the rule of 062", async () => {
    const w = await before("hqml_ai_doc");
    const o = w.db.owner;
    const listAgent = async () => (await reads(w))["list agent"];
    /** What the list agent reads once this right is taken from the role; the right comes back after. */
    const withoutRight = async () => {
      const { rows } = await o.query<{ scope: string }>(
        "delete from app.permissions where action = 'readCompanyLayer' and role = 'ListAgent' returning scope",
      );
      const read = await listAgent();
      await o.query(
        "insert into app.permissions (action, role, scope) values ('readCompanyLayer', 'ListAgent', $1)",
        [rows[0]!.scope],
      );
      return read;
    };
    expect(await reads(w), "the rule of 010").toEqual(WANT);
    expect(await withoutRight(), "a role without the right, the rule of 010").toEqual([]);
    migrate(w.db.name);
    expect(await reads(w), "the rule of 062").toEqual(WANT);
    expect(await withoutRight(), "a role without the right, the rule of 062").toEqual([]);
    // The table sees an opened rule: without it the role that lost the right reads A.
    await o.query(`drop policy ${RULE.split(".")[1]} on company_pending_units`);
    expect(await withoutRight(), "the rule taken away").toEqual(A);
  });

  it("doi vai: a role changed between two reads of one transaction holds from the second read", async () => {
    const w = await before("hqml_doi_vai");
    migrate(w.db.name);
    // Every role may read the waiting units, so this world takes the right from one of them to tell two roles apart.
    await w.db.owner.query(
      "delete from app.permissions where action = 'readCompanyLayer' and role = 'ListAgent'",
    );
    const [first, second, third] = await withCompany(
      w.pool,
      { userId: w.id.TL, companyId: w.A },
      async (c) => {
        const count = async () => (await c.query(READ)).rows.length;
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
      },
    );
    expect([first, second, third]).toEqual([2, 0, 2]);
  });

  it("mot luat: the migration changes this one rule, and applying it again changes nothing", async () => {
    const w = await before("hqml_mot_luat");
    const start = await rules(w);
    const sql = readFileSync(MIGRATION, "utf8");
    await w.db.owner.query(sql);
    const once = await rules(w);
    expect(changed(start, once)).toEqual([RULE]);
    await w.db.owner.query(sql);
    expect(changed(once, await rules(w))).toEqual([]);
  });

  it("mot lan: the plan asks the permission before it reads the rows, not for each of them", async () => {
    const w = await before("hqml_mot_lan");
    const perRow = async () => {
      const plan = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, async (c) =>
        ((await c.query(`explain ${READ}`)).rows as Record<string, string>[])
          .map((r) => String(Object.values(r)[0]))
          .join("\n"),
      );
      return /Filter:.*app\.allowed\(/.test(plan);
    };
    expect(await perRow(), "the rule of 010 asks for each row").toBe(true);
    migrate(w.db.name);
    expect(await perRow(), "the rule of 062 asks for each row").toBe(false);
  });
});

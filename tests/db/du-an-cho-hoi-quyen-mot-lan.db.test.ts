// Row DT-5 (du-an-cho-khop), migration 063 on the projects a company made: its two permission rules ask once for each
// statement instead of once for each row (the form of 062), and the API role adds three columns only. Who reads and who
// adds what stays the same.
//   «ai doc gi» — each caller reads the same projects before and after, and both are the table written here.
//   «ai them duoc» — each role adds, or is refused, as before.
//   «hai luat» — the migration changes these two rules, and applying it again changes nothing.
//   «mot lan» — the plan asks before it reads the rows, not for each of them.
//   «ba cot» — a project that names any other column is refused; the same insert passed before.
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { migrate } from "./helpers";

vi.mock("server-only", () => ({}));

const MIGRATION = "db/migrations/063_du_an_cho_hoi_quyen_mot_lan.sql";
const TABLE = "company_pending_subdivisions";
const RULES = [`${TABLE}.${TABLE}_insert_by_permission`, `${TABLE}.${TABLE}_read_by_permission`];
const READ = `select name from ${TABLE} order by name`;

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

/** A world whose migrations stop before 063, with two projects in A, one in B and a locked member of A. */
async function before(suffix: string): Promise<World & { locked: string }> {
  const w = await world(suffix, undefined, 62);
  worlds.push(w);
  const o = w.db.owner;
  await o.query(
    `insert into ${TABLE} (company_id, name, name_key)
     values ($1, '[MAU] A1', 'mau a1'), ($1, '[MAU] A2', 'mau a2'), ($2, '[MAU] B1', 'mau b1')`,
    [w.A, w.B],
  );
  const { rows } = await o.query<{ id: string }>(
    "insert into identity.users (email, name) values ('locked@example.test', '[Tên]') returning id",
  );
  const locked = rows[0]!.id;
  await o.query(
    `insert into company_members (company_id, user_id, name, roles, locked_at, locked_by)
     values ($1, $2, '[Tên]', '{CompanyAdmin}', now(), $3)`,
    [w.A, locked, w.id.CA],
  );
  return Object.assign(w, { locked });
}

type Before = Awaited<ReturnType<typeof before>>;
type Who = Person | "locked";
const idOf = (w: Before, who: Who): string => (who === "locked" ? w.locked : w.id[who]);

const A = ["[MAU] A1", "[MAU] A2"];
/** Who, in which company, the projects they read and whether they may add one — by hand from actions.yaml. */
const CALLERS: readonly [string, Who, "A" | "B" | null, readonly string[], boolean][] = [
  ["list agent", "LA", "A", A, true],
  ["buyer agent", "BA", "A", A, false],
  ["team lead", "TL", "A", A, true],
  ["company admin", "CA", "A", A, true],
  ["a member of B, in B", "Y", "B", ["[MAU] B1"], true],
  ["an outsider who names A", "Y", "A", [], false],
  ["a locked member", "locked", "A", [], false],
  ["a list agent who chose no company", "LA", null, [], false],
];

async function reads(w: Before): Promise<Record<string, string[]>> {
  const out: Record<string, string[]> = {};
  for (const [label, who, company] of CALLERS)
    out[label] = await withCompany(
      w.pool,
      { userId: idOf(w, who), companyId: company && w[company] },
      async (c) => ((await c.query(READ)).rows as { name: string }[]).map((r) => r.name),
    );
  return out;
}

const code = (err: unknown) => (err as { code?: string }).code ?? String(err);

/** The answer of the database to one insert that names these columns: «ok», or its error code. Nothing is kept. */
async function insert(
  w: Before,
  who: Who,
  company: "A" | "B" | null,
  more: Readonly<Record<string, unknown>> = {},
): Promise<string> {
  const row = { company_id: w[company ?? "A"], name: "[MAU] Moi", name_key: "mau moi", ...more };
  const columns = Object.keys(row);
  const undo = new Error("undo");
  try {
    await withCompany(
      w.pool,
      { userId: idOf(w, who), companyId: company && w[company] },
      async (c) => {
        await c.query(
          `insert into ${TABLE} (${columns.join(", ")}) values (${columns.map((_, i) => `$${i + 1}`).join(", ")})`,
          Object.values(row),
        );
        throw undo;
      },
    );
  } catch (err) {
    return err === undo ? "ok" : code(err);
  }
  return "kept";
}

async function adds(w: Before): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  for (const [label, who, company] of CALLERS) {
    const answer = await insert(w, who, company);
    expect(["ok", "42501"], `${label}: ${answer}`).toContain(answer);
    out[label] = answer === "ok";
  }
  return out;
}

/** Every rule of every table, by name. */
async function rules(w: World): Promise<Map<string, string>> {
  const { rows } = await w.db.owner.query<{ name: string; rule: string }>(
    "select tablename || '.' || policyname as name, to_jsonb(p)::text as rule from pg_policies p order by 1",
  );
  return new Map(rows.map((r) => [r.name, r.rule]));
}
const changed = (a: Map<string, string>, b: Map<string, string>): string[] =>
  [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).sort();

describe("AC-8 · rules of company projects ask once", () => {
  it("ai doc gi: each caller reads the same projects on the rules of 061 and of 063", async () => {
    const w = await before("dahq_ai_doc");
    const want = Object.fromEntries(CALLERS.map(([label, , , names]) => [label, [...names]]));
    expect(await reads(w), "the rule of 061").toEqual(want);
    migrate(w.db.name);
    expect(await reads(w), "the rule of 063").toEqual(want);
    // The table sees a right taken away, and an opened rule.
    await w.db.owner.query(
      "delete from app.permissions where action = 'readCompanyLayer' and role = 'ListAgent'",
    );
    expect((await reads(w))["list agent"], "a role without the right").toEqual([]);
    await w.db.owner.query(`drop policy ${TABLE}_read_by_permission on ${TABLE}`);
    expect((await reads(w))["list agent"], "the rule taken away").toEqual(A);
  });

  it("ai them duoc: each caller adds a project, or is refused, on the rules of 061 and of 063", async () => {
    const w = await before("dahq_ai_them");
    const want = Object.fromEntries(CALLERS.map(([label, , , , may]) => [label, may]));
    expect(await adds(w), "the rule of 061").toEqual(want);
    migrate(w.db.name);
    expect(await adds(w), "the rule of 063").toEqual(want);
    await w.db.owner.query(`drop policy ${TABLE}_insert_by_permission on ${TABLE}`);
    expect((await adds(w))["buyer agent"], "the rule taken away").toBe(true);
  });

  it("hai luat: the migration changes these two rules, and applying it again changes nothing", async () => {
    const w = await before("dahq_hai_luat");
    const start = await rules(w);
    const sql = readFileSync(MIGRATION, "utf8");
    await w.db.owner.query(sql);
    const once = await rules(w);
    expect(changed(start, once)).toEqual(RULES);
    for (const name of RULES)
      expect(once.get(name), `${name} asks for each row`).toMatch(/SELECT app\.allowed\(/);
    await w.db.owner.query(sql);
    expect(changed(once, await rules(w))).toEqual([]);
  });

  it("mot lan: the plan asks the permission before it reads the rows, not for each of them", async () => {
    const w = await before("dahq_mot_lan");
    const perRow = async () => {
      const plan = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, async (c) =>
        ((await c.query(`explain ${READ}`)).rows as Record<string, string>[])
          .map((r) => String(Object.values(r)[0]))
          .join("\n"),
      );
      return /Filter:.*app\.allowed\(/.test(plan);
    };
    expect(await perRow(), "the rule of 061 asks for each row").toBe(true);
    migrate(w.db.name);
    expect(await perRow(), "the rule of 063 asks for each row").toBe(false);
  });

  it("ba cot: an insert that names a column besides the company, the name and its key is refused", async () => {
    const w = await before("dahq_ba_cot");
    const now = new Date().toISOString();
    await w.db.owner.query(
      "insert into catalog_nodes (slug, node_type, name) values ('khu-mau-063', 'project', '[MAU] Khu')",
    );
    const extra: Record<string, Record<string, unknown>> = {
      id: { id: "00000000-0000-4000-8000-0000000000e1" },
      "the catalog link": { subdivision_key: "khu-mau-063", matched_at: now },
      matched_at: { matched_at: null },
      created_at: { created_at: now },
      retired_at: { retired_at: now },
    };
    const answers = async () => {
      const out: Record<string, string> = {};
      for (const [label, more] of Object.entries(extra))
        out[label] = await insert(w, "LA", "A", more);
      return out;
    };
    const all = (answer: string) =>
      Object.fromEntries(Object.keys(extra).map((label) => [label, answer]));
    expect(await answers(), "the grant of 061").toEqual(all("ok"));
    migrate(w.db.name);
    expect(await answers(), "the grant of 063").toEqual(all("42501"));
    expect(await insert(w, "LA", "A"), "the three columns").toBe("ok");
  });
});

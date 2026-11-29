// Roadmap row 12 (them-can) on this lane's Postgres (lane P): the routes of adding a unit through the real handlers,
// the identity door and withCompany under the API role. Company A holds the people of the permission-table world
// (LA, BA, TL, CA, X); Y is CompanyAdmin of B. Fixtures are written as the owner. One block per eval
// (_acceptance/them-can/evals.yaml), named as the eval's runner calls it (rang/chay.sh).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { resolveUnitCode, sampleCatalog } from "@/modules/catalog";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createUnitSearchHandlers, type UnitSearch } from "@/modules/listings/unit-search";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3487";
function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

/** Codes of the fixtures, written before the code (evals E3, E17). */
const THREE_TOWERS = "T3-0808";
const OWN_CODE_A = "A-RIENG-01";
const PENDING_A = "ZZ-12.08";
const PENDING_B = "QB-77.01";
const NO_CODE = "KHONG-CO-9999";

async function addWorld(suffix: string) {
  const w = await world(`them_can_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);
  // Four units of four different towers of the sample catalog: three share one original code (the sample has no
  // code in three towers, so the fixture adds one), the fourth carries the company's open listing, the fifth A's own code.
  const picked = (
    await o.query<{ unit_key: string; upi: string; code: string }>(
      `select distinct on (u.building_key) u.unit_key, u.upi, split_part(a.value, '/', 2) as code
         from catalog_units u join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
        order by u.building_key, u.unit_key limit 5`,
    )
  ).rows;
  expect(picked.length).toBe(5);
  const [t1, t2, t3, listed, own] = picked as [
    (typeof picked)[0],
    (typeof picked)[0],
    (typeof picked)[0],
    (typeof picked)[0],
    (typeof picked)[0],
  ];
  // One original code is one unit per project (catalog_aliases_ma_goc_uq), so a code in three towers is the same
  // bare code under three projects, which the lookup reads alike.
  for (const [n, u] of [t1, t2, t3].entries())
    await o.query(
      `insert into catalog_aliases (object_key, kind, value, source, first_seen)
       values ($1, 'ma_goc', $2, 'THU', now())`,
      [u.unit_key, `op${n + 1}/${THREE_TOWERS}`],
    );
  await o.query(
    `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)`,
    [w.A, own.unit_key, OWN_CODE_A],
  );
  const pendingA = (
    await o.query<{ id: string }>(
      `insert into company_pending_units (company_id, raw_code, building_text, unit_text)
       values ($1, $2, '[Toà] ZZ', '12.08') returning id::text`,
      [w.A, PENDING_A],
    )
  ).rows[0]!.id;
  const pendingB = (
    await o.query<{ id: string }>(
      `insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text`,
      [w.B, PENDING_B],
    )
  ).rows[0]!.id;
  const listingId = (
    await o.query<{ id: string }>(
      `insert into listings (id, company_id, standard_status) values (gen_random_uuid(), $1, 'Active')
       returning id::text`,
      [w.A],
    )
  ).rows[0]!.id;
  await o.query(
    `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)`,
    [listingId, w.A, listed.upi],
  );

  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-them-can", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const search = createUnitSearchHandlers({ door, withCompany });
  const cookies = new Map<string, string>();
  const cookie = async (who: Person, company = w.A): Promise<string> => {
    const key = `${who}:${company}`;
    const have = cookies.get(key);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...sent.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company)
      await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
      );
    cookies.set(key, c);
    return c;
  };
  const ask = async (code: string, who: Person | null = "LA", company = w.A) =>
    search.search(
      req(
        `${ORIGIN}/api/v1/catalog/units?code=${encodeURIComponent(code)}`,
        "GET",
        undefined,
        who ? await cookie(who, company) : undefined,
      ),
    );
  const find = async (code: string, who: Person = "LA", company = w.A) => {
    const res = await ask(code, who, company);
    expect(res.status).toBe(200);
    return (await res.json()) as UnitSearch;
  };
  return { w, ask, find, units: { t1, t2, t3, listed, own }, pendingA, pendingB, listingId };
}

const t1Code = (e: Awaited<ReturnType<typeof addWorld>>) => e.units.t1.code;

describe("tra ma", () => {
  it("the search finds the units of a code by the lookup rule the file import uses, none chosen", async () => {
    const e = await addWorld("tra_ma");
    const { t1, t2, t3, listed, own } = e.units;
    // The reader's form of the first tower's unit: tower, floor and stack written another way.
    const reading = (
      await e.w.db.owner.query<{ building_name: string; floor: string; stack: string }>(
        `select building_name, floor, stack from catalog_units where unit_key = $1`,
        [t1.unit_key],
      )
    ).rows[0]!;
    const readerCode = `${reading.building_name}${reading.floor.padStart(2, "0")}.${reading.stack}`;
    // Seven codes, written before the code: what each must find.
    const TABLE: { code: string; kind: "unit" | "pending" | "none"; keys?: string[] }[] = [
      { code: t1.code, kind: "unit", keys: [t1.unit_key] },
      { code: THREE_TOWERS, kind: "unit", keys: [t1, t2, t3].map((u) => u.unit_key).sort() },
      { code: OWN_CODE_A, kind: "unit", keys: [own.unit_key] },
      { code: readerCode, kind: "unit", keys: [t1.unit_key] },
      { code: PENDING_A, kind: "pending" },
      { code: NO_CODE, kind: "none" },
      { code: listed.code, kind: "unit", keys: [listed.unit_key] },
    ];
    expect(TABLE).toHaveLength(7);
    const differs: string[] = [];
    for (const row of TABLE) {
      const got = await e.find(row.code);
      const rule = await asPerson(e.w, "LA", e.w.A, (c) => resolveUnitCode(c, row.code));
      const keys = got.units.flatMap((u) => (u.kind === "unit" ? [u.unitKey] : []));
      if (JSON.stringify(keys) !== JSON.stringify(rule.unitKeys))
        differs.push(`search differs from resolveUnitCode for ${row.code}`);
      if (row.kind === "unit") expect(keys).toEqual(row.keys);
      if (row.kind === "pending") {
        expect(got.units).toEqual([
          expect.objectContaining({ kind: "pending", pendingId: e.pendingA, rawCode: PENDING_A }),
        ]);
      }
      if (row.kind === "none") expect(got.units).toEqual([]);
      // Nothing is chosen for the person, whatever the number of units.
      for (const u of got.units) expect(Object.keys(u)).not.toContain("selected");
    }
    expect(differs).toEqual([]);
    // The reader's code really came by the reader, and the three-tower code by the original codes.
    const how = await asPerson(e.w, "LA", e.w.A, async (c) => [
      (await resolveUnitCode(c, readerCode)).source,
      (await resolveUnitCode(c, THREE_TOWERS)).source,
    ]);
    expect(how).toEqual(["reader", "catalog"]);
    // The unit with an open listing carries it; the others carry none.
    const open = await e.find(listed.code);
    expect(open.units[0]).toMatchObject({ openListingId: e.listingId });
    expect((await e.find(t1.code)).units[0]).not.toHaveProperty("openListingId");
  });

  it("a code that is missing or too long is refused; no session is refused first", async () => {
    const e = await addWorld("tra_ma_sai");
    expect((await e.ask(t1Code(e), null)).status).toBe(401);
    for (const code of ["", "   ", "A".repeat(81)]) expect((await e.ask(code)).status).toBe(400);
  });
});

describe("gan dung", () => {
  it("a code that finds nothing offers the company's codes one keystroke away, never another company's", async () => {
    const e = await addWorld("gan_dung");
    // Positive control: two neighbours of A's pending unit swapped.
    const mine = await e.find("ZZ-12.80");
    expect(mine.units).toEqual([]);
    expect(mine.near).toEqual([
      expect.objectContaining({ kind: "pending", pendingId: e.pendingA, code: PENDING_A }),
    ]);
    // B's pending unit one keystroke away, typed in A: nothing of B comes.
    const theirs = await e.find("QB-77.02");
    expect(theirs.units).toEqual([]);
    expect(JSON.stringify(theirs)).not.toContain(e.pendingB);
    expect(theirs.near.some((n) => n.code === PENDING_B)).toBe(false);
    // The same code typed in B finds B's own pending unit as near.
    const inB = await e.find("QB-77.02", "Y", e.w.B);
    expect(inB.near).toEqual([
      expect.objectContaining({ kind: "pending", pendingId: e.pendingB, code: PENDING_B }),
    ]);
    // A catalog code one character off is offered with its unit; two characters off offers nothing.
    const t1 = e.units.t1;
    // One character added: only that unit is one keystroke away (its neighbours in the stack are two).
    const near = await e.find(`${t1.code}X`);
    expect(near.units).toEqual([]);
    expect(near.near).toEqual([
      expect.objectContaining({ kind: "unit", unitKey: t1.unit_key, code: t1.code }),
    ]);
    const twoOff = `${t1.code}QQ`;
    expect((await e.find(twoOff)).near.some((n) => n.code === t1.code)).toBe(false);
    // A found code never carries near codes.
    expect((await e.find(t1.code)).near).toEqual([]);
  });
});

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
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers } from "@/modules/listings/listings-http";
import {
  createUnitSearchHandlers,
  type FoundUnit,
  type UnitSearch,
} from "@/modules/listings/unit-search";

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
  const listings = createListingsHandlers({ door, withCompany });
  // Units nobody in the fixture uses, handed out one at a time to the adds of a block.
  const spare = (
    await o.query<{ upi: string; unit_key: string }>(
      `select upi, unit_key from catalog_units where unit_key <> all($1::text[]) order by unit_key limit 60`,
      [[t1, t2, t3, listed, own].map((u) => u.unit_key)],
    )
  ).rows;
  const freeUnit = () => spare.shift()!;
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
  const add = async (
    body: unknown,
    who: Person = "LA",
    company = w.A,
    newId?: () => string,
  ): Promise<Response> =>
    createAddListingHandlers({ door, withCompany, ...(newId ? { newId } : {}) }).add(
      req(`${ORIGIN}/api/v1/listings`, "POST", body, await cookie(who, company)),
    );
  const count = async (sql: string, values: unknown[] = []) =>
    Number((await o.query<{ n: string }>(sql, values)).rows[0]!.n);
  /** Ends a listing as the owner, so its unit is free again (the open flag follows the status). */
  const withdraw = (id: string) =>
    o.query(
      `update listings set standard_status = 'Withdrawn', withdrawn_reason = 'unreachable' where id = $1`,
      [id],
    );
  const md5 = async (table: string) =>
    (
      await o.query<{ h: string }>(
        `select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) as h from ${table} t`,
      )
    ).rows[0]!.h;
  return {
    w,
    ask,
    find,
    add,
    count,
    withdraw,
    md5,
    cookie,
    listings,
    freeUnit,
    units: { t1, t2, t3, listed, own },
    pendingA,
    pendingB,
    listingId,
  };
}

const t1Code = (e: Awaited<ReturnType<typeof addWorld>>) => e.units.t1.code;

type KeysOf<T> = T extends unknown ? keyof T : never;
/**
 * Every field the search may answer for a unit, from its wire type (the record must name each one, and only those):
 * a mark that chooses a unit for the person, whatever its name, is a field outside it.
 */
const FOUND_KEYS: Record<KeysOf<FoundUnit>, true> = {
  kind: true,
  unitKey: true,
  pendingId: true,
  openListingId: true,
  previous: true,
  upi: true,
  unitNumber: true,
  buildingName: true,
  floor: true,
  livingArea: true,
  bedroomsTotal: true,
  directionFaces: true,
  propertySubType: true,
  // Row DT-7 (AC-2): the fields of the unit's kind, which the draft shows as the record does.
  propertyType: true,
  stack: true,
  stories: true,
  finishLevel: true,
  lotPosition: true,
  lowRiseType: true,
  lotSizeArea: true,
  buildingAreaTotal: true,
  lotWidth: true,
  lotDepth: true,
  lotShape: true,
  streetName: true,
  roadFrontageType: true,
  roadWidth: true,
  openSides: true,
  streetNumber: true,
  subdivisionName: true,
  complexName: true,
  rawCode: true,
  buildingText: true,
  unitText: true,
  project: true,
};
/** The fields of a found unit outside its wire type. */
const marksOf = (u: object): string[] => Object.keys(u).filter((k) => !(k in FOUND_KEYS));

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
      // Nothing is chosen for the person, whatever the number of units: no unit carries a field beyond its wire type.
      for (const u of got.units) expect(marksOf(u), `${row.code}: a unit marked`).toEqual([]);
      // Control: the same check names a mark put on a unit of this very answer.
      if (got.units[0]) expect(marksOf({ ...got.units[0], chosen: true })).toEqual(["chosen"]);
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

type Env = Awaited<ReturnType<typeof addWorld>>;
const LISTINGS_OF_A = (e: Env) =>
  e.count(`select count(*) as n from listings where company_id = $1`, [e.w.A]);

describe("them mot can", () => {
  it("a list agent adds one listing on a catalog unit: Incomplete, theirs, the price to the đồng, no import", async () => {
    const e = await addWorld("them_mot_can");
    const before = await e.md5("catalog_units");
    const u = e.freeUnit();
    const res = await e.add({ unit: { upi: u.upi }, listPrice: "4,65 tỷ" });
    expect(res.status).toBe(201);
    const { id } = (await res.json()) as { id: string };
    const row = (
      await e.w.db.owner.query<{
        standard_status: string;
        list_agent_user_id: string;
        list_price: string | null;
        import_run_id: string | null;
      }>(
        `select standard_status, list_agent_user_id::text, list_price::text, import_run_id::text
           from listings where id = $1`,
        [id],
      )
    ).rows[0]!;
    expect(row.standard_status).toBe("Incomplete");
    expect(row.list_agent_user_id).toBe(e.w.id.LA);
    expect(row.list_price, `list price not written: ${row.list_price} != 4650000000`).toBe(
      "4650000000",
    );
    expect(row.import_run_id).toBeNull();
    const links = (
      await e.w.db.owner.query<{ upi: string; open: boolean }>(
        `select upi, open from listing_units where listing_id = $1`,
        [id],
      )
    ).rows;
    expect(links).toEqual([{ upi: u.upi, open: true }]);
    expect(await e.md5("catalog_units")).toBe(before);
  });
});

describe("da co tin", () => {
  it("a unit with an open listing is refused with 409 and the same sentence; a closed one is not", async () => {
    const e = await addWorld("da_co_tin");
    const { listed } = e.units;
    const n0 = await LISTINGS_OF_A(e);
    const res = await e.add({ unit: { upi: listed.upi, code: listed.code } });
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({
      error: "conflict",
      message: `${listed.code} đã có tin đang mở.`,
      listingId: e.listingId,
    });
    // A pending unit with an open listing: the second add names its code.
    const first = await e.add({ unit: { pendingUnitId: e.pendingA } });
    expect(first.status).toBe(201);
    const again = await e.add({ unit: { pendingUnitId: e.pendingA } });
    expect(again.status).toBe(409);
    expect(await again.json()).toMatchObject({ message: `${PENDING_A} đã có tin đang mở.` });
    expect(await LISTINGS_OF_A(e)).toBe(n0 + 1);
    // Control: once the listing is closed, the unit takes a new one.
    await e.w.db.owner.query(
      `update listings set standard_status = 'Closed', close_price = 4000000000, close_date = '2026-11-01'
        where id = $1`,
      [e.listingId],
    );
    expect((await e.add({ unit: { upi: listed.upi } })).status).toBe(201);
  });

  it("a pending unit matched to a catalog unit is one unit: an open listing on either refuses the other, and the search says so", async () => {
    const e = await addWorld("da_co_tin_khop");
    const o = e.w.db.owner;
    // The open listing sits on the pending unit; the catalog unit it gets matched to has a company code to type.
    const u = e.freeUnit();
    await o.query(
      `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'A-KHOP-01')`,
      [e.w.A, u.unit_key],
    );
    const onPending = await e.add({ unit: { pendingUnitId: e.pendingA } });
    expect(onPending.status).toBe(201);
    const { id: pendingListing } = (await onPending.json()) as { id: string };
    // Control before the match: the catalog unit has no open listing of its own.
    const before = await e.find("A-KHOP-01");
    expect(before.units).toEqual([expect.objectContaining({ kind: "unit", upi: u.upi })]);
    expect(before.units[0]).not.toHaveProperty("openListingId");

    await matchPending(e, e.pendingA, u.unit_key);
    const n0 = await LISTINGS_OF_A(e);
    const typed = await e.find("A-KHOP-01");
    expect(typed.units).toEqual([
      expect.objectContaining({ kind: "unit", upi: u.upi, openListingId: pendingListing }),
    ]);
    const byUpi = await e.add({ unit: { upi: u.upi, code: "A-KHOP-01" } });
    expect(byUpi.status).toBe(409);
    expect(await byUpi.json()).toMatchObject({ listingId: pendingListing });
    expect(await LISTINGS_OF_A(e)).toBe(n0);

    // The other way: the open listing on the catalog unit, a pending unit matched to it afterwards.
    const v = e.freeUnit();
    const onUnit = await e.add({ unit: { upi: v.upi } });
    expect(onUnit.status).toBe(201);
    const { id: unitListing } = (await onUnit.json()) as { id: string };
    const p2 = await newPendingA(e, "ZZ-KHOP-02");
    // Control before the match: the pending unit takes a listing of its own (then gives it back).
    const free = await e.add({ unit: { pendingUnitId: p2 } });
    expect(free.status).toBe(201);
    await e.withdraw(((await free.json()) as { id: string }).id);
    await matchPending(e, p2, v.unit_key);
    const n1 = await LISTINGS_OF_A(e);
    const byPending = await e.add({ unit: { pendingUnitId: p2 } });
    expect(byPending.status).toBe(409);
    expect(await byPending.json()).toMatchObject({ listingId: unitListing });
    expect(await LISTINGS_OF_A(e)).toBe(n1);
  });

  it("two adds at once on one unit give one listing and one 409, round after round, never a 500", async () => {
    const e = await addWorld("da_co_tin_dua");
    // Both people are signed in before the race, so the two calls leave together.
    await e.cookie("LA");
    await e.cookie("TL");
    const race = async (body: unknown) => {
      const both = await Promise.all([e.add(body, "LA"), e.add(body, "TL")]);
      return both.map((r) => r.status).sort();
    };
    const u = e.freeUnit();
    const n0 = await LISTINGS_OF_A(e);
    expect(await race({ unit: { upi: u.upi } })).toEqual([201, 409]);
    expect(await LISTINGS_OF_A(e)).toBe(n0 + 1);
    const rounds: string[] = [];
    // A new hand-made code: the first round makes its pending unit, the later ones reuse it.
    for (let i = 0; i < 20; i += 1) {
      const got = await race({ unit: { code: "ZZ-RACE", buildingText: "[Toà] ZZ" } });
      if (JSON.stringify(got) !== "[201,409]") rounds.push(`ZZ-RACE vòng ${i}: ${got}`);
      const open = await e.w.db.owner.query<{ id: string }>(
        `select l.id::text from listings l join listing_pending_units lp on lp.listing_id = l.id
           join company_pending_units p on p.id = lp.pending_unit_id where p.raw_code = 'ZZ-RACE' and lp.open`,
      );
      for (const r of open.rows) await e.withdraw(r.id);
    }
    expect(
      await e.count(`select count(*) as n from company_pending_units where raw_code = 'ZZ-RACE'`),
    ).toBe(1);
    // A pending unit the company already has, free at the start of each round.
    for (let i = 0; i < 20; i += 1) {
      const got = await race({ unit: { pendingUnitId: e.pendingA } });
      if (JSON.stringify(got) !== "[201,409]") rounds.push(`căn chờ vòng ${i}: ${got}`);
      const open = await e.w.db.owner.query<{ id: string }>(
        `select listing_id::text as id from listing_pending_units where pending_unit_id = $1 and open`,
        [e.pendingA],
      );
      for (const r of open.rows) await e.withdraw(r.id);
    }
    expect(rounds).toEqual([]);
  });
});

describe("can tay", () => {
  it("a code the catalog does not have becomes the company's pending unit and its listing, in one transaction", async () => {
    const e = await addWorld("can_tay");
    const units0 = await e.md5("catalog_units");
    const aliases0 = await e.md5("catalog_aliases");
    const CODE = "ZZ-34.56";
    const body = { unit: { code: `  ${CODE} `, buildingText: "Toà của sàn", unitText: "34.56" } };
    // Break between the two writes: the listing's insert fails after the pending unit's; nothing stays.
    const broken = await e.add(body, "LA", e.w.A, () => "not-a-uuid");
    expect(broken.status).toBe(500);
    const rows = async () => [
      await e.count(`select count(*) as n from company_pending_units where raw_code = $1`, [CODE]),
      await e.count(
        `select count(*) as n from listing_pending_units lp join company_pending_units p
           on p.id = lp.pending_unit_id where p.raw_code = $1`,
        [CODE],
      ),
    ];
    expect(await rows()).toEqual([0, 0]);
    const res = await e.add(body);
    expect(res.status).toBe(201);
    const { id, code } = (await res.json()) as { id: string; code: string };
    expect(code).toBe(CODE);
    const pending = (
      await e.w.db.owner.query<{
        company_id: string;
        raw_code: string;
        building_text: string;
        unit_text: string;
      }>(
        `select company_id::text, raw_code, building_text, unit_text from company_pending_units where raw_code = $1`,
        [CODE],
      )
    ).rows;
    expect(pending).toEqual([
      { company_id: e.w.A, raw_code: CODE, building_text: "Toà của sàn", unit_text: "34.56" },
    ]);
    expect(await rows()).toEqual([1, 1]);
    const listing = (
      await e.w.db.owner.query<{ standard_status: string; open: boolean }>(
        `select l.standard_status, lp.open from listings l join listing_pending_units lp on lp.listing_id = l.id
          where l.id = $1`,
        [id],
      )
    ).rows;
    expect(listing).toEqual([{ standard_status: "Incomplete", open: true }]);
    expect(await e.md5("catalog_units")).toBe(units0);
    expect(await e.md5("catalog_aliases")).toBe(aliases0);
    // Typed again once the first listing is withdrawn: the same pending unit, not a second one.
    await e.withdraw(id);
    expect((await e.add({ unit: { code: CODE } })).status).toBe(201);
    expect(
      await e.count(`select count(*) as n from company_pending_units where raw_code = $1`, [CODE]),
      `pending unit duplicated for ${CODE}`,
    ).toBe(1);
    // Too long, and a code the catalog has: refused.
    expect((await e.add({ unit: { code: "ZZ-1", buildingText: "T".repeat(81) } })).status).toBe(
      400,
    );
    const inCatalog = await e.add({ unit: { code: e.units.t1.code } });
    expect(inCatalog.status).toBe(400);
    expect(await inCatalog.json()).toMatchObject({ why: "unit-in-catalog" });
  });
});

describe("vai va san", () => {
  it("four roles × four commands answer as written before the code; company B never reaches A's pending units", async () => {
    const e = await addWorld("vai_va_san");
    const o = e.w.db.owner;
    // Y may add listings in B, so B's refusal of A's pending unit is the company wall (404), not the role door (403).
    await o.query(
      `update company_members set roles = array_append(roles, 'ListAgent') where company_id = $1 and user_id = $2`,
      [e.w.B, e.w.id.Y],
    );
    const TABLES = ["listings", "listing_units", "listing_pending_units", "company_pending_units"];
    const policies = await o.query(
      `select tablename, policyname, cmd, permissive from pg_policies where tablename = any($1) order by 1, 2`,
      [TABLES],
    );
    const grants = await o.query(
      `select table_name, privilege_type from information_schema.role_table_grants
        where grantee = 'quy_hang_app' and table_name = any($1) order by 1, 2`,
      [TABLES],
    );
    console.log("vai-va-san · pg_policies", JSON.stringify(policies.rows));
    console.log("vai-va-san · quyền cấp cho quy_hang_app", JSON.stringify(grants.rows));
    // Written before the code: search, add a catalog unit for oneself, add by hand for oneself, add for someone else.
    const WANT: Record<"LA" | "TL" | "BA" | "CA", number[]> = {
      LA: [200, 201, 201, 403],
      TL: [200, 201, 201, 201],
      BA: [200, 403, 403, 403],
      CA: [200, 403, 403, 403],
    };
    expect(Object.values(WANT).flat()).toHaveLength(16);
    const other: Record<"LA" | "TL" | "BA" | "CA", Person> = {
      LA: "X",
      TL: "LA",
      BA: "LA",
      CA: "LA",
    };
    const failures: string[] = [];
    let k = 0;
    for (const who of ["LA", "TL", "BA", "CA"] as const) {
      const got: number[] = [];
      got.push((await e.ask(e.units.t1.code, who)).status);
      const bodies = [
        { unit: { upi: e.freeUnit().upi } },
        { unit: { code: `VS-${(k += 1)}` } },
        { unit: { upi: e.freeUnit().upi }, listAgentUserId: e.w.id[other[who]] },
      ];
      for (const body of bodies) {
        const res = await e.add(body, who);
        got.push(res.status);
        if (res.status !== 201) continue;
        const { id } = (await res.json()) as { id: string };
        const back = await o.query<{ keeper: string; links: string }>(
          `select l.list_agent_user_id::text as keeper,
                  (select count(*) from listing_units where listing_id = l.id)
                + (select count(*) from listing_pending_units where listing_id = l.id) as links
             from listings l where l.id = $1 and l.company_id = $2`,
          [id, e.w.A],
        );
        const keeper = body.listAgentUserId ?? e.w.id[who];
        if (back.rows[0]?.keeper !== keeper || Number(back.rows[0]?.links) !== 1)
          failures.push(`${who}: lần chào ${id} đọc lại không đúng`);
      }
      if (JSON.stringify(got) !== JSON.stringify(WANT[who]))
        failures.push(`${who}: ${got.join(", ")} ≠ ${WANT[who].join(", ")}`);
    }
    expect(failures).toEqual([]);
    // Company B: A's pending unit is not found, cannot be added on, its listing cannot be changed or read.
    const seen = await e.find(PENDING_A, "Y", e.w.B);
    expect(JSON.stringify(seen).includes(e.pendingA), "company B saw pending unit of A").toBe(
      false,
    );
    expect((await e.add({ unit: { pendingUnitId: e.pendingA } }, "Y", e.w.B)).status).toBe(404);
    const onA = await e.add({ unit: { pendingUnitId: e.pendingA } });
    expect(onA.status).toBe(201);
    const { id: listingA } = (await onA.json()) as { id: string };
    const patchAs = async (who: Person, company: string) =>
      e.listings.change(
        req(
          `${ORIGIN}/api/v1/listings/${listingA}`,
          "PATCH",
          { version: 1, change: { field: "listPrice", listPrice: 2_800_000_000 } },
          await e.cookie(who, company),
        ),
        listingA,
      );
    const rowsOf = (who: Person, company: string) =>
      asPerson(
        e.w,
        who,
        company,
        async (c) =>
          (
            await c.query(`select listing_id from listing_pending_units where listing_id = $1`, [
              listingA,
            ])
          ).rows.length,
      );
    expect((await patchAs("Y", e.w.B)).status).toBe(404);
    expect(await rowsOf("Y", e.w.B)).toBe(0);
    // The same request and the same read from company A reach the listing: B's 404 and 0 rows are the wall, not a
    // listing that is not there.
    expect(await rowsOf("TL", e.w.A)).toBe(1);
    expect((await patchAs("TL", e.w.A)).status).toBe(200);
  });
});

/** A closed listing written as the owner, on a catalog unit or a pending unit, with the values a new one may take. */
async function closedListing(
  e: Env,
  company: string,
  unit: { upi: string } | { pendingUnitId: string },
  v: {
    status: "Closed" | "Withdrawn";
    at: string;
    price: number;
    legal: string;
    furnished: "Furnished" | "Partially" | "Unfurnished";
    financing: string;
    occupant: "Owner" | "Tenant" | "Vacant";
    custom: Record<string, string>;
    area: number;
  },
): Promise<string> {
  const o = e.w.db.owner;
  const id = (
    await o.query<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, close_price, close_date, withdrawn_reason,
         legal_status, furnished, financing, occupant_type, custom_fields, living_area, living_area_source,
         created_at, updated_at)
       values (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, 'Typed', $13, $13)
       returning id::text`,
      [
        company,
        v.status,
        v.price,
        v.status === "Closed" ? v.price : null,
        v.status === "Closed" ? v.at.slice(0, 10) : null,
        v.status === "Withdrawn" ? "owner_changed_mind" : null,
        v.legal,
        v.furnished,
        v.financing,
        v.occupant,
        JSON.stringify(v.custom),
        v.area,
        v.at,
      ],
    )
  ).rows[0]!.id;
  if ("upi" in unit)
    await o.query(
      `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, false)`,
      [id, company, unit.upi],
    );
  else
    await o.query(
      `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)`,
      [id, company, unit.pendingUnitId],
    );
  return id;
}

/** Written before the code (E18): the values of A's newer sold listing, the older withdrawn one, and B's. */
const SOLD_A = {
  status: "Closed",
  at: "2026-11-01T09:00:00Z",
  price: 3_900_000_000,
  legal: "Sổ hồng",
  furnished: "Furnished",
  financing: "Vay 70%",
  occupant: "Vacant",
  custom: { ghi_chu_rieng: "[giá trị riêng A]" },
  area: 110.4,
} as const;
const WITHDRAWN_A = {
  status: "Withdrawn",
  at: "2026-10-01T09:00:00Z",
  price: 3_500_000_000,
  legal: "HĐMB",
  furnished: "Unfurnished",
  financing: "Không vay",
  occupant: "Owner",
  custom: { ghi_chu_rieng: "[giá trị cũ A]" },
  area: 99.5,
} as const;
const CLOSED_B = {
  status: "Withdrawn",
  at: "2026-11-20T09:00:00Z",
  price: 7_700_000_000,
  legal: "[pháp lý B]",
  furnished: "Partially",
  financing: "[tài chính B]",
  occupant: "Tenant",
  custom: { ghi_chu_rieng: "[giá trị B]" },
  area: 77.7,
} as const;

const NEW_VALUES = `select list_price::text, legal_status, furnished, financing, occupant_type, custom_fields,
  living_area::text, living_area_source, standard_status from listings where id = $1`;
const expected = (v: typeof SOLD_A | typeof WITHDRAWN_A) => ({
  list_price: String(v.price),
  legal_status: v.legal,
  furnished: v.furnished,
  financing: v.financing,
  occupant_type: v.occupant,
  custom_fields: v.custom,
  living_area: String(v.area),
  living_area_source: "Typed",
  standard_status: "Incomplete",
});

/** Matches a pending unit of the company to a catalog unit, as the matching of the import does (migration 010). */
const matchPending = (e: Env, pendingId: string, unitKey: string) =>
  e.w.db.owner.query(
    `update company_pending_units set unit_key = $2, matched_at = now() where id = $1::uuid`,
    [pendingId, unitKey],
  );

/** A pending unit of company A with no listing, for one block. */
const newPendingA = async (e: Env, code: string) =>
  (
    await e.w.db.owner.query<{ id: string }>(
      `insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id::text`,
      [e.w.A, code],
    )
  ).rows[0]!.id;

describe("lan chao truoc", () => {
  it("a new listing takes the latest closed listing's values of A, never B's, and leaves the closed ones as they were", async () => {
    const e = await addWorld("lan_chao_truoc");
    const o = e.w.db.owner;
    const u = e.freeUnit();
    const older = await closedListing(e, e.w.A, { upi: u.upi }, WITHDRAWN_A);
    const newer = await closedListing(e, e.w.A, { upi: u.upi }, SOLD_A);
    await closedListing(e, e.w.B, { upi: u.upi }, CLOSED_B);
    const closedRows = async () =>
      (
        await o.query<{ h: string }>(
          `select md5(string_agg(l::text, '|' order by l.id)) as h from listings l where id = any($1::uuid[])`,
          [[older, newer]],
        )
      ).rows[0]!.h;
    const before = await closedRows();
    const res = await e.add({ unit: { upi: u.upi }, reuse: true });
    expect(res.status).toBe(201);
    const { id } = (await res.json()) as { id: string };
    const got = (await o.query(NEW_VALUES, [id])).rows[0];
    if (JSON.stringify(got) === JSON.stringify(expected(WITHDRAWN_A)))
      throw new Error("copied from an older closed listing");
    expect(got).toEqual(expected(SOLD_A));
    expect(JSON.stringify(got)).not.toContain("B]");
    expect(await closedRows()).toBe(before);

    // The box off: nothing of the earlier listing, only the typed price.
    await e.withdraw(id);
    const plain = await e.add({ unit: { upi: u.upi }, reuse: false, listPrice: "4 tỷ" });
    expect(plain.status).toBe(201);
    const { id: plainId } = (await plain.json()) as { id: string };
    expect((await o.query(NEW_VALUES, [plainId])).rows[0]).toEqual({
      list_price: "4000000000",
      legal_status: null,
      furnished: null,
      financing: null,
      occupant_type: null,
      custom_fields: {},
      living_area: null,
      living_area_source: null,
      standard_status: "Incomplete",
    });

    // A typed price wins over the earlier one; the rest still comes (another unit, sold only).
    const u2 = e.freeUnit();
    await closedListing(e, e.w.A, { upi: u2.upi }, SOLD_A);
    const typed = await e.add({ unit: { upi: u2.upi }, reuse: true, listPrice: "4,2 tỷ" });
    expect(typed.status).toBe(201);
    const { id: typedId } = (await typed.json()) as { id: string };
    expect((await o.query(NEW_VALUES, [typedId])).rows[0]).toEqual({
      ...expected(SOLD_A),
      list_price: "4200000000",
    });
  });

  it("a catalog unit takes back the closed listing of a pending unit matched to it, the one closed last", async () => {
    const e = await addWorld("lan_chao_truoc_khop");
    const o = e.w.db.owner;
    const u = e.freeUnit();
    await closedListing(e, e.w.A, { upi: u.upi }, WITHDRAWN_A);
    const p = await newPendingA(e, "ZZ-KHOP-03");
    await closedListing(e, e.w.A, { pendingUnitId: p }, SOLD_A);
    // The catalog unit alone gives its older withdrawn listing; the match makes the newer sold one on the pending link
    // the latest closed listing of the unit.
    await matchPending(e, p, u.unit_key);
    const res = await e.add({ unit: { upi: u.upi }, reuse: true });
    expect(res.status).toBe(201);
    const { id } = (await res.json()) as { id: string };
    const got = (await o.query(NEW_VALUES, [id])).rows[0];
    if (JSON.stringify(got) === JSON.stringify(expected(WITHDRAWN_A)))
      throw new Error(
        "took the catalog unit's own older listing, not the matched pending unit's newer one",
      );
    expect(got).toEqual(expected(SOLD_A));
  });

  it("a pending unit with a closed listing gives its values back too", async () => {
    const e = await addWorld("lan_chao_truoc_cho");
    await closedListing(e, e.w.A, { pendingUnitId: e.pendingA }, SOLD_A);
    const res = await e.add({ unit: { pendingUnitId: e.pendingA }, reuse: true });
    expect(res.status).toBe(201);
    const { id } = (await res.json()) as { id: string };
    expect((await e.w.db.owner.query(NEW_VALUES, [id])).rows[0]).toEqual(expected(SOLD_A));
  });
});

describe("mac dinh lay lai", () => {
  it("the search shows the latest closed listing: sold starts the box off, withdrawn starts it on", async () => {
    const e = await addWorld("mac_dinh_lay_lai");
    const sold = e.freeUnit();
    const withdrawn = e.freeUnit();
    await closedListing(e, e.w.A, { upi: sold.upi }, WITHDRAWN_A);
    await closedListing(e, e.w.A, { upi: sold.upi }, SOLD_A);
    await closedListing(
      e,
      e.w.A,
      { upi: withdrawn.upi },
      { ...SOLD_A, at: "2026-09-01T09:00:00Z" },
    );
    await closedListing(
      e,
      e.w.A,
      { upi: withdrawn.upi },
      { ...WITHDRAWN_A, at: "2026-11-15T09:00:00Z" },
    );
    const codeOf = async (upi: string) =>
      (
        await e.w.db.owner.query<{ code: string }>(
          `select split_part(a.value, '/', 2) as code from catalog_units u
             join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc' where u.upi = $1`,
          [upi],
        )
      ).rows[0]!.code;
    const soldFound = (await e.find(await codeOf(sold.upi))).units[0]!;
    expect(soldFound.previous).toEqual({
      id: expect.any(String),
      standardStatus: "Closed",
      on: "2026-11-01",
      listPrice: SOLD_A.price,
      reuseByDefault: false,
    });
    const wFound = (await e.find(await codeOf(withdrawn.upi))).units[0]!;
    expect(wFound.previous).toMatchObject({
      standardStatus: "Withdrawn",
      on: "2026-11-15",
      listPrice: WITHDRAWN_A.price,
      reuseByDefault: true,
    });
    // A unit with no closed listing has none, and B's closed listing never shows in A.
    await closedListing(e, e.w.B, { upi: e.units.t1.upi }, CLOSED_B);
    expect((await e.find(e.units.t1.code)).units[0]).not.toHaveProperty("previous");
  });
});

describe("gan sang can khac tu can cho", () => {
  it("a listing on a pending unit moves to a catalog unit: pending link closed and marked, pending unit kept", async () => {
    const e = await addWorld("gan_tu_can_cho");
    const o = e.w.db.owner;
    const added = await e.add({ unit: { pendingUnitId: e.pendingA }, listPrice: "4 tỷ" });
    const { id } = (await added.json()) as { id: string };
    const y = e.freeUnit();
    const pending0 = (
      await o.query(`select * from company_pending_units where id = $1`, [e.pendingA])
    ).rows;
    const move = (upi: string, who: Person = "LA", company = e.w.A, version = 1) =>
      e
        .cookie(who, company)
        .then((cookie) =>
          e.listings.change(
            req(
              `${ORIGIN}/api/v1/listings/${id}`,
              "PATCH",
              { version, change: { field: "unit", upi } },
              cookie,
            ),
            id,
          ),
        );
    const links = async () => ({
      pending: (
        await o.query<{ open: boolean; moved: boolean }>(
          `select open, moved_at is not null as moved from listing_pending_units where listing_id = $1`,
          [id],
        )
      ).rows,
      unit: (
        await o.query<{ upi: string; open: boolean }>(
          `select upi, open from listing_units where listing_id = $1`,
          [id],
        )
      ).rows,
    });
    const before = await links();
    expect(before).toEqual({ pending: [{ open: true, moved: false }], unit: [] });

    // Refused, nothing changes: company B (404), A's company admin without updateListing (403), a unit with an open
    // listing (the error names its unit number).
    await o.query(
      `update company_members set roles = array_append(roles, 'ListAgent') where company_id = $1 and user_id = $2`,
      [e.w.B, e.w.id.Y],
    );
    expect((await move(y.upi, "Y", e.w.B)).status).toBe(404);
    expect((await move(y.upi, "CA")).status).toBe(403);
    const taken = await move(e.units.listed.upi);
    expect(taken.status).toBe(400);
    expect(await taken.json()).toMatchObject({ why: { rule: "unit-open" } });
    expect(await links()).toEqual(before);

    const res = await move(y.upi);
    expect(res.status).toBe(200);
    const after = await links();
    expect(
      after.pending.some((p) => p.open),
      "listing still open on pending unit after move",
    ).toBe(false);
    expect(after).toEqual({
      pending: [{ open: false, moved: true }],
      unit: [{ upi: y.upi, open: true }],
    });
    expect(
      (await o.query(`select * from company_pending_units where id = $1`, [e.pendingA])).rows,
    ).toEqual(pending0);
    // A status change opens the catalog link again, never the moved pending link.
    await o.query(
      `update listings set standard_status = 'Withdrawn', withdrawn_reason = 'unreachable' where id = $1`,
      [id],
    );
    await o.query(
      `update listings set standard_status = 'Incomplete', withdrawn_reason = null where id = $1`,
      [id],
    );
    expect(await links()).toEqual({
      pending: [{ open: false, moved: true }],
      unit: [{ upi: y.upi, open: true }],
    });
  });

  // S4 round 2 (t5): the most natural AC-8 move — a listing on a pending unit that was since matched to catalog unit U,
  // moved onto U. The search names the listing itself as U's open listing (one place, two kinds of unit); the move does
  // not count it as its own blocker, while another listing's unit stays refused (control in the case above).
  it("a listing on a matched pending unit moves onto its own catalog unit; the search names it as that unit's open listing", async () => {
    const e = await addWorld("gan_tu_can_cho_khop");
    const o = e.w.db.owner;
    const u = e.freeUnit();
    await o.query(
      `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'A-KHOP-GAN')`,
      [e.w.A, u.unit_key],
    );
    const added = await e.add({ unit: { pendingUnitId: e.pendingA } });
    expect(added.status).toBe(201);
    const { id } = (await added.json()) as { id: string };
    await matchPending(e, e.pendingA, u.unit_key);
    expect((await e.find("A-KHOP-GAN")).units).toEqual([
      expect.objectContaining({ kind: "unit", upi: u.upi, openListingId: id }),
    ]);
    const n0 = await LISTINGS_OF_A(e);

    const res = await e.listings.change(
      req(
        `${ORIGIN}/api/v1/listings/${id}`,
        "PATCH",
        { version: 1, change: { field: "unit", upi: u.upi } },
        await e.cookie("LA", e.w.A),
      ),
      id,
    );
    expect(res.status).toBe(200);
    expect(
      (
        await o.query<{ open: boolean; moved: boolean }>(
          `select open, moved_at is not null as moved from listing_pending_units where listing_id = $1`,
          [id],
        )
      ).rows,
    ).toEqual([{ open: false, moved: true }]);
    expect(
      (
        await o.query<{ upi: string; open: boolean }>(
          `select upi, open from listing_units where listing_id = $1`,
          [id],
        )
      ).rows,
    ).toEqual([{ upi: u.upi, open: true }]);
    expect(await LISTINGS_OF_A(e)).toBe(n0);
    expect((await e.find("A-KHOP-GAN")).units).toEqual([
      expect.objectContaining({ kind: "unit", upi: u.upi, openListingId: id }),
    ]);
    // The last row of the move's truth table: onto the unit it is on now, refused as «unit», nothing changes. The
    // dialog sends this one (takenBy lets the listing's own open link through) and shows the server's refusal.
    const again = await e.listings.change(
      req(
        `${ORIGIN}/api/v1/listings/${id}`,
        "PATCH",
        { version: 2, change: { field: "unit", upi: u.upi } },
        await e.cookie("LA", e.w.A),
      ),
      id,
    );
    expect(again.status).toBe(400);
    expect(await again.json()).toMatchObject({ why: { rule: "unit" } });
    expect(
      (
        await o.query<{ upi: string; open: boolean }>(
          `select upi, open from listing_units where listing_id = $1`,
          [id],
        )
      ).rows,
    ).toEqual([{ upi: u.upi, open: true }]);
  });

  it("the rules of 015 hold for links not moved, and a moved link stays moved", async () => {
    const e = await addWorld("gan_tu_can_cho_luat");
    const o = e.w.db.owner;
    const added = await e.add({ unit: { pendingUnitId: e.pendingA } });
    const { id } = (await added.json()) as { id: string };
    // A listing on a pending unit not moved cannot also sit on a catalog unit.
    await expect(
      o.query(
        `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, false)`,
        [id, e.w.A, e.freeUnit().upi],
      ),
    ).rejects.toThrow(/listing_one_unit_link/);
    // A listing on a catalog unit cannot get a pending link.
    const onUnit = await e.add({ unit: { upi: e.freeUnit().upi } });
    const { id: unitListing } = (await onUnit.json()) as { id: string };
    await expect(
      o.query(
        `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)`,
        [unitListing, e.w.A, e.pendingA],
      ),
    ).rejects.toThrow(/listing_one_unit_link/);
    // A moved link is closed, and is never cleared or moved again.
    await expect(
      o.query(`update listing_pending_units set moved_at = now() where listing_id = $1`, [id]),
    ).rejects.toThrow(/listing_pending_units_moved_closed/);
    await o.query(
      `update listing_pending_units set moved_at = now(), open = false where listing_id = $1`,
      [id],
    );
    await expect(
      o.query(`update listing_pending_units set moved_at = null where listing_id = $1`, [id]),
    ).rejects.toThrow(/listing_pending_moved_once/);
  });
});

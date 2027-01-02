// Roadmap row 12b (them-can-tren-luoi) on lane A's Postgres: the server side of adding units on the inventory grid,
// through the real route handlers, the identity door and withCompany under the API role. Company A holds the people of
// the permission-table world (LA, BA, TL, CA, X); Y is CompanyAdmin of B. Fixtures are written as the owner. One block
// per eval (_acceptance/them-can-tren-luoi/evals.yaml), named as its runner calls it (rang/chay.sh). Every new measure
// has its two-way pair on the same fixture: a positive control that passes, and a break case made in the test that
// fails with the eval's pinned sentence.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/components/candidate/data-region", async (actual) => ({
  ...(await actual<object>()),
  openRecordAddress: vi.fn(),
  openSavedRecordAddress: vi.fn(),
}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { nearCodes, sampleCatalog } from "@/modules/catalog";
import { templateSignature } from "@/modules/company-config";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES, type MarkedTable } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import {
  pasteTable,
  pasteVerdicts,
  skippedColumns,
  type PasteColumn,
  type PastePlan,
  type PasteVerdict,
} from "@/modules/imports/ui/paste-add-plan";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingFrom } from "@/modules/listings/create";
import { INVENTORY_FIELDS } from "@/modules/listings/ui/inventory-rows";
import {
  checkDraft,
  chooseUnit,
  EMPTY_DRAFT,
  setText,
  type DraftState,
} from "@/modules/listings/ui/record-parts/draft-rules";
import { requestOf, type DraftRequest } from "@/modules/listings/ui/record-parts/draft-submit";
import {
  createUnitSearchHandlers,
  type FoundUnit,
  type NearUnit,
  type UnitSearch,
} from "@/modules/listings/unit-search";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3483";
function req(url: string, method: string, body?: unknown, cookie?: string): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function addWorld(suffix: string) {
  const w = await world(`them_can_tren_luoi_${suffix}`);
  worlds.push(w);
  const o = w.db.owner;
  for (const s of catalogLoadStatements(sampleCatalog())) await o.query(s.text, s.values);

  const sent = captureSender();
  const deps: LoginDeps = {
    pool: w.pool,
    secret: "test-secret-them-can-tren-luoi",
    sender: sent.sender,
  };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const search = createUnitSearchHandlers({ door, withCompany });
  const adds = createAddListingHandlers({ door, withCompany });
  const imports = keepingAll(createImportsHandlers({ door, withCompany }));

  // Units of the sample catalog with their original code, handed out one at a time to the adds of a block.
  const spare = (
    await o.query<{ upi: string; unit_key: string; code: string }>(
      `select u.upi, u.unit_key, split_part(a.value, '/', 2) as code
         from catalog_units u join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
        order by u.unit_key limit 60`,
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
  const ask = async (code: string, who: Person = "LA", company = w.A) =>
    search.search(
      req(
        `${ORIGIN}/api/v1/catalog/units?code=${encodeURIComponent(code)}`,
        "GET",
        undefined,
        await cookie(who, company),
      ),
    );
  const find = async (code: string, who: Person = "LA", company = w.A) => {
    const res = await ask(code, who, company);
    expect(res.status).toBe(200);
    return (await res.json()) as UnitSearch;
  };
  const add = async (body: unknown, who: Person = "LA", company = w.A): Promise<Response> =>
    adds.add(req(`${ORIGIN}/api/v1/listings`, "POST", body, await cookie(who, company)));
  const count = async (sql: string, values: unknown[] = []) =>
    Number((await o.query<{ n: string }>(sql, values)).rows[0]!.n);
  const priceOf = async (id: string) =>
    (
      await o.query<{ p: string | null }>(
        `select list_price::text as p from listings where id = $1`,
        [id],
      )
    ).rows[0]!.p;
  /** The paste-add preview of a planned table, through the real route handler. */
  const preview = async (
    plan: Pick<PastePlan, "headers" | "rows" | "choices">,
    who: Person = "LA",
  ) =>
    imports.preview(
      req(
        `${ORIGIN}/api/v1/imports/preview`,
        "POST",
        { headers: plan.headers, rows: plan.rows, choices: plan.choices },
        await cookie(who),
      ),
    );
  /** Opens an import of a planned table after its preview, as the dialog does. */
  const openImport = async (
    plan: Pick<PastePlan, "headers" | "rows" | "choices">,
    who: Person = "LA",
  ): Promise<Response> => {
    const p = await preview(plan, "LA");
    const marked = (await p.json()) as MarkedTable;
    return imports.open(
      req(
        `${ORIGIN}/api/v1/imports`,
        "POST",
        {
          headers: plan.headers,
          rows: plan.rows,
          choices: plan.choices,
          fileName: "dan-them-can",
          sheetName: null,
          expected: { ...marked.counts, createCount: marked.createCount },
        },
        await cookie(who),
      ),
    );
  };
  /** What a paste must never change before it is applied: A's listings, pending units and imports. */
  const footprint = async () => ({
    listings: await count(`select count(*) as n from listings where company_id = $1`, [w.A]),
    pending: await count(`select count(*) as n from company_pending_units where company_id = $1`, [
      w.A,
    ]),
    imports: await count(`select count(*) as n from import_runs where company_id = $1`, [w.A]),
  });
  return {
    w,
    o,
    door,
    cookie,
    ask,
    find,
    add,
    count,
    priceOf,
    freeUnit,
    preview,
    openImport,
    footprint,
  };
}

type Env = Awaited<ReturnType<typeof addWorld>>;

/** A closed listing of company A on a catalog unit, written as the owner (withdrawn: the box starts on). */
async function closedListing(e: Env, upi: string, price: number): Promise<string> {
  const id = (
    await e.o.query<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, withdrawn_reason, created_at, updated_at)
       values (gen_random_uuid(), $1, 'Withdrawn', $2, 'owner_changed_mind', '2026-11-15T09:00:00Z',
               '2026-11-15T09:00:00Z')
       returning id::text`,
      [e.w.A, price],
    )
  ).rows[0]!.id;
  await e.o.query(
    `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, false)`,
    [id, e.w.A, upi],
  );
  return id;
}

/** Written before the code (E13): the price of the earlier closed offer. */
const OLD_PRICE = 4_650_000_000;

/** E13's check: the price read back after the person cleared it. */
const expectCleared = (price: string | null) =>
  expect(price, `cleared price came back: ${price}`).toBe(null);

describe("lay lai gia", () => {
  /** The draft of a unit with a closed offer, as the search hands it to the draft, reuse on by default. */
  const draftOf = async (e: Env, unit: { upi: string; code: string }): Promise<DraftState> => {
    const found = (await e.find(unit.code)).units.find(
      (u) => u.kind === "unit" && u.upi === unit.upi,
    );
    expect(found?.previous).toMatchObject({ listPrice: OLD_PRICE, reuseByDefault: true });
    return chooseUnit(EMPTY_DRAFT, found!, unit.code);
  };
  /** The body the draft itself sends (requestOf), never written by the test. */
  const bodyOf = (s: DraftState, of: typeof requestOf = requestOf) => {
    const checked = checkDraft(s);
    if (!checked.ok) throw new Error(`draft refused: ${JSON.stringify(checked.problems)}`);
    const r = of(s, checked.value);
    if (!r.ok) throw new Error(`no request: ${r.message}`);
    return r.body;
  };
  const added = async (e: Env, body: unknown) => {
    const res = await e.add(body);
    expect(res.status).toBe(201);
    return ((await res.json()) as { id: string }).id;
  };

  it("a price cleared on a reused offer is saved empty; a price kept is saved (round trip through requestOf)", async () => {
    const e = await addWorld("lay_lai_gia");
    const cleared = e.freeUnit();
    await closedListing(e, cleared.upi, OLD_PRICE);
    const s = await draftOf(e, cleared);
    expect(s.price).not.toBe("");
    const body = bodyOf(setText(s, "price", ""));
    expect(body).toMatchObject({ reuse: true, listPrice: "" });
    expectCleared(await e.priceOf(await added(e, body)));

    // Positive control: the same path with the price kept gives the old price.
    const kept = e.freeUnit();
    await closedListing(e, kept.upi, OLD_PRICE);
    const keptBody = bodyOf(await draftOf(e, kept));
    expect(keptBody).toMatchObject({ reuse: true });
    expect(await e.priceOf(await added(e, keptBody))).toBe(String(OLD_PRICE));
  });

  it("break A: the insert told the price was not given brings the old price back, with the pinned sentence", async () => {
    const e = await addWorld("lay_lai_gia_pha_a");
    const u = e.freeUnit();
    const previous = await closedListing(e, u.upi, OLD_PRICE);
    const price = await asPerson(e.w, "LA", e.w.A, async (c) => {
      const id = crypto.randomUUID();
      await createListingFrom(
        c,
        e.w.A,
        {
          id,
          unit: { upi: u.upi },
          listAgentUserId: e.w.id.LA,
          listAgentFullName: "[Tên]",
          standardStatus: "Incomplete",
          listPrice: null,
          priceGiven: false,
          feeInclusion: null,
          furnished: null,
          occupantType: null,
          withdrawnReason: null,
          legalStatus: null,
          financing: null,
          customFields: {},
          lastConfirmedAt: null,
        },
        previous,
      );
      const { rows } = await c.query(`select list_price::text as p from listings where id = $1`, [
        id,
      ]);
      return (rows[0] as { p: string | null }).p;
    });
    expect(() => expectCleared(price)).toThrow(`cleared price came back: ${OLD_PRICE}`);
  });

  it("break B: a requestOf that drops the empty price brings the old price back, with the same sentence", async () => {
    const e = await addWorld("lay_lai_gia_pha_b");
    const u = e.freeUnit();
    await closedListing(e, u.upi, OLD_PRICE);
    const dropping = (...args: Parameters<typeof requestOf>): DraftRequest => {
      const r = requestOf(...args);
      if (!r.ok || r.body.listPrice !== "") return r;
      const { listPrice: _dropped, ...body } = r.body;
      return { ok: true, body };
    };
    const body = bodyOf(setText(await draftOf(e, u), "price", ""), dropping);
    expect(body).not.toHaveProperty("listPrice");
    const price = await e.priceOf(await added(e, body));
    expect(() => expectCleared(price)).toThrow(`cleared price came back: ${OLD_PRICE}`);
  });
});

type KeysOf<T> = T extends unknown ? keyof T : never;
/**
 * Every field the search may answer for a near unit, from its wire type: a mark that chooses a unit for the person,
 * whatever its name, is a field outside it.
 */
const NEAR_KEYS: Record<KeysOf<NearUnit>, true> = {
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
  code: true,
};
const marksOf = (u: object): string[] => Object.keys(u).filter((k) => !(k in NEAR_KEYS));

/** E3's check: each unit once in an answer; the sentence names the first unit that came twice or more. */
const expectOnceEach = (upis: readonly string[]) => {
  const seen = new Map<string, number>();
  for (const u of upis) seen.set(u, (seen.get(u) ?? 0) + 1);
  const twice = [...seen].find(([, n]) => n > 1);
  expect(twice, twice ? `unit ${twice[0]} returned ${twice[1]} times` : "").toBeUndefined();
};

const upisOf = (list: readonly FoundUnit[]): string[] =>
  list.flatMap((u) => (u.kind === "unit" ? [u.upi] : []));

/** Written before the code (E3): A's own code and the catalog's code of one unit, and a code in three towers. */
const OWN_12A = "12A-05";
const CATALOG_12A = "12A.05";
const NEAR_12A = "12A05X";
const THREE_TOWERS = "T3B-0909";

describe("goi y moi can mot lan", () => {
  it("a near code lists each unit once, even when A's own code and the catalog's code both reach it", async () => {
    const e = await addWorld("goi_y_mot_lan");
    const [u, t1, t2, t3] = [e.freeUnit(), e.freeUnit(), e.freeUnit(), e.freeUnit()];
    // The catalog writes the unit 12A.05; company A calls it 12A-05. Both are one keystroke from 12A05X.
    await e.o.query(
      `insert into catalog_aliases (object_key, kind, value, source, first_seen)
       values ($1, 'ma_goc', $2, 'THU', now())`,
      [u.unit_key, `op12b/${CATALOG_12A}`],
    );
    await e.o.query(
      `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)`,
      [e.w.A, u.unit_key, OWN_12A],
    );
    // One bare code under three projects: three towers (the sample catalog has none, so the fixture adds one).
    for (const [n, t] of [t1, t2, t3].entries())
      await e.o.query(
        `insert into catalog_aliases (object_key, kind, value, source, first_seen)
         values ($1, 'ma_goc', $2, 'THU', now())`,
        [t.unit_key, `op12b${n + 1}/${THREE_TOWERS}`],
      );

    const near = await e.find(NEAR_12A);
    expect(near.units).toEqual([]);
    const nearUpis = upisOf(near.near);
    expect(nearUpis).toContain(u.upi);
    expectOnceEach(nearUpis);
    expect(new Set(nearUpis).size).toBe(nearUpis.length);
    for (const n of near.near) expect(marksOf(n), `${n.code}: a unit marked`).toEqual([]);

    // The three-tower code: three different units, none chosen; one keystroke off, the same three, once each.
    const three = await e.find(THREE_TOWERS);
    expect(upisOf(three.units).sort()).toEqual([t1.upi, t2.upi, t3.upi].sort());
    for (const t of three.units) expect(marksOf(t), `${THREE_TOWERS}: a unit marked`).toEqual([]);
    const threeNear = await e.find(`${THREE_TOWERS}Q`);
    expect(upisOf(threeNear.near).sort()).toEqual([t1.upi, t2.upi, t3.upi].sort());
    expectOnceEach(upisOf(threeNear.near));
    // Control: the same check names a mark put on a unit of this very answer.
    expect(marksOf({ ...three.units[0]!, chosen: true })).toEqual(["chosen"]);

    // Positive control: the unit's exact code finds that unit, and only it.
    const exact = await e.find(OWN_12A);
    expect(upisOf(exact.units)).toEqual([u.upi]);
    expect(exact.near).toEqual([]);
  });

  it("break case: the near rule without the grouping by unit returns the unit twice, with the pinned sentence", async () => {
    const e = await addWorld("goi_y_mot_lan_pha");
    const u = e.freeUnit();
    await e.o.query(
      `insert into catalog_aliases (object_key, kind, value, source, first_seen)
       values ($1, 'ma_goc', $2, 'THU', now())`,
      [u.unit_key, `op12b/${CATALOG_12A}`],
    );
    await e.o.query(
      `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)`,
      [e.w.A, u.unit_key, OWN_12A],
    );
    // Positive control on the same fixture: the search answers the unit once.
    expectOnceEach(upisOf((await e.find(NEAR_12A)).near));
    // The codes A sees for that unit, run through the near rule one by one, with no grouping by unit.
    const codes = (
      await e.o.query<{ code: string }>(
        `select split_part(value, '/', 2) as code from catalog_aliases
          where object_key = $1 and kind = 'ma_goc' and retired_at is null
         union all
         select value from company_catalog_aliases where company_id = $2 and unit_key = $1 and kind = 'ma'`,
        [u.unit_key, e.w.A],
      )
    ).rows.map((r) => ({ code: r.code, upi: u.upi }));
    const ungrouped = nearCodes(NEAR_12A, codes).map((c) => c.upi);
    expect(() => expectOnceEach(ungrouped)).toThrow(`unit ${u.upi} returned 2 times`);
  });
});

/** The grid's eight columns in their default order, as the add row hands them to the paste (headers are the grid's). */
const GRID: PasteColumn[] = INVENTORY_FIELDS.map((field) => ({ field, header: `[${field}]` }));
/** One pasted row under the grid's columns: the code, and the price under the price column. */
const pasted = (code: string, price = "") => [code, "", "", "", price, "", "", ""];

describe("xem truoc dan", () => {
  it("a pasted block of seven rows: two added, one new pending unit, four blocked with their reasons; nothing written", async () => {
    const e = await addWorld("xem_truoc_dan");
    const [one, priced, listed, badPrice, t1, t2, t3] = Array.from({ length: 7 }, () =>
      e.freeUnit(),
    ) as [ReturnType<Env["freeUnit"]>, ...ReturnType<Env["freeUnit"]>[]];
    // A's own codes for four units: each names exactly one unit.
    const own = [
      [one, "P12B-01"],
      [priced, "P12B-02"],
      [listed, "P12B-05"],
      [badPrice!, "P12B-07"],
    ] as const;
    for (const [u, code] of own)
      await e.o.query(
        `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)`,
        [e.w.A, u!.unit_key, code],
      );
    for (const [n, t] of [t1!, t2!, t3!].entries())
      await e.o.query(
        `insert into catalog_aliases (object_key, kind, value, source, first_seen)
         values ($1, 'ma_goc', $2, 'THU', now())`,
        [t.unit_key, `op12b${n + 1}/${THREE_TOWERS}`],
      );
    const openId = (
      await e.o.query<{ id: string }>(
        `insert into listings (id, company_id, standard_status) values (gen_random_uuid(), $1, 'Active')
         returning id::text`,
        [e.w.A],
      )
    ).rows[0]!.id;
    await e.o.query(
      `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)`,
      [openId, e.w.A, listed!.upi],
    );

    // The block of E7, written before the code, and what each row must say.
    const TABLE: { row: string[]; verdict: PasteVerdict }[] = [
      { row: pasted("P12B-01"), verdict: { kind: "add" } },
      { row: pasted("P12B-02", "4,65 tỷ"), verdict: { kind: "add" } },
      { row: pasted("KHONG-CO-12B"), verdict: { kind: "pending" } },
      { row: pasted(THREE_TOWERS), verdict: { kind: "blocked", why: "many-units" } },
      { row: pasted("P12B-05"), verdict: { kind: "blocked", why: "already-listed" } },
      { row: pasted("P12B-01"), verdict: { kind: "blocked", why: "duplicate-unit" } },
      {
        row: pasted("P12B-07", "[giá viết sai]"),
        verdict: { kind: "blocked", why: "price-unread" },
      },
    ];
    expect(TABLE).toHaveLength(7);
    const before = await e.footprint();
    const plan = pasteTable(
      GRID,
      TABLE.map((t) => t.row),
    );
    const res = await e.preview(plan);
    expect(res.status).toBe(200);
    const verdicts = pasteVerdicts((await res.json()) as MarkedTable);
    expect(verdicts).toHaveLength(7);
    verdicts.forEach((v, i) => expect(v, `row ${i + 1}`).toEqual(TABLE[i]!.verdict));
    const tally = (k: PasteVerdict["kind"]) => verdicts.filter((v) => v.kind === k).length;
    expect([tally("add"), tally("pending"), tally("blocked")]).toEqual([2, 1, 4]);
    expect(await e.footprint()).toEqual(before);

    // The pinned check, and its break case: the unknown code counted with the rows that will be added.
    const expectPending = (v: readonly PasteVerdict[]) =>
      expect(v[2]!.kind, "unknown code row not marked as a new pending unit").toBe("pending");
    expectPending(verdicts);
    const counted = verdicts.map((v) => (v.kind === "pending" ? { kind: "add" as const } : v));
    expect(() => expectPending(counted)).toThrow(
      "unknown code row not marked as a new pending unit",
    );
  });
});

describe("xem truoc dan, san co mau trung dau cot", () => {
  const CODE = "P12B-MAU";
  /** What a file with the grid's own header row taught the company: it writes the tower, the area and the bedrooms. */
  const LEARNED: Record<string, { standard: string } | { skip: true }> = {
    "Listing.unitNumber": { standard: "Unit.unitNumber" },
    "Listing.buildingName": { standard: "Unit.buildingName" },
    "Listing.subdivisionName": { skip: true },
    "Listing.standardStatus": { standard: "Listing.standardStatus" },
    "Listing.listPrice": { standard: "Listing.listPrice" },
    "Unit.livingArea": { standard: "Unit.livingArea" },
    "Unit.bedroomsTotal": { standard: "Unit.bedroomsTotal" },
    "Listing.lastConfirmedAt": { skip: true },
  };
  const DROPPED = [
    "Listing.buildingName",
    "Listing.subdivisionName",
    "Unit.livingArea",
    "Unit.bedroomsTotal",
    "Listing.lastConfirmedAt",
  ].map((field) => `[${field}]`);

  it("a template learned from a file with the grid's header row answers a file import, never a paste (AC-6)", async () => {
    const e = await addWorld("xem_truoc_dan_mau");
    const u = e.freeUnit();
    await e.o.query(
      `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)`,
      [e.w.A, u.unit_key, CODE],
    );
    await e.o.query(
      `insert into company_import_templates (company_id, name, signature, columns) values ($1, $2, $3, $4::jsonb)`,
      [
        e.w.A,
        "Mẫu tệp chép từ Bảng hàng",
        templateSignature(GRID.map((c) => c.header)),
        JSON.stringify(GRID.map((c) => LEARNED[c.field])),
      ],
    );
    const plan = pasteTable(GRID, [[CODE, "[Toà khác]", "", "", "4,65 tỷ", "88", "3", ""]]);
    const read = async (choices: PastePlan["choices"]) => {
      const res = await e.preview({ ...plan, choices });
      expect(res.status).toBe(200);
      return (await res.json()) as MarkedTable;
    };

    // Control: the template is live and matches this header row — the same table sent as a file import, with no column
    // chosen, is answered by it and would write the tower, the area and the bedrooms.
    const asFile = await read(NO_CHOICES);
    expect(asFile.columns.map((c) => c.why)).toEqual(GRID.map(() => "template"));
    expect(skippedColumns(plan, asFile.columns).map((c) => c.header)).toEqual([
      "[Listing.subdivisionName]",
      "[Listing.lastConfirmedAt]",
    ]);

    // The paste: every column is answered by the choice the preview sent, so what the preview names as dropped is what
    // the server drops, and the row is still added.
    const asPaste = await read(plan.choices);
    expect(asPaste.columns.map((c) => c.why)).toEqual(GRID.map(() => "chosen"));
    const dropped = skippedColumns(plan, asPaste.columns);
    expect(dropped.map((c) => c.header)).toEqual(DROPPED);
    expect(dropped.find((c) => c.header === "[Unit.livingArea]")?.samples).toEqual(["88"]);
    expect(pasteVerdicts(asPaste)).toEqual([{ kind: "add" }]);

    // The pinned check, and its break case: the file import's answer read as the paste's names the written columns.
    const expectDropped = (marked: MarkedTable) =>
      expect(
        skippedColumns(plan, marked.columns).map((c) => c.header),
        "paste wrote a column its preview says it drops",
      ).toEqual(DROPPED);
    expectDropped(asPaste);
    expect(() => expectDropped(asFile)).toThrow("paste wrote a column its preview says it drops");
  });
});

describe("vai khong quyen", () => {
  const ONE_CODE = "P12B-VAI";

  it("a buyer agent and a company admin are refused both doors and write nothing; a list agent adds through both", async () => {
    const e = await addWorld("vai_khong_quyen");
    const [u, coded] = [e.freeUnit(), e.freeUnit()];
    await e.o.query(
      `insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', $3)`,
      [e.w.A, coded.unit_key, ONE_CODE],
    );
    const plan = pasteTable(GRID.slice(0, 1), [[ONE_CODE]]);
    for (const who of ["BA", "CA"] as const) {
      const before = await e.footprint();
      expect((await e.add({ unit: { upi: u.upi } }, who)).status, `${who} listings`).toBe(403);
      expect((await e.openImport(plan, who)).status, `${who} imports`).toBe(403);
      expect(await e.footprint()).toEqual(before);
    }
    // Positive control: the list agent passes both doors with the same two requests.
    expect((await e.add({ unit: { upi: u.upi } }, "LA")).status).toBe(201);
    expect((await e.openImport(plan, "LA")).status).toBe(201);
  });

  it("break case: a listings handler without its door check lets a buyer agent through, with the pinned sentence", async () => {
    const e = await addWorld("vai_khong_quyen_pha");
    const u = e.freeUnit();
    const DOOR = "POST /api/v1/listings";
    // The door asks an action every role holds instead of createListing.
    const open = createAddListingHandlers({
      door: (r) => e.door(r, "readCatalog"),
      withCompany,
    });
    const before = await e.footprint();
    const res = await open.add(
      req(`${ORIGIN}/api/v1/listings`, "POST", { unit: { upi: u.upi } }, await e.cookie("BA")),
    );
    const refused = async (status: number) => {
      expect(status, `role BuyerAgent wrote through ${DOOR}`).toBe(403);
      expect(await e.footprint(), `role BuyerAgent wrote through ${DOOR}`).toEqual(before);
    };
    await expect(refused(res.status)).rejects.toThrow(`role BuyerAgent wrote through ${DOOR}`);
    // Positive control on the same fixture: the real handler refuses the same request.
    const now = await e.footprint();
    const real = await e.add({ unit: { upi: e.freeUnit().upi } }, "BA");
    expect(real.status).toBe(403);
    expect(await e.footprint()).toEqual(now);
  });
});

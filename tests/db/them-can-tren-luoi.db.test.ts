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
}));

import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { sampleCatalog } from "@/modules/catalog";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingFrom } from "@/modules/listings/create";
import {
  checkDraft,
  chooseUnit,
  EMPTY_DRAFT,
  setText,
  type DraftState,
} from "@/modules/listings/ui/record-parts/draft-rules";
import { requestOf, type DraftRequest } from "@/modules/listings/ui/record-parts/draft-submit";
import { createUnitSearchHandlers, type UnitSearch } from "@/modules/listings/unit-search";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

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
  return { w, o, door, cookie, ask, find, add, count, priceOf, freeUnit };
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

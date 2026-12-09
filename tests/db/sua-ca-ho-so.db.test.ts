// VP10-4 (khuon-tao-moi-va-luat-truong) eval E6 in the database: one «Lưu» of the record in edit is one PATCH
// /api/v1/listings/[id] with a record change — price, unit values and details written together in one statement, the
// version raised by one — or nothing written: a part out of its rule, an old version, a listing of another company.
// Through the identity module's door, withCompany, under the API role, on this lane's Postgres. Company A holds the people
// of the permission-table world (LA, BA, TL, CA); Y is made a listing agent of B for the other-company case.
import { afterEach, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

// The catalog's server door is imported by the read; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3489";
const NOW = new Date("2026-12-04T03:00:00.000Z");

/** The record change one «Lưu» sends: a new price, one unit value, two details. */
const RECORD = {
  field: "record",
  listPrice: 3_250_000_000,
  unitAttributes: { livingArea: 72.5 },
  details: { legalStatus: "Sổ hồng", furnished: "Furnished" },
};

/** The columns the three parts write, and the version. */
const COLUMNS = `list_price::text, living_area::text, living_area_source, legal_status, furnished, version`;

async function apiWorld(suffix: string) {
  const w = await world(`sua_ca_ho_so_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-sua-ca-ho-so", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const h = createListingsHandlers({ door, withCompany, now: () => NOW });
  const send = (url: string, method: string, body: unknown, c?: string) =>
    new Request(url, {
      method,
      headers: { "content-type": "application/json", ...(c ? { cookie: c } : {}) },
      body: JSON.stringify(body),
    });
  const cookies = new Map<string, string>();
  const cookie = async (who: Person, company: string): Promise<string> => {
    const have = cookies.get(who + company);
    if (have) return have;
    const email = w.email[who];
    await auth.requestCode(send(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const otp = [...code.sent]
      .reverse()
      .find((m) => m.email === email)
      ?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      send(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const c = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        send(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, c),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    cookies.set(who + company, c);
    return c;
  };
  const patch = async (who: Person, id: string, body: unknown, company = w.A) =>
    h.change(
      send(`${ORIGIN}/api/v1/listings/${id}`, "PATCH", body, await cookie(who, company)),
      id,
    );
  /** One open listing of company A on its own catalog unit, with a price and no own values or details. */
  const listing = async (n: number) => {
    const upi = sampleCatalog().units[n]!.upi;
    const id = crypto.randomUUID();
    await w.db.owner.query(
      `insert into listings (id, company_id, standard_status, list_price)
       values ($1, $2, 'Incomplete', 3000000000)`,
      [id, w.A],
    );
    await w.db.owner.query(
      "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
      [id, w.A, upi],
    );
    return id;
  };
  const columns = async (id: string) =>
    (await w.db.owner.query(`select ${COLUMNS} from listings where id = $1`, [id])).rows[0];
  const version = async (id: string) => ((await columns(id)) as { version: number }).version;
  return { w, patch, listing, columns, version };
}

type ApiWorld = Awaited<ReturnType<typeof apiWorld>>;
type Patch = ApiWorld["patch"];

/**
 * What is wrong when a record change on an old version reaches the server through `patch`, as pinned messages; none when
 * it is right. The listing is saved once in between (a save from another tab), so the version the change names is old.
 */
async function staleFailures(e: ApiWorld, patch: Patch, id: string): Promise<string[]> {
  const out: string[] = [];
  const first = await e.patch("LA", id, {
    version: 1,
    change: { field: "listPrice", listPrice: 3_100_000_000 },
  });
  if (first.status !== 200) out.push(`the save in between answered ${first.status}`);
  const before = await e.columns(id);
  const res = await patch("LA", id, { version: 1, change: RECORD });
  const after = await e.columns(id);
  if (JSON.stringify(after) !== JSON.stringify(before)) out.push("stale record change was written");
  if (res.status !== 409) out.push(`stale record change answered ${res.status}, wants 409`);
  return out;
}

describe("sua-ca-ho-so (E6)", () => {
  it("sua-ca-ho-so: one PATCH with a record change writes price, unit value and details, version +1", async () => {
    const e = await apiWorld("ghi");
    const id = await e.listing(0);
    const res = await e.patch("LA", id, { version: 1, change: RECORD });
    expect(res.status).toBe(200);
    expect(await e.columns(id)).toEqual({
      list_price: "3250000000",
      living_area: "72.5",
      living_area_source: "Typed",
      legal_status: "Sổ hồng",
      furnished: "Furnished",
      version: 2,
    });
    const body = (await res.json()) as { listing: Record<string, unknown> };
    expect(body.listing).toMatchObject({
      version: 2,
      listPrice: 3_250_000_000,
      livingArea: 72.5,
      legalStatus: "Sổ hồng",
      furnished: "Furnished",
      lastConfirmedAt: NOW.toISOString(),
    });
  });

  it("sua-ca-ho-so: a unit value out of its rule writes no part, the version stays", async () => {
    const e = await apiWorld("sai");
    const id = await e.listing(0);
    const before = await e.columns(id);
    const res = await e.patch("LA", id, {
      version: 1,
      change: { ...RECORD, unitAttributes: { bedroomsTotal: -1 } },
    });
    expect(res.status).toBe(400);
    expect(((await res.json()) as { why: unknown }).why).toEqual({
      rule: "record",
      part: "unitAttributes",
      why: { rule: "attributes" },
    });
    expect(await e.columns(id)).toEqual(before);
  });

  it("sua-ca-ho-so: a record change on an old version is a conflict and writes nothing", async () => {
    const e = await apiWorld("cu");
    expect(await staleFailures(e, e.patch, await e.listing(0))).toEqual([]);
  });

  it("sua-ca-ho-so: break pair — a door that does not compare the version writes the stale change", async () => {
    const e = await apiWorld("cu_vo");
    // The break: the version the person edited is dropped and the current one sent, as a server that skipped the check.
    const noVersionCheck: Patch = async (who, id, body, company) =>
      e.patch(who, id, { ...(body as object), version: await e.version(id) }, company);
    expect(await staleFailures(e, noVersionCheck, await e.listing(0))).toEqual([
      "stale record change was written",
      "stale record change answered 200, wants 409",
    ]);
  });

  it("sua-ca-ho-so: the same listing id from another company is not found and writes nothing (SP-1)", async () => {
    const e = await apiWorld("san_khac");
    // Y becomes a listing agent of B, so the door opens and only the company's rows stand between Y and A's listing.
    await e.w.db.owner.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [e.w.B, e.w.id.Y],
    );
    const id = await e.listing(0);
    const before = await e.columns(id);
    const res = await e.patch("Y", id, { version: 1, change: RECORD }, e.w.B);
    expect(res.status).toBe(404);
    expect(await e.columns(id)).toEqual(before);
  });
});

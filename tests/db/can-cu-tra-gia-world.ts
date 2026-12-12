// Fixtures of row 14b's database tests (tests/db/can-cu-tra-gia.db.test.ts): signing in through the real door, the
// door itself, and the company's listings on catalog units of a building — including a twin building (same name,
// another key) and extra units, which the sample catalog does not have. Data only: [Tên], no real person.
import type { ActionName } from "@/modules/identity/permissions";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import { captureSender } from "@/modules/identity/sender";
import type { ListingFeeInclusion, ListingStandardStatus } from "@/generated/ontology";

import type { Person, World } from "./bang-quyen-world";

export const ORIGIN = "http://127.0.0.1:3489";

const code = captureSender();
const cookies = new Map<string, string>();

export const send = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

/** The session cookie of `who`, signed in to `company` through the real door, once per person and company. */
export async function cookie(w: World, who: Person, company: string = w.A): Promise<string> {
  const key = `${who}@${company}`;
  const have = cookies.get(key);
  if (have) return have;
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-gia-day", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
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
  cookies.set(key, c);
  return c;
}

/** The identity module's action door on the world's pool. */
export const doorOf = (w: World) => (r: Request, action: ActionName) =>
  openDoor(() => w.pool, tokenFrom(r), action);

export interface CatalogUnitRow {
  upi: string;
  building_key: string;
  bedrooms: number | null;
}

/** The catalog units of the building named `name`, by unit code. */
export async function unitsOf(w: World, name: string): Promise<CatalogUnitRow[]> {
  return (
    await w.db.owner.query(
      `select upi, building_key, bedrooms_total as bedrooms from catalog_units
        where building_name = $1 order by unit_number`,
      [name],
    )
  ).rows as CatalogUnitRow[];
}

let minted = 0;
/** A catalog key of `prefix` no sample key uses: 26 Crockford digits. */
const mint = (prefix: "bld" | "unt") => `${prefix}_${String(++minted).padStart(26, "0")}`;

/**
 * `count` more catalog units of `bedrooms` in the building `buildingKey` (or in a new building with the same name and
 * subdivision when `twin`); their UPIs. Loaded as the table owner, as a catalog import does.
 */
export async function addUnits(
  w: World,
  buildingKey: string,
  count: number,
  opts: { twin?: boolean; bedrooms?: number | null } = {},
): Promise<{ buildingKey: string; upis: string[] }> {
  const o = w.db.owner;
  const at = (
    await o.query(
      `select subdivision_key, building_name from catalog_buildings where building_key = $1`,
      [buildingKey],
    )
  ).rows[0] as { subdivision_key: string; building_name: string };
  let key = buildingKey;
  if (opts.twin) {
    key = mint("bld");
    await o.query(
      `insert into catalog_buildings (building_key, subdivision_key, building_name, upi) values ($1, $2, $3, $4)`,
      [key, at.subdivision_key, at.building_name, `TEST-BLD-${minted}`],
    );
  }
  const upis: string[] = [];
  for (let i = 0; i < count; i++) {
    const upi = `TEST-UPI-${minted}-${i}`;
    await o.query(
      `insert into catalog_units (unit_key, upi, subdivision_key, building_key, building_name, unit_number,
         bedrooms_total, property_type, property_sub_type)
       values ($1, $2, $3, $4, $5, $6, $7, 'Residential', 'Condominium')`,
      [
        mint("unt"),
        upi,
        at.subdivision_key,
        key,
        at.building_name,
        `T${minted}-${i}`,
        opts.bedrooms ?? null,
      ],
    );
    upis.push(upi);
  }
  return { buildingKey: key, upis };
}

export interface Offer {
  status?: ListingStandardStatus;
  listPrice?: number | null;
  feeInclusion?: ListingFeeInclusion | null;
  ownBedrooms?: number | null;
  keeper?: Person | null;
  company?: string;
}

/** One listing of `company` (A by default) on the catalog unit `upi`; its id. */
export async function offer(w: World, upi: string, o: Offer = {}): Promise<string> {
  const id = crypto.randomUUID();
  const status = o.status ?? "Active";
  const company = o.company ?? w.A;
  const keeper = o.keeper === undefined ? "LA" : o.keeper;
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, list_price, fee_inclusion, bedrooms_total,
       bedrooms_total_source, list_agent_user_id, list_agent_full_name, close_price, close_date, withdrawn_reason)
     values ($1, $2, $3, $4, $5, $6, case when $6::int is null then null else 'Typed' end, $7, $8,
       case when $3 = 'Closed' then 2900000000 end, case when $3 = 'Closed' then date '2026-12-01' end,
       case when $3 = 'Withdrawn' then 'owner_changed_mind' end)`,
    [
      id,
      company,
      status,
      o.listPrice === undefined ? 4_000_000_000 : o.listPrice,
      o.feeInclusion === undefined ? "Excluded" : o.feeInclusion,
      o.ownBedrooms ?? null,
      keeper ? w.id[keeper] : null,
      keeper ? "[Tên]" : null,
    ],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, $4)",
    [id, company, upi, ["Incomplete", "Active", "Pending", "Hold"].includes(status)],
  );
  return id;
}

// The test world of roadmap row 12 `them-can` on this lane's Postgres (tests/e2e-db/them-can.spec.ts): one company per
// test holding the sample inventory (tests/db/can-mau.ts) and one person per role it asks for, each signed in through the
// real sign-in page (dang-nhap-vai.ts). Fixtures are written as the database owner, the way tests/db/them-can.db.test.ts
// writes them; reads back are the owner's too («đọc lại bằng vai quản trị»). Test data only: `[Tên]`, example.test.
import {
  expect,
  type Browser,
  type BrowserContext,
  type Page,
  type TestInfo,
} from "@playwright/test";
import pg from "pg";

import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";

import { companyListingId, seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;

let pool: pg.Pool | null = null;

/** The owner's connection to this run's scratch database: fixtures and read-backs only. */
export function owner(): pg.Pool {
  pool ??= new pg.Pool({ connectionString: OWNER_URL, max: 3 });
  return pool;
}

export async function closeOwner(): Promise<void> {
  const p = pool;
  pool = null;
  await p?.end();
}

export async function rows<T>(text: string, values: unknown[] = []): Promise<T[]> {
  return (await owner().query(text, values)).rows as T[];
}

export interface Person {
  userId: string;
  email: string;
  name: string;
}

export interface World {
  companyId: string;
  name: string;
  people: Partial<Record<Role, Person>>;
  /** The id in this company of a sample listing (src/modules/listings/sample.ts). */
  idOf: (sampleId: string) => string;
  /** A tag unique to this test, for codes the test makes up. */
  stamp: string;
}

let worlds = 0;

/**
 * A company with the sample inventory and one person per role. The list agent, when asked for, keeps the listings the
 * sample gives «the person viewing».
 */
export async function makeWorld(
  info: TestInfo,
  tag: string,
  roles: readonly Role[],
): Promise<World> {
  worlds += 1;
  const stamp = `${tag}-${info.project.name}-${worlds}-${Date.now().toString(36)}`;
  const name = `[Sàn thử thêm căn ${stamp}]`;
  const companyId = (
    await rows<{ id: string }>("insert into companies (name) values ($1) returning id", [name])
  )[0]!.id;
  const people: Partial<Record<Role, Person>> = {};
  for (const role of roles) {
    const email = `them-can-${stamp}-${role.toLowerCase()}-${RUN}@example.test`;
    const personName = `[Tên] ${role} ${worlds}`;
    const userId = (
      await rows<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, personName],
      )
    )[0]!.id;
    await rows(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [companyId, userId, personName, [role]],
    );
    people[role] = { userId, email, name: personName };
  }
  const viewer = people.ListAgent;
  await seedSampleInventory(
    { query: (t, v) => owner().query(t, v ?? []) },
    companyId,
    viewer ? { id: viewer.userId, name: viewer.name } : undefined,
  );
  return { companyId, name, people, idOf: (s) => companyListingId(companyId, s), stamp };
}

/** A browser context of the project's size (or `size`), signed in as one role of the world, on a fresh page. */
export async function signedIn(
  browser: Browser,
  info: TestInfo,
  world: World,
  role: Role,
  opts: { size?: { width: number; height: number }; hasTouch?: boolean } = {},
): Promise<{ context: BrowserContext; page: Page }> {
  const viewport = opts.size ?? info.project.use.viewport ?? { width: 1440, height: 900 };
  const context = await browser.newContext({
    viewport,
    ...(opts.hasTouch ? { hasTouch: true, isMobile: true } : {}),
  });
  const page = await context.newPage();
  await signInWithCode(page, world.people[role]!.email);
  return { context, page };
}

/** Opens Bảng hàng (or a record of it) and waits until the region and the page are hydrated. */
export async function openInventory(page: Page, query = ""): Promise<void> {
  await page.goto(`/inventory${query}`);
  await regionReady(page);
  await pageReady(page);
  // The dev server's own indicator sits at the bottom right, over the record's foot; a production build has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

/** One unit of the shared catalog, as the catalog holds it. */
export interface CatalogUnit {
  upi: string;
  unitKey: string;
  /** The bare original code (the part of the alias after «<project>/»). */
  code: string;
  unitNumber: string;
  buildingName: string;
  floor: string | null;
  livingArea: string | null;
  propertySubType: string;
  subdivisionName: string;
}

/**
 * Catalog units the company has never listed, whose bare original code names one unit only (so the search finds
 * exactly that unit). `skip` passes over units an earlier call of the same test took.
 */
export async function freeUnits(world: World, count: number, skip = 0): Promise<CatalogUnit[]> {
  const found = await rows<CatalogUnit>(
    `select u.upi, u.unit_key as "unitKey", split_part(a.value, '/', 2) as code, u.unit_number as "unitNumber",
            u.building_name as "buildingName", u.floor, u.living_area::text as "livingArea",
            u.property_sub_type as "propertySubType", p.name as "subdivisionName"
       from catalog_units u
       join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
       join catalog_nodes p on p.slug = u.subdivision_key
      where not exists (select 1 from listing_units lu where lu.upi = u.upi and lu.company_id = $1)
        and (select count(*) from catalog_aliases b
              where b.kind = 'ma_goc' and split_part(b.value, '/', 2) = split_part(a.value, '/', 2)) = 1
        and u.floor is not null and u.living_area is not null
      order by u.unit_key offset $2 limit $3`,
    [world.companyId, skip, count],
  );
  expect(found, "free catalog units").toHaveLength(count);
  return found;
}

/** A catalog unit by its upi, as the catalog holds it. */
export async function catalogUnit(upi: string): Promise<CatalogUnit> {
  return (
    await rows<CatalogUnit>(
      `select u.upi, u.unit_key as "unitKey", split_part(a.value, '/', 2) as code, u.unit_number as "unitNumber",
              u.building_name as "buildingName", u.floor, u.living_area::text as "livingArea",
              u.property_sub_type as "propertySubType", p.name as "subdivisionName"
         from catalog_units u
         join catalog_aliases a on a.object_key = u.unit_key and a.kind = 'ma_goc'
         join catalog_nodes p on p.slug = u.subdivision_key
        where u.upi = $1 limit 1`,
      [upi],
    )
  )[0]!;
}

/**
 * One bare code under three projects (the catalog's way of «a code in three towers»: one original code is one unit per
 * project), like tests/db/them-can.db.test.ts. The code is made up per test, so no other test meets it.
 */
export async function threeTowers(world: World, code: string, skip = 0): Promise<CatalogUnit[]> {
  const picked = await rows<{ unit_key: string; upi: string }>(
    `select distinct on (u.building_key) u.unit_key, u.upi
       from catalog_units u
      where not exists (select 1 from listing_units lu where lu.upi = u.upi and lu.company_id = $1)
      order by u.building_key, u.unit_key offset $2 limit 3`,
    [world.companyId, skip],
  );
  expect(picked, "three towers").toHaveLength(3);
  for (const [n, u] of picked.entries())
    await rows(
      `insert into catalog_aliases (object_key, kind, value, source, first_seen)
       values ($1, 'ma_goc', $2, 'THU', now())`,
      [u.unit_key, `tc-${world.stamp}-op${n + 1}/${code}`],
    );
  return Promise.all(picked.map((u) => catalogUnit(u.upi)));
}

/** A pending unit of the company, written as the owner. */
export async function pendingUnit(
  world: World,
  code: string,
  building?: string,
  unit?: string,
): Promise<string> {
  return (
    await rows<{ id: string }>(
      `insert into company_pending_units (company_id, raw_code, building_text, unit_text)
       values ($1, $2, $3, $4) returning id::text`,
      [world.companyId, code, building ?? null, unit ?? null],
    )
  )[0]!.id;
}

/** An open listing on a catalog unit or a pending unit, written as the owner. */
export async function openListing(
  world: World,
  on: { upi: string } | { pendingUnitId: string },
  price: number | null = null,
): Promise<string> {
  const id = (
    await rows<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', $2, $3, $4) returning id::text`,
      [
        world.companyId,
        price,
        world.people.ListAgent?.userId ?? null,
        world.people.ListAgent?.name ?? null,
      ],
    )
  )[0]!.id;
  if ("upi" in on)
    await rows(
      `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)`,
      [id, world.companyId, on.upi],
    );
  else
    await rows(
      `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)`,
      [id, world.companyId, on.pendingUnitId],
    );
  return id;
}

/** The values a closed listing carries that a new one may take back (AC-12). */
export interface ClosedValues {
  status: "Closed" | "Withdrawn";
  at: string;
  price: number;
  legal: string;
  furnished: "Furnished" | "Partially" | "Unfurnished";
  financing: string;
  occupant: "Owner" | "Tenant" | "Vacant";
  custom: Record<string, string>;
  area: number;
}

/** A closed listing written as the owner, like tests/db/them-can.db.test.ts writes it. */
export async function closedListing(
  world: World,
  on: { upi: string } | { pendingUnitId: string },
  v: ClosedValues,
): Promise<string> {
  const id = (
    await rows<{ id: string }>(
      `insert into listings (id, company_id, standard_status, list_price, close_price, close_date, withdrawn_reason,
         legal_status, furnished, financing, occupant_type, custom_fields, living_area, living_area_source,
         created_at, updated_at)
       values (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, 'Typed', $13, $13)
       returning id::text`,
      [
        world.companyId,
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
  )[0]!.id;
  if ("upi" in on)
    await rows(
      `insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, false)`,
      [id, world.companyId, on.upi],
    );
  else
    await rows(
      `insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)`,
      [id, world.companyId, on.pendingUnitId],
    );
  return id;
}

export async function listingCount(world: World): Promise<number> {
  return Number(
    (
      await rows<{ n: string }>("select count(*) as n from listings where company_id = $1", [
        world.companyId,
      ])
    )[0]!.n,
  );
}

/** The listings the company has that were not there in `before` (ids), newest first. */
export async function newListings(world: World, before: readonly string[]): Promise<string[]> {
  return (
    await rows<{ id: string }>(
      "select id::text from listings where company_id = $1 and id <> all($2::uuid[]) order by created_at desc",
      [world.companyId, [...before]],
    )
  ).map((r) => r.id);
}

export async function listingIds(world: World): Promise<string[]> {
  return (
    await rows<{ id: string }>("select id::text from listings where company_id = $1", [
      world.companyId,
    ])
  ).map((r) => r.id);
}

/** What a listing holds, read back as the owner: the columns the value matrix names. */
export interface ListingRead {
  standard_status: string;
  list_price: string | null;
  list_agent_user_id: string | null;
  list_agent_full_name: string | null;
  import_run_id: string | null;
  legal_status: string | null;
  furnished: string | null;
  financing: string | null;
  occupant_type: string | null;
  custom_fields: Record<string, unknown>;
  living_area: string | null;
  unit_upi: string | null;
  unit_open: boolean | null;
  pending_unit_id: string | null;
  pending_open: boolean | null;
  raw_code: string | null;
  building_text: string | null;
  unit_text: string | null;
}

export async function readListing(id: string): Promise<ListingRead> {
  return (
    await rows<ListingRead>(
      `select l.standard_status, l.list_price::text, l.list_agent_user_id::text, l.list_agent_full_name,
              l.import_run_id::text, l.legal_status, l.furnished, l.financing, l.occupant_type, l.custom_fields,
              l.living_area::text, lu.upi as unit_upi, lu.open as unit_open,
              lp.pending_unit_id::text as pending_unit_id, lp.open as pending_open,
              p.raw_code, p.building_text, p.unit_text
         from listings l
         left join listing_units lu on lu.listing_id = l.id and lu.open
         left join listing_pending_units lp on lp.listing_id = l.id
         left join company_pending_units p on p.id = lp.pending_unit_id
        where l.id = $1`,
      [id],
    )
  )[0]!;
}

export const WORDS = {
  create: label("CreateListing"),
  save: label("SaveListing"),
  newListing: label("NewListing"),
  draftBadge: label("DraftBadge"),
  discardQuestion: label("DiscardDraftQuestion"),
  discard: label("DiscardDraft"),
  near: label("IsThisTheUnit"),
  listingsOfUnit: label("ListingsOfUnit"),
  pending: label("PendingUnit"),
  listAgent: label("ListAgent"),
  incomplete: label("StatusIncomplete"),
} as const;

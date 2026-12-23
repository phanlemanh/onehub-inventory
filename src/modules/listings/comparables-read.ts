// Reading the comparables of one listing (row 14b, can-cu-tra-gia, AC-2, AC-3): GET /api/v1/listings/{id}/comparables
// answers the company's own listings in the same building — the same catalog building key, never the same building name —
// with their net to seller worked out as the inventory's NetToSeller column does, and which of them compare by the one rule
// of comparables.ts. Read with viewListings, through the door, under the API role and withCompany: another company's
// listings never come back (SP-1), and another company's or an unknown id answers 404. No market data, no sold prices.
import { z } from "zod";

import { readFeeSchedule } from "@/modules/company-config/server";
import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import type { ListingFeeInclusion, ListingStandardStatus } from "../../generated/ontology";

import {
  bedroomsOf,
  comparableNet,
  pickComparables,
  type ComparableCandidate,
  type ComparablesView,
  type ComparableView,
} from "./comparables";

export type { ComparablesView, ComparableView };

export interface ComparablesDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (client: DbClient) => Promise<T>,
  ): Promise<T>;
}

export interface ComparablesHandlers {
  read(req: Request, id: string): Promise<Response>;
}

const STATUS: Record<DoorError | "not-found", number> = {
  unauthenticated: 401,
  forbidden: 403,
  "not-found": 404,
  "server-error": 500,
};
const error = (code: DoorError | "not-found") =>
  Response.json({ error: code }, { status: STATUS[code] });

interface Row {
  id: string;
  unit_number: string | null;
  living_area: string | null;
  list_price: string | null;
  fee_inclusion: ListingFeeInclusion | null;
  standard_status: ListingStandardStatus;
  own_bedrooms: number | null;
  catalog_bedrooms: number | null;
  price_set_at: Date | null;
  /** Only of the listing asked about: its catalog unit, also one a waiting unit was matched with, stands in no row. */
  no_row?: boolean;
  building_key: string | null;
  building_name: string | null;
}

// A listing with its catalog unit; a listing on a pending unit has no building key and compares with nothing, and
// neither does one on a catalog unit in no row (row DT-9), which the view names so the tab can say why. A listing whose
// waiting unit was matched stays on that unit: it is in no row when the catalog says so and its file named no building.
const COLUMNS = `
  l.id::text as id, cu.unit_number, coalesce(l.living_area, cu.living_area)::text as living_area,
  l.list_price::text as list_price, l.fee_inclusion, l.standard_status, l.bedrooms_total as own_bedrooms,
  cu.bedrooms_total as catalog_bedrooms, l.price_set_at, cu.building_key, cu.building_name`;
const SUBJECT = `
  select ${COLUMNS},
         case when cu.upi is not null then cu.building_key is null
              else mu.upi is not null and mu.building_key is null and p.building_text is null end as no_row
    from listings l
    left join listing_units lu on lu.listing_id = l.id
    left join catalog_units cu on cu.upi = lu.upi
    left join listing_pending_units lp on lp.listing_id = l.id and lp.moved_at is null
    left join company_pending_units p on p.id = lp.pending_unit_id
    left join catalog_units mu on mu.unit_key = p.unit_key
   where l.id = $1`;
// Every listing of the company on a unit of the same building key; which of them compare is comparables.ts's rule.
const SAME_BUILDING = `
  select ${COLUMNS}
    from listings l
    join listing_units lu on lu.listing_id = l.id
    join catalog_units cu on cu.upi = lu.upi
   where cu.building_key = $1`;

const num = (v: string | null) => (v === null ? null : Number(v));

/** The comparables of `id` in the caller's transaction; null when the company has no such listing. */
export async function readComparables(c: DbClient, id: string): Promise<ComparablesView | null> {
  const subject = (await c.query(SUBJECT, [id])).rows[0] as Row | undefined;
  if (!subject) return null;
  const schedule = await readFeeSchedule((fn) => fn(c));
  // Without versions, the items in force for every price, as the inventory's column does (withFees).
  const versions = schedule.versions ?? [
    { id: null, validFrom: null, items: schedule.items, changedByName: null },
  ];
  // The database holds no lease kind yet: every listing is a sale, as the inventory reads it.
  const netOf = (r: Row) =>
    comparableNet(
      {
        listPrice: num(r.list_price),
        feeInclusion: r.fee_inclusion,
        priceSetAt: r.price_set_at ? new Date(r.price_set_at).toISOString() : null,
      },
      versions,
      "sale",
    );
  const self = {
    listingId: subject.id,
    ownBedrooms: subject.own_bedrooms,
    catalogBedrooms: subject.catalog_bedrooms,
  };
  const others =
    subject.building_key === null
      ? []
      : ((await c.query(SAME_BUILDING, [subject.building_key])).rows as Row[]);
  const candidates = others.map((r): ComparableCandidate => ({
    listingId: r.id,
    unitCode: r.unit_number ?? "",
    livingArea: num(r.living_area),
    listPrice: num(r.list_price),
    feeInclusion: r.fee_inclusion,
    transaction: "sale",
    status: r.standard_status,
    ownBedrooms: r.own_bedrooms,
    catalogBedrooms: r.catalog_bedrooms,
    net: netOf(r),
  }));
  const { scope, items } = pickComparables(self, candidates);
  return {
    subjectNet: netOf(subject),
    scope,
    buildingName: subject.building_name,
    ...(subject.no_row ? { noRow: true as const } : {}),
    bedrooms: bedroomsOf(self),
    items: items.map(
      ({ listingId, unitCode, livingArea, listPrice, feeInclusion, net, status }) => ({
        listingId,
        unitCode,
        livingArea,
        listPrice,
        feeInclusion,
        net,
        status,
      }),
    ),
  };
}

export function createComparablesHandlers(deps: ComparablesDeps): ComparablesHandlers {
  return {
    async read(req, id) {
      try {
        if (!z.uuid().safeParse(id).success) return error("not-found");
        const door = await deps.door(req, "viewListings");
        if (typeof door === "string") return error(door);
        const body = await deps.withCompany(door.pool, door.ctx, (c) => readComparables(c, id));
        if (body === null) return error("not-found");
        return Response.json(body, { headers: { "cache-control": "no-store" } });
      } catch (err) {
        console.error("[can-so] lỗi máy chủ:", err instanceof Error ? err.message : "không rõ");
        return error("server-error");
      }
    },
  };
}

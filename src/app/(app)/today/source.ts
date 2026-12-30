import "server-only";

// The one source of Today (row 14, hom-nay), on the inventory's own source (inventory-source.ts): with a database, the
// signed-in list agent's own list read through the listings module's door; without one, on a development machine only,
// the sample company of inventorySource(), where ?role= stands in for a role through standInRole() and the units «you
// keep» are the sample's own (sampleKeeperOf). Real data and the sample never stand side by side.
import type { Role } from "@/generated/ontology";
import type { SampleOwnerSeed } from "@/modules/contacts/ui";
import { allowedScope } from "@/modules/identity";
import { currentSession, databaseConfigured } from "@/modules/identity/server";
import {
  TODAY_ROLE,
  hasToday,
  reminderMarksOf,
  todayQueue,
  vnDay,
  type InventoryData,
  type TodayData,
} from "@/modules/listings";
import { sampleAsks, type AsksView, type ZaloPeople } from "@/modules/messaging";
import { myAsks, myZaloPeople } from "@/modules/messaging/server";
import { myToday, type MyToday } from "@/modules/listings/server";
import { QUERY_WORD } from "@/modules/listings/ui";

import { inventorySource, sourceKind, standInRole } from "../inventory-source";
import { listedOn } from "../list-units";
import { samplePeople } from "../zalo-people";

/** The person the sample company's «viewer» stands for: the keeper of its own units. */
const SAMPLE_VIEWER = "[MAU]-viewer";

/** Today of the sample company, as of `now`: the units sampleKeeperOf gives the viewer, kept by that one person. */
export function sampleToday(data: InventoryData, now: Date): TodayData {
  const current = data.current.map((l) =>
    data.keepers[l.id]?.kind === "viewer" ? { ...l, listAgentKey: SAMPLE_VIEWER } : l,
  );
  // DT-3: the sample has no event log and no calls, so every reminder counts from the day the unit entered (Hỏi-2).
  const marks = new Map(current.map((l) => [l.id, reminderMarksOf(l, [], [])] as const));
  return { queue: todayQueue(current, new Set([SAMPLE_VIEWER]), vnDay(now), { marks }) };
}

/** What Today's page is given: the read of MyToday, or, on the sample only, a list still on its way. */
export type TodaySource = MyToday | { kind: "loading" };

/**
 * The states ?state= opens on the sample company (row 14, E9; as the inventory's ?state= of row 10): the waiting frame, a
 * list with nothing left to call, a read that failed. Never with a database or in production.
 */
const SAMPLE_STATES = ["loading", "empty", "error"] as const;
type SampleState = (typeof SAMPLE_STATES)[number];

const isSampleState = (v: string | undefined): v is SampleState =>
  (SAMPLE_STATES as readonly string[]).includes(v ?? "");

function sampleSource(
  data: InventoryData,
  roles: readonly Role[],
  state: string | undefined,
): TodaySource {
  if (!hasToday(roles)) return { kind: "not-list-agent" };
  const forced = isSampleState(state) ? state : null;
  if (forced === "loading") return { kind: "loading" };
  if (forced === "error") return { kind: "unreadable" };
  const { queue } = sampleToday(data, new Date());
  if (forced === "empty")
    return { kind: "ready", data: { queue: { held: queue.held, due: 0, items: [] } } };
  return { kind: "ready", data: { queue } };
}

/**
 * Where «Gọi» reads and reveals the owners (row 13's door, AC-7): the real door with a database; on the sample company the
 * sample door, seeded as the inventory seeds it, so the sample's owners are the same on both screens.
 */
export type TodayOwners = { live: true } | { live: false; sample: SampleOwnerSeed };

/** Today of this render, and on the sample the roles ?role= stands in for (null with a database: the session's own). */
export interface TodayRead {
  source: TodaySource;
  standIn: readonly Role[] | null;
  owners: TodayOwners | null;
  /** Row ZL-5: on the sample company with ?zalo= alone, which has no messages of its own; null when it could not be read. */
  asks?: AsksView | null;
  /** The brokerage as its own members read it, for the question to an owner. */
  company?: string;
  /** Rows ZL-4 and ZL-3: the owners this person may look up on the network, in the record of a unit as on the inventory. */
  people?: ZaloPeople | null;
}

function sampleOwners(data: InventoryData): TodayOwners {
  return {
    live: false,
    sample: {
      companyId: data.current[0]?.companyId ?? "",
      listingIds: data.current.map((l) => l.id),
      mine: data.current.filter((l) => data.keepers[l.id]?.kind === "viewer").map((l) => l.id),
    },
  };
}

/** ?zalo= on the sample (row ZL-5), as on the inventory and the contacts: the questions to the owners of what is on the page. */
const askingOn = ({ queue }: TodayData, state: string | undefined) =>
  sampleAsks(
    state,
    [...queue.items, ...(queue.reminders?.items ?? [])].map(({ listing }) => listing.id),
  );

type Query = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * Whether this page has a record to open: of a unit on its list, or of the one its address names. Without one nobody is looked
 * up from here, and the channel is left alone: the rule is that of readAsks (src/modules/messaging/ask-store.ts).
 */
const opensRecord = ({ queue }: TodayData, query: Query): boolean =>
  listedOn(queue).length > 0 || first(query[QUERY_WORD.record]) !== undefined;

/**
 * Today of this render. On the sample company only, ?role= stands in for the session's role (a list agent when absent,
 * so a development machine opens on the list) and ?state= opens one state; both are ignored with a database.
 */
export async function todaySource(query: Query): Promise<TodayRead> {
  const kind = sourceKind({
    database: databaseConfigured(),
    production: process.env.NODE_ENV === "production",
  });
  if (kind === "none") return { source: { kind: "unreadable" }, standIn: null, owners: null };
  if (kind === "database") {
    const source = await myToday();
    if (source.kind !== "ready") return { source, standIn: null, owners: { live: true } };
    const [session, asks, people] = await Promise.all([
      currentSession(),
      myAsks(),
      opensRecord(source.data, query) ? myZaloPeople() : null,
    ]);
    const company = session?.company?.name ?? "";
    return { source, standIn: null, owners: { live: true }, asks, company, people };
  }
  const inventory = await inventorySource();
  if (inventory.kind !== "ready")
    return { source: { kind: "unreadable" }, standIn: null, owners: null };
  const role = standInRole(inventory, first(query.role), process.env.NODE_ENV);
  const roles: readonly Role[] = role ? [role] : [TODAY_ROLE];
  const source = sampleSource(inventory.data, roles, first(query.state));
  const asks = source.kind === "ready" ? askingOn(source.data, first(query.zalo)) : null;
  const looksUp = allowedScope(roles, "findOwnerOnZalo");
  return {
    ...{ source, standIn: roles, owners: sampleOwners(inventory.data) },
    ...(looksUp && { people: samplePeople(inventory.data, first(query.zalo), looksUp) }),
    ...(asks && { asks, company: "[Tên sàn]" }),
  };
}

import "server-only";

// The records a list opens beside itself (row hom-nay-dung-khung-chung): those of its units, and of the one its page's address
// names, read from the company's inventory as the inventory page reads them, under the same rights. A unit that left the
// list keeps its record while the address names it, so a record in use never closes because the list moved on. A unit of
// the list that this reading lacks opens too: what the list holds of it is enough to record a call on, and its record says
// that the rest was not read.
import type { ConceptCode } from "@/generated/labels";
import type { Listing, Role } from "@/generated/ontology";
import { myFeeSchedule } from "@/modules/company-config/server";
import { allowedScope, type Scope } from "@/modules/identity";
import { currentSession } from "@/modules/identity/server";
import { keeperOf, OPEN_STATUSES, type InventoryData, type TodayQueue } from "@/modules/listings";
import type { ListRecordUnits } from "@/modules/listings/ui";
import { tabOwner } from "@/modules/messaging";
import { sentListingIds } from "@/modules/sharing/server";

import { withFees } from "./inventory-fees";
import { inventorySource } from "./inventory-source";
import { recordsOf, rowsOf } from "./inventory-view";
import {
  ASK_WORDS,
  EDIT_LABELS,
  headersFor,
  noActivateOf,
  RECORD_LABELS,
  recordWords,
} from "./record-words";

/** The listings Today shows, in its two frames. */
export const listedOn = (queue: TodayQueue): Listing[] =>
  [...queue.items, ...(queue.reminders?.items ?? [])].map((item) => item.listing);

/** Whether the company still has this listing for this person: one per unit is on the inventory, the others in its record. */
const isReadable = (data: InventoryData, id: string): boolean =>
  [...data.current, ...data.earlier].some((l) => l.id === id);

const NOTHING: InventoryData = {
  current: [],
  earlier: [],
  listingUnits: [],
  units: [],
  keepers: {},
};

/** The inventory with these listings it lacks: each a unit of its own, which says of itself what its listing says. */
function withListed(
  data: InventoryData,
  lacking: readonly Listing[],
  viewer: string,
): InventoryData {
  const ids = new Set(lacking.map((l) => l.id));
  return {
    ...data,
    current: [...data.current, ...lacking],
    earlier: data.earlier.filter((l) => !ids.has(l.id)),
    listingUnits: [
      ...data.listingUnits.filter((x) => !ids.has(x.listingId)),
      ...lacking.map((l) => ({ listingId: l.id, upi: l.id })),
    ],
    units: [
      ...data.units,
      ...lacking.map(({ id, unitNumber, buildingName, subdivisionName }) => ({
        upi: id,
        unitNumber: unitNumber ?? "",
        ...(buildingName ? { buildingName } : {}),
        ...(subdivisionName ? { subdivisionName } : {}),
      })),
    ],
    keepers: {
      ...data.keepers,
      ...Object.fromEntries(lacking.map((l) => [l.id, keeperOf(l, viewer)])),
    },
  };
}

/** What the record frame needs of a list's units, and nothing of the others. Pure: the page reads fees and sends. */
export function unitsOf(
  /** The company's inventory; null where it could not be read. */
  read: InventoryData | null,
  listed: readonly Listing[],
  given: {
    /** Who this is read for, and in which brokerage; empty where that could not be read. */
    owner: string;
    /** The same person's key, as a listing names who keeps it. */
    viewer: string;
    /** The listing the page's address names. */
    named?: string | undefined;
    overrides: Partial<Record<ConceptCode, string>>;
    fees: Awaited<ReturnType<typeof myFeeSchedule>>;
    sent: readonly string[];
    activate: Scope | null;
    live: boolean;
    now: Date;
  },
): ListRecordUnits {
  const { overrides, fees, live, named } = given;
  const onInventory = new Set(read?.current.map((l) => l.id));
  const lacking = listed.filter((l) => !onInventory.has(l.id));
  const data = withListed(read ?? NOTHING, lacking, given.viewer);
  const only = opened(listed, named);
  const listings = data.current.filter((l) => only.has(l.id));
  const records = Object.fromEntries(
    Object.entries(recordsOf(data, given.now, only)).map(([id, record]) => [
      id,
      onInventory.has(id) ? record : { ...record, unread: true as const },
    ]),
  );
  const shown = listingIdsIn(records);
  return {
    owner: given.owner,
    ...(read && named !== undefined && !isReadable(data, named) ? { gone: named } : {}),
    rows: withFees(
      rowsOf({ ...data, current: listings }),
      listings,
      fees?.items ?? null,
      fees?.versions,
    ),
    listings,
    headers: headersFor({ overrides }),
    fullRecord: {
      records,
      labels: RECORD_LABELS,
      words: recordWords(overrides),
      keepers: Object.fromEntries(
        Object.entries(data.keepers).filter(([id]) => shown.includes(id) || only.has(id)),
      ),
      sent: given.sent,
    },
    editLabels: EDIT_LABELS,
    askWords: ASK_WORDS,
    live,
    noActivate: noActivateOf({ current: listings, keepers: data.keepers }, given.activate),
  };
}

/** The listings a page may open: its list's, and the one its address names. */
const opened = (listed: readonly Listing[], named: string | undefined): ReadonlySet<string> =>
  new Set([...listed.map((l) => l.id), ...(named ? [named] : [])]);

/** Every listing a record may turn to: the unit's earlier ones too. */
const listingIdsIn = (records: ListRecordUnits["fullRecord"]["records"]): string[] =>
  Object.values(records).flatMap((record) => record.listings.map((l) => l.id));

/** The units a list can open. `standIn`: the roles of the sample company, null with a database. */
export async function listUnits(
  listed: readonly Listing[],
  named: string | undefined,
  overrides: Partial<Record<ConceptCode, string>>,
  standIn: readonly Role[] | null,
): Promise<ListRecordUnits> {
  const source = await inventorySource();
  const read = source.kind === "ready" ? source.data : null;
  // The sample company is always read: what could not be read is a company's own.
  const live = source.kind !== "ready" || source.live;
  const now = new Date();
  const [fees, sent, session] = await Promise.all([
    read ? myFeeSchedule() : null,
    read ? sentListingIds(listingIdsIn(recordsOf(read, now, opened(listed, named)))) : [],
    live ? currentSession() : null,
  ]);
  return unitsOf(read, listed, {
    owner: session?.company ? tabOwner(session.userId, session.company.id) : "",
    viewer: session?.userId ?? "",
    named,
    overrides,
    fees,
    sent,
    activate: standIn ? "company" : allowedScope(session?.roles ?? [], "activateListing"),
    live,
    now,
  });
}

/**
 * The open units this person keeps (row ZL-6), whose records take a call beside a conversation: an owner's reply is offered
 * only to who keeps the unit. Read with the page and not at the press, so nothing has to be fetched under a message half
 * written; one that came to them since opens all the same, on what the reply says of it.
 */
export async function keptUnits(
  named: string | undefined,
  overrides: Partial<Record<ConceptCode, string>>,
  standIn: readonly Role[] | null,
): Promise<ListRecordUnits> {
  const source = await inventorySource();
  const { current, keepers } = source.kind === "ready" ? source.data : NOTHING;
  const kept = current.filter(
    (l) => keepers[l.id]?.kind === "viewer" && OPEN_STATUSES.includes(l.standardStatus),
  );
  return listUnits(kept, named, overrides, standIn);
}

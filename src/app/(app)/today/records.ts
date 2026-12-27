import "server-only";

// The records Today opens beside its list (row hom-nay-dung-khung-chung): those of the units on the page, and of the one its address
// names, read from the company's inventory as the inventory page reads them, under the same rights. A unit that left the
// list keeps its record while the address names it, so a record in use never closes because the list moved on.
import type { ConceptCode } from "@/generated/labels";
import type { Role } from "@/generated/ontology";
import { myFeeSchedule } from "@/modules/company-config/server";
import { allowedScope, type Scope } from "@/modules/identity";
import { currentSession } from "@/modules/identity/server";
import type { InventoryData, TodayQueue } from "@/modules/listings";
import type { ListRecordUnits } from "@/modules/listings/ui";
import { tabOwner } from "@/modules/messaging";
import { sentListingIds } from "@/modules/sharing/server";

import { withFees } from "../inventory-fees";
import { inventorySource } from "../inventory-source";
import { recordsOf, rowsOf } from "../inventory-view";
import {
  ASK_WORDS,
  EDIT_LABELS,
  headersFor,
  noActivateOf,
  RECORD_LABELS,
  recordWords,
} from "../record-words";

/** The listings Today may open: its two frames', and the one the address names. */
export function opensOn(queue: TodayQueue, named: string | undefined): ReadonlySet<string> {
  const listed = [...queue.items, ...(queue.reminders?.items ?? [])].map((i) => i.listing.id);
  return new Set(named ? [...listed, named] : listed);
}

/** Whether the company still has this listing for this person: one per unit is on the inventory, the others in its record. */
const isReadable = (data: InventoryData, id: string): boolean =>
  [...data.current, ...data.earlier].some((l) => l.id === id);

/** What the record frame needs of those listings, and nothing of the others. Pure: the page reads fees and sends. */
export function unitsOf(
  data: InventoryData,
  only: ReadonlySet<string>,
  given: {
    /** Who this is read for, and in which brokerage. */
    owner: string;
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
  const listings = data.current.filter((l) => only.has(l.id));
  const records = recordsOf(data, given.now, only);
  const shown = listingIdsIn(records);
  return {
    owner: given.owner,
    ...(named !== undefined && !isReadable(data, named) ? { gone: named } : {}),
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

/** Every listing a record may turn to: the unit's earlier ones too. */
const listingIdsIn = (records: ListRecordUnits["fullRecord"]["records"]): string[] =>
  Object.values(records).flatMap((record) => record.listings.map((l) => l.id));

/**
 * The units Today can open, or none where the inventory cannot be read: its rows then work as before, without a record.
 * `standIn`: the roles of the sample company, null with a database.
 */
export async function todayUnits(
  queue: TodayQueue,
  named: string | undefined,
  overrides: Partial<Record<ConceptCode, string>>,
  standIn: readonly Role[] | null,
): Promise<ListRecordUnits | undefined> {
  const source = await inventorySource();
  if (source.kind !== "ready") return undefined;
  const { data, live } = source;
  const only = opensOn(queue, named);
  const now = new Date();
  const [fees, sent, session] = await Promise.all([
    myFeeSchedule(),
    sentListingIds(listingIdsIn(recordsOf(data, now, only))),
    live ? currentSession() : null,
  ]);
  const activate = standIn ? "company" : allowedScope(session?.roles ?? [], "activateListing");
  const owner = session?.company ? tabOwner(session.userId, session.company.id) : "";
  return unitsOf(data, only, { overrides, fees, sent, activate, live, now, owner, named });
}

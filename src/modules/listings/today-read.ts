import type { DbClient } from "../identity/server";

import { readInventory } from "./inventory-read";
import { todayQueue, vnDay, type TodayQueue } from "./today-queue";

// Row 14 (hom-nay): the read behind Today. It runs on a client already inside withCompany, and the holder set is always
// the one viewer it is given: no parameter from the browser reaches it (AC-2).

/** What Today shows: the list and the two counts, from the one rule. */
export interface TodayData {
  queue: TodayQueue;
}

/** Reads the viewer's own phone reveals of today for these listings: listing id → ISO instant of the latest one. */
export type RevealsReader = (
  c: DbClient,
  listingIds: readonly string[],
) => Promise<ReadonlyMap<string, string>>;

/** No reveals: the reader until the contacts module gives one (row 14, Task 11). */
export const noReveals: RevealsReader = async () => new Map();

/** The viewer's Today on a client inside withCompany, as of `now`. */
export async function readToday(
  c: DbClient,
  viewerId: string,
  now: Date,
  revealsOf: RevealsReader = noReveals,
): Promise<TodayData> {
  const { current } = await readInventory(c, viewerId);
  const holders = new Set([viewerId]);
  const mine = current.filter((l) => l.listAgentKey === viewerId).map((l) => l.id);
  const reveals = mine.length > 0 ? await revealsOf(c, mine) : new Map<string, string>();
  return { queue: todayQueue(current, holders, vnDay(now), { reveals }) };
}

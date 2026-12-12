// Row 14 (hom-nay): the Today list after one call result is saved, worked out again by the list's own rule
// (`todayQueue`), so the list and the fresh-stock line never count by a second definition (AC-12).
import type { Listing } from "@/generated/ontology";
import { todayQueue, type TodayQueue } from "@/modules/listings";

/**
 * The queue once `saved` replaced its listing. M is counted again by the rule. N is a sum over listings and the page holds
 * only the due ones, so the rule itself says what the saved listing adds to N before and after the save: the three
 * deposit-or-sold ways leave «Active» and drop out of N, with no second definition here. Phone reveal marks stay.
 */
export function afterSave(queue: TodayQueue, saved: Listing, today: string): TodayQueue {
  const before = queue.items.find((i) => i.listing.id === saved.id);
  if (!before) return queue;
  const listings = queue.items.map((i) => (i.listing.id === saved.id ? saved : i.listing));
  const holders = new Set(
    queue.items.flatMap((i) => (i.listing.listAgentKey ? [i.listing.listAgentKey] : [])),
  );
  const reveals = new Map(
    queue.items.flatMap((i) => (i.revealedAt ? [[i.listing.id, i.revealedAt] as const] : [])),
  );
  const next = todayQueue(listings, holders, today, { reveals });
  const keptBefore = todayQueue([before.listing], holders, today).held;
  const keptAfter = todayQueue([saved], holders, today).held;
  return { ...next, held: queue.held - keptBefore + keptAfter };
}

/**
 * The queue once the viewer revealed an owner's number from Today (AC-11, phone): the card takes the mark «Đã mở số hôm
 * nay» at `at` and is sorted again by the list's own rule, so it moves below every card not yet revealed. N and M stay.
 */
export function afterReveal(
  queue: TodayQueue,
  listingId: string,
  at: string,
  today: string,
): TodayQueue {
  if (!queue.items.some((i) => i.listing.id === listingId)) return queue;
  const holders = new Set(
    queue.items.flatMap((i) => (i.listing.listAgentKey ? [i.listing.listAgentKey] : [])),
  );
  const reveals = new Map([
    ...queue.items.flatMap((i) => (i.revealedAt ? [[i.listing.id, i.revealedAt] as const] : [])),
    [listingId, at] as const,
  ]);
  const next = todayQueue(
    queue.items.map((i) => i.listing),
    holders,
    today,
    { reveals },
  );
  return { ...next, held: queue.held };
}

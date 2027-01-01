// Row 14 (hom-nay): the Today list after one call result is saved, worked out again by the list's own rule
// (`todayQueue`), so the list and the fresh-stock line never count by a second definition (AC-12).
import type { Listing, OwnerCallOutcome } from "@/generated/ontology";
import {
  revealReminder,
  todayQueue,
  type TodayItem,
  type TodayQueue,
  type TodayReminder,
} from "@/modules/listings";

const reminds = (queue: TodayQueue, id: string) =>
  queue.reminders?.items.some((i) => i.listing.id === id) ?? false;

/**
 * The queue once a call is saved, by the rule of the frame its unit stands in: the frames share one result list, and each keeps
 * its own reason to call. A call nobody answered leaves the unit where it is in both.
 */
export function afterCall(
  queue: TodayQueue,
  { listing, outcome }: { listing: Listing; outcome: OwnerCallOutcome },
  today: string,
): TodayQueue {
  return reminds(queue, listing.id)
    ? afterReminderCall(queue, listing, outcome !== "NoAnswer", today)
    : afterSave(queue, listing, today);
}

/**
 * The row the person goes on with once a call about `id` is saved: its own while the unit stays, else the one that took its place in
 * its frame, else the first of the other frame; null when nothing is left to call. `drawn`: the order the screen shows a frame in.
 */
export function rowAfter(
  before: TodayQueue,
  after: TodayQueue,
  id: string,
  drawn: (items: readonly (TodayItem | TodayReminder)[]) => readonly { listing: Listing }[],
): string | null {
  const reminder = reminds(before, id);
  const ids = (queue: TodayQueue, own: boolean) =>
    drawn(own === reminder ? (queue.reminders?.items ?? []) : queue.items).map((i) => i.listing.id);
  const left = ids(after, true);
  if (left.includes(id)) return id;
  const at = ids(before, true).indexOf(id);
  return left[Math.min(at, left.length - 1)] ?? ids(after, false)[0] ?? null;
}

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
  return withReminders(
    { ...next, held: queue.held - keptBefore + keptAfter },
    enteredFrame(queue, saved),
  );
}

/** DT-3: the frame kept across a row-14 update; absent when the queue had none, so row 14's results stay as they were. */
function withReminders(next: TodayQueue, reminders: TodayQueue["reminders"]): TodayQueue {
  return reminders ? { ...next, reminders } : next;
}

/**
 * DT-3: a unit saved from «Gọi chỉnh giá» into Pending or Hold is kept by the frame from today on: its clock starts now,
 * so it counts as asked and is not due.
 */
function enteredFrame(queue: TodayQueue, saved: Listing): TodayQueue["reminders"] {
  const frame = queue.reminders;
  if (!frame) return frame;
  const entered = saved.standardStatus === "Pending" || saved.standardStatus === "Hold";
  return entered ? { ...frame, kept: frame.kept + 1, asked: frame.asked + 1 } : frame;
}

/**
 * DT-3: the queue once a call result was saved from the reminder frame. A call someone answered takes the unit out of
 * the frame, its clock starting again from that call (AC-4); a NoAnswer call leaves it where it is (AC-5, Hỏi-3). A unit
 * that came back to «Active» is put through the list's own rule, so it enters «Gọi chỉnh giá» and N and M move only as
 * that rule says (AC-12 of row 14). The frame's measure moves in the same save (AC-9).
 */
export function afterReminderCall(
  queue: TodayQueue,
  saved: Listing,
  answered: boolean,
  today: string,
): TodayQueue {
  const frame = queue.reminders;
  const before = frame?.items.find((i) => i.listing.id === saved.id);
  if (!frame || !before) return queue;
  if (!answered)
    return {
      ...queue,
      reminders: {
        ...frame,
        items: frame.items.map((i) => (i.listing.id === saved.id ? { ...i, listing: saved } : i)),
      },
    };
  const stillKept = saved.standardStatus === "Pending" || saved.standardStatus === "Hold";
  const reminders = {
    items: frame.items.filter((i) => i.listing.id !== saved.id),
    kept: frame.kept - (stillKept ? 0 : 1),
    asked: frame.asked + (stillKept ? 1 : 0),
  };
  if (saved.standardStatus !== "Active") return { ...queue, reminders };
  const holders = new Set(
    [...queue.items, before].flatMap((i) =>
      i.listing.listAgentKey ? [i.listing.listAgentKey] : [],
    ),
  );
  const reveals = new Map(
    [...queue.items, before].flatMap((i) =>
      i.revealedAt ? [[i.listing.id, i.revealedAt] as const] : [],
    ),
  );
  const next = todayQueue([...queue.items.map((i) => i.listing), saved], holders, today, {
    reveals,
  });
  const added = todayQueue([saved], holders, today).held;
  return { ...next, held: queue.held + added, reminders };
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
  const frame = queue.reminders;
  if (frame?.items.some((i) => i.listing.id === listingId))
    return { ...queue, reminders: revealReminder(frame, listingId, at) };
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
  return withReminders({ ...next, held: queue.held }, frame);
}

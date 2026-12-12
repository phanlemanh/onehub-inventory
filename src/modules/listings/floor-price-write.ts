// Writing the floor the owner named in a call (row 14b, can-cu-tra-gia, AC-6): right after the call, in the same
// transaction as the listing's change, its events and the call, through contacts' one writer of owner_floor_prices. The
// stated day is the call's day on the Vietnam calendar (Hỏi-8), from the moment the database gave the call — never the
// machine's time zone. A floor changes no value of the listing, no version and no history line.
import { recordFloorPrice } from "@/modules/contacts/server";

import type { Queryable } from "./create";
import type { RecordedCall } from "./owner-calls";
import { vnDay } from "./today-queue";

export async function writeFloorPrice(
  c: Queryable,
  input: { listingId: string; call: RecordedCall; netAmount: number },
): Promise<void> {
  await recordFloorPrice(c, {
    listingId: input.listingId,
    ownerCallId: input.call.id,
    netAmount: input.netAmount,
    statedOn: vnDay(input.call.calledAt),
  });
}

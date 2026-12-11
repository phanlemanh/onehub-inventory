// The one writer of a listing's calls to the owner (row 14a, OwnerCall, migration 034): one call, written in the
// caller's transaction — the same one as the listing's change and its events — so a refused, failed or rolled-back save
// leaves no call. The company, the person and their roles at this moment come from the session the door set
// (app.current_company_id(), app.user_id, app.member_roles()); the database checks again that this person is a list
// agent who keeps the listing.
import type { OwnerCallOutcome } from "../../generated/ontology";

import type { Queryable } from "./create";

/** Write one call for `listingId` in the caller's transaction. */
export async function recordOwnerCall(
  c: Queryable,
  listingId: string,
  call: { outcome: OwnerCallOutcome; note: string | null },
): Promise<void> {
  await c.query(
    `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles)
     values (app.current_company_id(), $1, $2, $3, current_setting('app.user_id')::uuid, app.member_roles())`,
    [listingId, call.outcome, call.note],
  );
}

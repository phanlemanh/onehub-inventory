// One press of «Lưu» is one call (row mot-lan-luu-mot-dong, OwnerCall rule one-press-one-call, migration 089). The page
// names each press with a code of its own and sends the same code again when the answer never came. The code alone is not
// what the table keeps: the key is a hash of it with the person, the listing and all the call said, so the same code under
// another person, on another listing or with other words is another call and finds nothing. Read in the caller's
// transaction, once the listing is locked: a press sent twice at once waits there and finds the first.
import { createHash } from "node:crypto";

import type { OwnerCallOutcome } from "../../generated/ontology";

import type { Queryable } from "./create";
import { CALL_RETRY_MINUTES, callContent } from "./owner-call";
import type { CallChange } from "./save-door";

/** The key the table keeps for `press`: 64 hex digits. */
export const requestKeyOf = (
  press: string,
  userId: string,
  listingId: string,
  change: CallChange,
): string =>
  createHash("sha256")
    .update(JSON.stringify([press, userId, listingId, callContent(change)]))
    .digest("hex");

const savedAt = (rows: unknown[]): { calledAt: string } | null => {
  const row = rows[0] as { called_at: Date | string } | undefined;
  return row ? { calledAt: new Date(row.called_at).toISOString() } : null;
};

/** The call this very press saved, or null. */
export async function savedByPress(
  c: Queryable,
  key: string,
): Promise<{ calledAt: string } | null> {
  return savedAt(
    (await c.query("select called_at from owner_calls where request_key = $1", [key])).rows,
  );
}

/**
 * The last phone call of the signed-in person on `listingId` with this outcome and note, saved in the last minutes, or null.
 * What was read in a message of the owner (row ZL-6) is no call the person may be making again.
 */
export async function callLikeIt(
  c: Queryable,
  listingId: string,
  call: { outcome: OwnerCallOutcome; note: string | null },
): Promise<{ calledAt: string } | null> {
  return savedAt(
    (
      await c.query(
        `select called_at from owner_calls
          where listing_id = $1 and caller_user_id = current_setting('app.user_id')::uuid
            and source = 'Call' and outcome = $2 and note is not distinct from $3
            and called_at >= now() - make_interval(mins => $4)
          order by called_at desc limit 1`,
        [listingId, call.outcome, call.note, CALL_RETRY_MINUTES],
      )
    ).rows,
  );
}

/**
 * Whether every change of `listingId` after version `from`, up to `to`, is a phone call of the signed-in person. Then nobody
 * else changed it: the page only never heard the answer of its own call. A message recorded meanwhile (row ZL-6) is a change
 * this page never sent.
 */
export async function movedByOwnCalls(
  c: Queryable,
  listingId: string,
  from: number,
  to: number,
): Promise<boolean> {
  if (to <= from) return false;
  const { rows } = await c.query(
    `select count(distinct left_version)::int as own from owner_calls
      where listing_id = $1 and caller_user_id = current_setting('app.user_id')::uuid and source = 'Call'
        and left_version > $2 and left_version <= $3`,
    [listingId, from, to],
  );
  return (rows[0] as { own: number }).own === to - from;
}

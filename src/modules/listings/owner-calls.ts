// The one writer of a listing's calls to the owner (row 14a, OwnerCall, migration 034): one call, written in the
// caller's transaction — the same one as the listing's change and its events — so a refused, failed or rolled-back save
// leaves no call. The company, the person and their roles at this moment come from the session the door set
// (app.current_company_id(), app.user_id, app.member_roles()); the database checks again that this person is a list
// agent who keeps the listing. And the one reader of them (row 14a, AC-3, AC-7, Hỏi-5): the note comes back only to whom
// may see the owner's phone for that listing — the same rule as the owner's row (migration 022) — decided in the SQL, so
// a person without that permission never receives it, not even hidden.
import type { OwnerCallOutcome } from "../../generated/ontology";

import type { OwnerCallSource } from "./owner-call";

import type { Queryable } from "./create";

/** The call just written: its id and the moment the database gave it (row 14b: a floor said in it takes its day). */
export interface RecordedCall {
  id: string;
  calledAt: string;
}

/** Write one call for `listingId` in the caller's transaction: a phone call, unless the source says otherwise (row ZL-6). */
export async function recordOwnerCall(
  c: Queryable,
  listingId: string,
  /**
   * `source`: where it was heard, a phone call unless said (row ZL-6). `requestKey`: the key of the press that saves it
   * (owner-call-once.ts); absent, the call names no press. `leftVersion`: the version the listing stands at with it;
   * absent, the call is only noted, or was read in the owner's message.
   */
  call: {
    outcome: OwnerCallOutcome;
    note: string | null;
    source?: OwnerCallSource;
    requestKey?: string | undefined;
    leftVersion?: number;
  },
): Promise<RecordedCall> {
  const { rows } = await c.query(
    `insert into owner_calls (company_id, listing_id, outcome, note, source, caller_user_id, caller_roles, request_key,
                              left_version)
     values (app.current_company_id(), $1, $2, $3, $4, current_setting('app.user_id')::uuid, app.member_roles(), $5, $6)
     returning id::text as id, called_at`,
    [
      listingId,
      call.outcome,
      call.note,
      call.source ?? "Call",
      call.requestKey ?? null,
      call.leftVersion ?? null,
    ],
  );
  const row = rows[0] as { id: string; called_at: Date | string };
  return { id: row.id, calledAt: new Date(row.called_at).toISOString() };
}

/** One call as read, before the history numbers its listing. */
export interface OwnerCallRead {
  outcome: OwnerCallOutcome;
  /** On the phone, or read in a message the owner wrote (row ZL-6). */
  source: OwnerCallSource;
  /** Null when there is none, or when the reader may not see the owner's phone for this listing. */
  note: string | null;
  actorRoles: string[];
  /** The person reading made it: the line says «Bạn». */
  isMe: boolean;
  calledAt: string;
  listingId: string;
}

/** The calls of `listingIds`, newest first, at most `limit`, read in the caller's transaction. */
export async function readOwnerCalls(
  c: Queryable,
  listingIds: readonly string[],
  limit: number,
): Promise<OwnerCallRead[]> {
  const { rows } = await c.query(
    `select listing_id::text, outcome, source, caller_roles, called_at,
            caller_user_id::text = current_setting('app.user_id', true) as is_me,
            case when app.allowed('viewOwnerPhone') = 'company'
                   or (app.allowed('viewOwnerPhone') = 'own' and app.listing_kept_by_me(listing_id))
                 then note end as note
       from owner_calls where listing_id = any($1::uuid[])
      order by called_at desc, id desc
      limit $2`,
    [listingIds, limit],
  );
  return (
    rows as {
      listing_id: string;
      outcome: OwnerCallOutcome;
      source: OwnerCallSource;
      caller_roles: string[];
      called_at: Date;
      is_me: boolean;
      note: string | null;
    }[]
  ).map((r) => ({
    outcome: r.outcome,
    source: r.source,
    note: r.note,
    actorRoles: r.caller_roles,
    isMe: r.is_me,
    calledAt: new Date(r.called_at).toISOString(),
    listingId: r.listing_id,
  }));
}

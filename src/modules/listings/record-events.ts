// The one writer of a listing's history (row 3c, decision 0057): the events eventsOf decided, written in the caller's
// transaction — the same one as the change — so a refused, failed or rolled-back change leaves no event. The person and
// their roles at this moment come from the session the door set (app.user_id, app.member_roles()); never a name.
import type { Queryable } from "./create";
import type { ListingEventDraft } from "./events";

/** Write `drafts` for one listing in the caller's transaction; nothing when there is none. */
export async function recordListingEvents(
  c: Queryable,
  listingId: string,
  drafts: readonly ListingEventDraft[],
): Promise<void> {
  if (drafts.length === 0) return;
  const { rows } = await c.query("select app.member_roles() as roles");
  const roles = ((rows[0] as { roles: string[] | null } | undefined)?.roles ?? []) as string[];
  for (const d of drafts)
    await c.query(
      `insert into listing_events (company_id, listing_id, kind, change, actor_user_id, actor_roles)
       values (app.current_company_id(), $1, $2, $3::jsonb, current_setting('app.user_id', true)::uuid, $4)`,
      [listingId, d.kind, JSON.stringify(d.change), roles],
    );
}

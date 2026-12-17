// Row 18b (sua-go-xoa-du-lieu, AC-7, Hỏi-5): which of some listings were sent to a customer in a link. The unit record
// hides the remove-unit item (RemoveListing) on them; the page asks here and hands the answer to the listings module, which never reads this
// module's tables (sharing depends on listings, not the other way). Only the links the viewer may read count: the row
// rules of share_link_listing (migration 029) give a team lead the whole company and an agent their own links. A unit
// another person sent still reads as not sent here, so app.remove_listing refuses it on the server (409 blocked shared).
import type { DbClient } from "@/modules/identity/server";

/** The listing ids among `ids` that are in a link of the session's company, as the session may read the links. */
export async function readSentListingIds(
  client: DbClient,
  ids: readonly string[],
): Promise<string[]> {
  if (ids.length === 0) return [];
  const { rows } = await client.query(
    `select distinct listing_id from share_link_listing
      where company_id = app.current_company_id() and listing_id = any ($1::uuid[])`,
    [ids],
  );
  return (rows as { listing_id: string }[]).map((r) => r.listing_id);
}

// The one writer and the one reader of the owner's floor prices (row 14b, OwnerFloorPrice, migration 036). No other file
// names the table. The writer runs in the caller's transaction — the save of an owner call (src/modules/listings) — so a
// refused or rolled-back save leaves no floor; the person and company come from the session the door set, and the
// database checks again that this person is a list agent who keeps the listing. The reader returns rows only to whom may
// see the owner's phone for that listing: the table's row rule decides it, so a forgotten filter still returns nothing.

/** The part of a database client both modules' transactions offer. */
export interface Queryable {
  query(text: string, params?: unknown[]): Promise<{ rows: unknown[]; rowCount: number | null }>;
}

/** One floor as read: the net to the seller in đồng and the day the owner said it (YYYY-MM-DD, Vietnam calendar). */
export interface FloorPriceView {
  netAmount: number;
  statedOn: string;
}

/** The newest floor and the two said before it: what the So giá tab shows. */
export const FLOOR_READ_LIMIT = 3;

/** Add one floor for `listingId`, said in the call `ownerCallId`, in the caller's transaction. */
export async function recordFloorPrice(
  c: Queryable,
  row: { listingId: string; ownerCallId: string; netAmount: number; statedOn: string },
): Promise<void> {
  await c.query(
    `insert into owner_floor_prices (company_id, listing_id, owner_call_id, net_amount, stated_on, recorded_by)
     values (app.current_company_id(), $1, $2, $3, $4::date, current_setting('app.user_id')::uuid)`,
    [row.listingId, row.ownerCallId, row.netAmount, row.statedOn],
  );
}

/** The floors of `listingId` the session may read, newest first. */
export async function readFloorPrices(
  c: Queryable,
  listingId: string,
  limit: number = FLOOR_READ_LIMIT,
): Promise<FloorPriceView[]> {
  const { rows } = await c.query(
    `select net_amount::text as net_amount, to_char(stated_on, 'YYYY-MM-DD') as stated_on
       from owner_floor_prices
      where listing_id = $1
      order by stated_on desc, recorded_at desc, id desc
      limit $2`,
    [listingId, limit],
  );
  return (rows as { net_amount: string; stated_on: string }[]).map((r) => ({
    netAmount: Number(r.net_amount),
    statedOn: r.stated_on,
  }));
}

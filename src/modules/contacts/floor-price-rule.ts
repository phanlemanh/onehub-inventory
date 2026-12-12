// The one range of an owner's floor price (row 14b, OwnerFloorPrice, AC-6): a whole number of đồng, net to seller, from
// 1 million to 1,000 billion. The request (listings-http.ts), the field of the call mode and the table's check
// (migration 036) hold the same two numbers.

/** The lowest floor a person may record: 1 million đồng. */
export const FLOOR_PRICE_MIN = 1_000_000;
/** The highest floor a person may record: 1,000 billion đồng. */
export const FLOOR_PRICE_MAX = 1_000_000_000_000;

/** Whether `value` is a floor the table takes. */
export const floorInRange = (value: number): boolean =>
  Number.isInteger(value) && value >= FLOOR_PRICE_MIN && value <= FLOOR_PRICE_MAX;

/** One floor as read: the net to the seller in đồng and the day the owner said it (YYYY-MM-DD, Vietnam calendar). */
export interface FloorPriceView {
  netAmount: number;
  statedOn: string;
}

/**
 * The code a sample unit shows on the inventory (row BH-2, AC-1): the sample catalog gives every unit an original code
 * («S1.01-0501»), so the column, the record and every place that reads the listing's unit show that code, never the bare
 * number the sample listing carries. Worked out from the sample catalog the database was seeded from — not from the
 * reader under test — so a test that compares the screen with it still fails when the reader shows the bare number.
 */
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";
import { sampleUnits, unitCode } from "../../src/modules/catalog";

const DATA = sampleInventoryData();
const UNIT_BY_UPI = new Map(sampleUnits().map((u) => [u.upi, u]));
const UPI_BY_LISTING = new Map(DATA.listingUnits.map((x) => [x.listingId, x.upi]));

/** The code the sample listing `sampleListingId` shows, e.g. «S1.01-0501». Throws for a listing the sample does not have. */
export function sampleCodeOf(sampleListingId: string): string {
  const upi = UPI_BY_LISTING.get(sampleListingId);
  const unit = upi ? UNIT_BY_UPI.get(upi) : undefined;
  if (!unit) throw new Error(`no sample unit for listing ${sampleListingId}`);
  return unitCode(unit);
}

/** The code a sample catalog unit shows, by its UPI. Throws for a UPI the sample catalog does not have. */
export function sampleCodeOfUpi(upi: string): string {
  const unit = UNIT_BY_UPI.get(upi);
  if (!unit) throw new Error(`no sample unit ${upi}`);
  return unitCode(unit);
}

/** Every code the sample listings show, in the sample's order. */
export function sampleCodes(): string[] {
  return DATA.current.map((l) => sampleCodeOf(l.id));
}

/** The codes the sample listings of one building show, sorted: the cards a pick of that building should list. */
export function sampleCodesIn(buildingName: string): string[] {
  return DATA.current
    .filter((l) => UNIT_BY_UPI.get(UPI_BY_LISTING.get(l.id) ?? "")?.buildingName === buildingName)
    .map((l) => sampleCodeOf(l.id))
    .sort();
}

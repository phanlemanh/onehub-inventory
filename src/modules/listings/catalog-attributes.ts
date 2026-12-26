// What the catalog says of each listing's unit (row 3h), read out of the company's inventory. A file of its own, pure:
// the inventory page, the call mode and the card of a unit (row ZL-7) hand the same five values to the redaction rule.
import type { InventoryData } from "./inventory-data";
import type { CatalogAttributes } from "./unit-attributes";

/** What the catalog says of the five unit attributes of each listing's unit (row 3h); none for a pending unit. */
export function catalogAttributesOf(data: InventoryData): Record<string, CatalogAttributes> {
  const unitByUpi = new Map(data.units.map((u) => [u.upi, u]));
  const out: Record<string, CatalogAttributes> = {};
  for (const x of data.listingUnits) {
    const u = unitByUpi.get(x.upi);
    if (!u) continue;
    out[x.listingId] = {
      livingArea: u.livingArea ?? null,
      floor: u.floor ?? null,
      bedroomsTotal: u.bedroomsTotal ?? null,
      directionFaces: u.directionFaces ?? null,
      propertySubType: u.propertySubType ?? null,
    };
  }
  return out;
}

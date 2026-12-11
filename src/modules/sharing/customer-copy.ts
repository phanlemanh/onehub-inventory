// The one door of the copy and share path (roadmap row 16a, AC-10): it takes the ticked units, drops every unit that
// may not go with the write door's own rule, and only then builds what a customer reads through the redaction rule.
// Screens call this door, never the redaction rule bare. Measured in tests/chep-cho-khach-cua-chep.test.ts.
import type { Listing } from "@/generated/ontology";
import type { CatalogAttributes } from "@/modules/listings";

import { notSendableWhy } from "./pick";
import { publicUnit, publicUnitText, type FloorBands, type PublicWords } from "./public-unit";

export type CustomerCopy = { id: string; copyText: string };

/**
 * The public text of each unit that may go, in the order given. `catalog` holds, by listing id, what the catalog says
 * of the listing's unit; a listing without its own value of one of the five takes the catalog's, as the grid does.
 */
export function customerCopies(
  listings: readonly Listing[],
  words: PublicWords,
  catalog: Readonly<Record<string, CatalogAttributes>> = {},
  bands: FloorBands = 3,
): CustomerCopy[] {
  return listings
    .filter((l) => notSendableWhy(l) === null)
    .map((l) => ({
      id: l.id,
      copyText: publicUnitText(publicUnit(l, catalog[l.id], bands), words),
    }));
}

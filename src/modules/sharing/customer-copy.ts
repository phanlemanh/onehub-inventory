// The one door of the copy and share path (roadmap row 16a, AC-10): it takes the ticked units, drops every unit that
// may not go with the write door's own rule, and only then builds what a customer reads through the redaction rule.
// Screens call this door, never the redaction rule bare. Measured in tests/chep-cho-khach-cua-chep.test.ts.
import type { Listing } from "@/generated/ontology";
import type { CatalogAttributes } from "@/modules/listings";

import { notSendableWhy } from "./pick";
import { publicParts, publicUnitText, type PublicUnitField, type PublicWords } from "./public-unit";

/**
 * `heldBack`: the fields left out of the text since they carry a way to reach somebody, for the sender to be told. Names
 * of fields alone, never what stood in them, and absent when nothing was left out.
 */
export type CustomerCopy = {
  id: string;
  copyText: string;
  heldBack?: readonly PublicUnitField[];
};

/**
 * The public text of each unit that may go, in the order given. `catalog` holds, by listing id, what the catalog says
 * of the listing's unit; a listing without its own value of one of the five takes the catalog's, as the grid does.
 */
export function customerCopies(
  listings: readonly Listing[],
  words: PublicWords,
  catalog: Readonly<Record<string, CatalogAttributes>> = {},
): CustomerCopy[] {
  const leftOut = new Map<Listing, { heldBack: readonly PublicUnitField[] }>();
  // Each unit is read once: what was left out of it is noted as its public part is taken, so `copyText` stands before the
  // spread of `leftOut` below. The signed test of the copy (tests/do-dau-ra-trang-khach.test.ts) pins the line of `copyText`.
  const publicUnit = (l: Listing, own: CatalogAttributes | undefined) => {
    const { unit, heldBack } = publicParts(l, own);
    if (heldBack.length > 0) leftOut.set(l, { heldBack });
    return unit;
  };
  return listings
    .filter((l) => notSendableWhy(l) === null)
    .map((l) => ({
      id: l.id,
      copyText: publicUnitText(publicUnit(l, catalog[l.id]), words),
      ...leftOut.get(l),
    }));
}

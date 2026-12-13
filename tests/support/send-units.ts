// Row 16a, round 3 t9: tests of the «Gửi cho khách» panel are fed what the page's door builds (inventorySendInput,
// through the copy door and the redaction rule), never strings typed in the panel's own shape. `ruleText` is the rule's
// text for a listing, computed apart from the page, so a page that stops building from the rule turns the tests red.
import { inventorySendInput } from "@/app/(app)/inventory-send-input";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import type { GridRow } from "@/components/candidate/data-region";
import type { Listing } from "@/generated/ontology";
import { publicUnit, publicUnitText } from "@/modules/sharing";
import type { InventorySendProps } from "@/modules/sharing/ui";

/** A listing that may go unless `more` says otherwise: active and ready to list, in a placeholder building. */
export function sendListing(
  id: string,
  unitNumber: string,
  buildingName: string,
  more: Record<string, unknown> = {},
): Listing {
  return {
    id,
    unitNumber,
    buildingName,
    subdivisionName: "[Dự án]",
    propertySubType: "Condominium",
    standardStatus: "Active",
    legalStatus: "[Sổ]",
    occupantType: "[Chủ ở]",
    listPrice: 3_200_000_000,
    ...more,
  } as unknown as Listing;
}

/** What the page hands the panel for these listings, each row as the grid gives it (a sale). */
export function pageSend(
  listings: readonly Listing[],
): Pick<InventorySendProps, "units" | "notSendable"> {
  const rows = listings.map(
    (l) =>
      ({
        id: l.id,
        transaction: "sale",
        "Listing.unitNumber": l.unitNumber,
        "Listing.buildingName": l.buildingName,
      }) as unknown as GridRow,
  );
  const { units, notSendable } = inventorySendInput(listings, rows);
  return { units, notSendable };
}

/** The redaction rule's text for a listing, with the page's words. */
export function ruleText(listing: Listing): string {
  return publicUnitText(publicUnit(listing), PUBLIC_UNIT_WORDS);
}

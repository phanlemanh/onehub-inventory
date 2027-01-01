// What «Gửi cho khách» on Inventory needs from the page (roadmap rows 16 and 16a): each unit as the copy panel lists it
// with its public text, and which ticked units cannot go and why, in the label table's words («đang giao dịch»). Built on
// the server, so the client gets plain words only.
import type { GridRow } from "@/components/candidate/data-region";
import type { Listing } from "@/generated/ontology";
import type { CatalogAttributes } from "@/modules/listings";
import { statusLabel } from "@/lib/format";
import { label } from "@/modules/company-config";
import { customerCopies, notSendableWhy } from "@/modules/sharing";
import type { InventorySendProps } from "@/modules/sharing/ui";

import { PUBLIC_UNIT_WORDS } from "./public-unit-words";

const lower = (word: string) => word.toLocaleLowerCase("vi");
const text = (value: unknown) => (value == null ? "" : String(value));

export function inventorySendInput(
  listings: readonly Listing[],
  rows: readonly GridRow[],
  catalog: Readonly<Record<string, CatalogAttributes>> = {},
): Pick<InventorySendProps, "units" | "notSendable" | "unitWord"> {
  const units: Record<string, InventorySendProps["units"][string]> = {};
  // The public text of every unit that may go, built here on the server through the copy door (row 16a AC-1, AC-10).
  const copies = customerCopies(listings, PUBLIC_UNIT_WORDS, catalog);
  const copyOf = new Map(copies.map((c) => [c.id, c.copyText]));
  const heldBackOf = new Map(copies.map((c) => [c.id, c.heldBack]));
  for (const row of rows) {
    const heldBack = heldBackOf.get(row.id);
    units[row.id] = {
      id: row.id,
      code: text(row["Listing.unitNumber"]),
      building: text(row["Listing.buildingName"]),
      copyText: copyOf.get(row.id),
      ...(heldBack && { heldBack }),
      // The name the drawer shows the sender goes without the building too when the text does (row chep-1-o-gui-khach, AC-5).
      ...(heldBack?.includes("building") && { building: "" }),
    };
  }
  const transactionOf = new Map(rows.map((r) => [r.id, r.transaction]));
  const notSendable: Record<string, InventorySendProps["notSendable"][string]> = {};
  for (const listing of listings) {
    const why = notSendableWhy(listing);
    if (why === null) continue;
    const transaction = transactionOf.get(listing.id);
    notSendable[listing.id] = {
      why,
      words:
        why === "not-active"
          ? lower(
              statusLabel(
                listing.standardStatus,
                transaction === "sale" || transaction === "lease" ? transaction : undefined,
              ),
            )
          : lower(label("NotReadyToList")),
    };
  }
  return {
    units,
    notSendable,
    unitWord: lower(label("Unit")),
  };
}

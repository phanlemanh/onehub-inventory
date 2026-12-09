// What «Gửi cho khách» on Inventory needs from the page (roadmap row 16): each unit as the send panel lists it, which
// ticked units cannot go in a link and why, in the label table's words (design doc §6: «0905 không gửi được vì đang giao
// dịch.»), and the server's reasons for a refusal. Built on the server, so the client gets plain words only.
import type { GridRow } from "@/components/candidate/data-region";
import type { Listing } from "@/generated/ontology";
import { formatCount, formatMoney, statusLabel } from "@/lib/format";
import { label } from "@/modules/company-config";
import { notSendableWhy } from "@/modules/sharing";
import type { InventorySendProps } from "@/modules/sharing/ui";

const lower = (word: string) => word.toLocaleLowerCase("vi");
const text = (value: unknown) => (value == null ? "" : String(value));

export function inventorySendInput(
  listings: readonly Listing[],
  rows: readonly GridRow[],
): Pick<InventorySendProps, "units" | "notSendable" | "reasons" | "unitWord" | "sentWord"> {
  const units: Record<string, InventorySendProps["units"][string]> = {};
  for (const row of rows) {
    const bedrooms = row["Unit.bedroomsTotal"];
    units[row.id] = {
      id: row.id,
      code: text(row["Listing.unitNumber"]),
      building: text(row["Listing.buildingName"]),
      bedrooms:
        typeof bedrooms === "number"
          ? `${formatCount(bedrooms)} ${lower(label("BedroomsTotal"))}`
          : "",
      price: formatMoney(
        typeof row["Listing.listPrice"] === "number" ? row["Listing.listPrice"] : null,
      ),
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
    reasons: {
      listing_not_found: `không còn trong ${label("Inventory")}`,
      listing_not_active: `không còn ${lower(statusLabel("Active"))}`,
      listing_not_ready: lower(label("NotReadyToList")),
    },
    unitWord: lower(label("Unit")),
    sentWord: label("Sent"),
  };
}

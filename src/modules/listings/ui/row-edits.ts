// The edits of one inventory row while they are on their way (row 3i, AC-10). A row shows what its listing holds with the
// edits still waiting over it; an undo goes back to what the listing held when the edit's turn came. Nothing here reads what
// a cell showed when a person pressed it: another edit may have changed it since, or never been saved. Pure.
import type { Listing } from "@/generated/ontology";

import { detailUndoable, priceUndoable, statusUndoable } from "../edit-rules";
import { applyChange, undoRecord, type ListingChange } from "../save-door";
import {
  UNIT_ATTRIBUTE_FIELDS,
  effectiveAttributes,
  type CatalogAttributes,
} from "../unit-attributes";

import { attributeUndo, floorFits } from "./attribute-cells";

/** An edit made on the screen that the server has not answered yet, and when it was made. */
export interface WaitingEdit {
  change: ListingChange;
  at: string;
  /** Sent from the record or by «Hoàn tác»: its row shows it once it is answered. */
  unseen?: true;
}

/** The listing a row shows: what it holds, then every waiting edit over it, oldest first. */
export function withWaiting(held: Listing, waiting: readonly WaitingEdit[]): Listing {
  return waiting.reduce((shown, { change, at }) => {
    const next = applyChange(shown, change, at);
    return next.ok ? next.listing : shown;
  }, held);
}

/** The change that puts back what the listing held before `change`; undefined when that cannot be written back. */
export function undoOf(held: Listing, change: ListingChange): ListingChange | undefined {
  switch (change.field) {
    case "listPrice":
      return priceUndoable(held.listPrice)
        ? { field: "listPrice", listPrice: held.listPrice }
        : undefined;
    case "standardStatus":
      return statusUndoable(held.standardStatus, change.standardStatus)
        ? { field: "standardStatus", standardStatus: held.standardStatus }
        : undefined;
    case "feeInclusion":
      return held.feeInclusion && { field: "feeInclusion", feeInclusion: held.feeInclusion };
    case "customField": {
      const values = held.customFields as Record<string, unknown> | undefined;
      return {
        field: "customField",
        code: change.code,
        value: (values?.[change.code] ?? null) as string | number | boolean | null,
      };
    }
    case "details": {
      const { field, ...parts } = change;
      const back = undoRecord(held, { field: "record", details: parts }).details;
      // Words longer than the limit, kept from an imported sheet, cannot be written back.
      return detailUndoable(back?.legalStatus) && detailUndoable(back?.financing)
        ? { field, ...back }
        : undefined;
    }
    case "unitAttributes":
      return attributeUndo(
        held,
        UNIT_ATTRIBUTE_FIELDS.filter((f) => change[f] !== undefined),
      );
    default:
      return undefined;
  }
}

/**
 * Whether an edit still stands on what the listing holds when its turn comes: a floor typed for a new property type fails
 * with that type when the type was not saved.
 */
export function stillStands(
  held: Listing,
  catalog: CatalogAttributes | null | undefined,
  change: ListingChange,
): boolean {
  if (change.field !== "unitAttributes" || typeof change.floor !== "string") return true;
  return floorFits(effectiveAttributes(held, catalog).propertySubType.value as string | null);
}

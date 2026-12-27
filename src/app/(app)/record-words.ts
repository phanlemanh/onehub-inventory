// The words of the unit record, from the label table: one set for every page that opens a record — the inventory, and Today
// beside its list (row hom-nay-dung-khung-chung) — so a unit reads the same wherever it is opened.
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { InventoryData } from "@/modules/listings";
import { label } from "@/modules/company-config";
import type { Scope } from "@/modules/identity";
import {
  cellEditLabels,
  type AskWords,
  type InventoryHeaders,
  type RecordLabels,
} from "@/modules/listings/ui";

import { ATTRIBUTE_WORDS } from "./unit-attribute-words";

/** Words of the record's AskListAgent and ReportUnitError buttons (row 3e), from the label table. */
export const ASK_WORDS: AskWords = {
  ask: label("AskListAgent"),
  report: label("ReportUnitError"),
  unit: label("Unit"),
  listAgent: label("ListAgent"),
};

/**
 * Headers of the nine inventory columns, from the label table (approved at the scope gate, Hỏi-2; the complex of row
 * NT-G), with the company's own words where it chose some (row 7e).
 */
export function headersFor(overrides: Parameters<typeof label>[1]): InventoryHeaders {
  return {
    "Listing.unitNumber": label("Unit", overrides),
    "Listing.buildingName": label("Building", overrides),
    "Listing.subdivisionName": label("Subdivision", overrides),
    "Listing.complexName": label("Complex", overrides),
    "Listing.standardStatus": label("StandardStatus", overrides),
    "Listing.listPrice": label("ListPrice", overrides),
    "Unit.livingArea": label("LivingArea", overrides),
    "Unit.bedroomsTotal": label("BedroomsTotal", overrides),
    "Listing.lastConfirmedAt": label("LastConfirmedAt", overrides),
  };
}

/**
 * The words of the record's slots: every concept's label as this company shows it, and its lease variant under
 * `lease:<code>` when the label table has one (record-parts/types.ts, RecordWords). Plain data for the client record.
 */
export function recordWords(
  overrides: Partial<Record<ConceptCode, string>>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const code of Object.keys(LABELS) as ConceptCode[]) {
    out[code] = label(code, { overrides });
    if ((LABELS[code] as { lease?: string }).lease)
      out[`lease:${code}`] = label(code, { overrides, transaction: "lease" });
  }
  return out;
}

/** Labels of the full unit record (row 3b), from the label table. */
export const RECORD_LABELS: RecordLabels = {
  unit: label("Unit"),
  unitKind: label("UnitKind"),
  livingArea: label("LivingArea"),
  bedrooms: label("BedroomsTotal"),
  floor: label("UnitFloorLocation"),
  direction: label("DirectionFaces"),
  building: label("Building"),
  subdivision: label("Subdivision"),
  propertyType: label("PropertySubType"),
  listPrice: label("ListPrice"),
  completeness: label("Completeness"),
  currentListing: label("CurrentListing"),
  viewedListing: label("ViewedListing"),
  listingsOfUnit: label("ListingsOfUnit"),
  edit: label("Edit"),
  parts: {
    listPrice: label("ListPrice"),
    furnished: label("Furnished"),
    legalStatus: label("LegalStatus"),
    financing: label("Financing"),
    occupantType: label("OccupantType"),
  },
  furnishedValues: {
    Furnished: label("FurnishedFull"),
    Partially: label("FurnishedPartial"),
    Unfurnished: label("FurnishedNone"),
  },
  occupantValues: {
    Owner: label("OccupantOwner"),
    Tenant: label("OccupantTenant"),
    Vacant: label("OccupantVacant"),
  },
  propertyTypeValues: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
  attributes: ATTRIBUTE_WORDS,
};

/** Words of the editors of a listing's cells and of its record (row 4), a lease in its own. */
export const EDIT_LABELS = cellEditLabels((concept, transaction) =>
  label(concept, { transaction }),
);

/**
 * The listings whose status this person may not move to Active (row 10, AC-5): none with the scope of a company; with their own
 * scope, those somebody else keeps; all of them without the permission.
 */
export function noActivateOf(
  { current, keepers }: Pick<InventoryData, "current" | "keepers">,
  activate: Scope | null,
): string[] {
  if (activate === "company") return [];
  return current
    .filter((l) => activate === null || keepers[l.id]?.kind === "other")
    .map((l) => l.id);
}

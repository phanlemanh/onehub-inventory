// TRIAL of the inventory layout (2026-12-16): the columns of each kind of home and which of them show at first. Pure.
import {
  alignFor,
  columnWidthCh,
  customColumn,
  typedColumn,
  type FieldKey,
  type TypedColumn,
} from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";
import type { Listing, ListingPropertySubType } from "@/generated/ontology";
import { label } from "@/modules/company-config";

import type { GeoKind } from "./geo-tree";
import { NET_TO_SELLER_FIELD } from "./inventory-rows";

/** The kinds of home in the order the tabs show them. */
export const TYPE_ORDER: readonly ListingPropertySubType[] = [
  "Condominium",
  "Townhouse",
  "Single Family Residence",
  "Unimproved Land",
];

export function typeLabel(type: ListingPropertySubType): string {
  const words: Readonly<Record<ListingPropertySubType, string>> = {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  };
  return words[type];
}

const isLowRise = (type: ListingPropertySubType | null): boolean =>
  type === "Townhouse" || type === "Single Family Residence";

/**
 * TRIAL (owner, 2026-12-16): the street is a fact of its own, not the first half of the unit code («LK05-12» stands on
 * «Đường 13»). It is a column like a company's own field; the business model has no street of a unit yet.
 */
const STREET = "Đường";
const STREET_CODE = "street";
const STREET_FIELD: FieldKey = `custom.${STREET_CODE}`;

const PLACE_HEAD: readonly FieldKey[] = [
  "Listing.unitNumber",
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Complex.name",
];
/** A low-rise code names its row already, so the row gives its place to the street. */
const LOW_RISE_HEAD: readonly FieldKey[] = PLACE_HEAD.map((field) =>
  field === "Listing.buildingName" ? STREET_FIELD : field,
);
const MONEY: readonly FieldKey[] = [
  "Listing.standardStatus",
  "Listing.listPrice",
  NET_TO_SELLER_FIELD,
  "Unit.livingArea",
];
const FLAT: readonly FieldKey[] = ["Unit.bedroomsTotal", "Unit.floor", "Unit.directionFaces"];
const LOW_RISE: readonly FieldKey[] = [
  "Listing.stories",
  "Listing.lotPosition",
  "Listing.finishLevel",
  "Unit.directionFaces",
];

/** The columns a kind of home shows at first, in order; no kind shows what every home has. */
function shownFields(type: ListingPropertySubType | null): readonly FieldKey[] {
  if (isLowRise(type)) return [...LOW_RISE_HEAD, "Listing.lowRiseType", ...MONEY, ...LOW_RISE];
  if (type === "Condominium") return [...PLACE_HEAD, ...MONEY, ...FLAT];
  return [...PLACE_HEAD, "Unit.propertySubType", ...MONEY];
}

/**
 * The grid's columns for one kind of home: those it shows first, then every other one the menu offers — also those of
 * another kind, so a filter on one of them keeps its chip and its effect when the tab changes. `base` are the
 * grid's own columns; the four of low-rise homes and the complex are added here. The building is picked from a list.
 */
export function trialColumns(
  base: readonly TypedColumn[],
  type: ListingPropertySubType | null,
): TypedColumn[] {
  const added = (
    [
      ["Complex.name", "Complex"],
      ["Listing.lowRiseType", "LowRiseType"],
      ["Listing.stories", "Stories"],
      ["Listing.lotPosition", "LotPosition"],
      ["Listing.finishLevel", "FinishLevel"],
    ] as const
  ).map(([field, concept]) => typedColumn({ field, header: label(concept) }));
  const street = customColumn({ code: STREET_CODE, header: STREET, kind: "select" });
  const all = [...base, ...added, street].map((column): TypedColumn => {
    if (column.field !== "Listing.buildingName") return column;
    return {
      ...column,
      kind: "select",
      align: alignFor("select"),
      widthCh: columnWidthCh(column.header, "select"),
    };
  });
  const first = shownFields(type);
  const of = (field: FieldKey) => all.find((c) => c.field === field);
  return [
    ...first.map(of).filter((c): c is TypedColumn => c !== undefined),
    ...all.filter((c) => !first.includes(c.field)),
  ];
}

/** The columns turned off at first: what the kind does not show, and the place already chosen on the left. */
export function trialHidden(
  columns: readonly TypedColumn[],
  type: ListingPropertySubType | null,
  place: GeoKind | null,
): FieldKey[] {
  const first = shownFields(type);
  const chosen: readonly FieldKey[] =
    place === null
      ? []
      : place === "project"
        ? ["Listing.subdivisionName"]
        : ["Listing.subdivisionName", "Complex.name"];
  return columns
    .map((c) => c.field)
    .filter((field) => !first.includes(field) || chosen.includes(field));
}

/** The complex and the low-rise facts of a listing as cells, in the label table's words. */
export function trialCells(
  l: Listing,
  complex: string | undefined,
  street: string | undefined,
): Partial<GridRow> {
  const lowRise = {
    Attached: label("LowRiseAttached"),
    SemiDetached: label("LowRiseSemiDetached"),
    Quad: label("LowRiseQuad"),
    Shophouse: label("LowRiseShophouse"),
    Detached: label("LowRiseDetached"),
  } as const;
  const lot = {
    Corner: label("LotCorner"),
    Interior: label("LotInterior"),
    EndUnit: label("LotEndUnit"),
  } as const;
  const finish = {
    Shell: label("FinishShell"),
    ExteriorFinished: label("FinishExteriorFinished"),
    BasicFinished: label("FinishBasicFinished"),
    Finished: label("FinishFinished"),
  } as const;
  return {
    "Complex.name": complex ?? null,
    [STREET_FIELD]: street ?? null,
    "Listing.lowRiseType": l.lowRiseType ? lowRise[l.lowRiseType] : null,
    "Listing.stories": l.stories ?? null,
    "Listing.lotPosition": l.lotPosition ? lot[l.lotPosition] : null,
    "Listing.finishLevel": l.finishLevel ? finish[l.finishLevel] : null,
  };
}

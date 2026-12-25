// Pure parts of the inventory grid (roadmap row 2): rows, columns and the state a URL asks for. Safe on the server.
import {
  customColumn,
  typedColumn,
  valueColumn,
  type TypedColumn,
} from "@/components/candidate/column-kind";

import {
  STATUS_ORDER,
  foldCode,
  foldText,
  wholeName,
  type ColumnFilters,
  type EmptyGroup,
} from "@/components/candidate/grid-view";
import { DIRECTION_VALUES, LOW_RISE_SUB_TYPES } from "@/modules/catalog";
import type { GridRow, RegionStatus } from "@/components/candidate/data-region";
import type { DisplayKind } from "@/generated/display";
import type { Listing, ListingPropertySubType, ListingUnit, Unit } from "@/generated/ontology";
import { EMPTY } from "@/lib/format";

import type { CustomKind } from "../custom-rules";
import {
  PROPERTY_SUB_TYPES,
  effectiveAttributes,
  type CatalogAttributes,
} from "../unit-attributes";

import { DETAIL_COLUMN_FIELDS, type DetailColumnWords } from "./detail-cells";
import { QUERY_WORD } from "./query-words";

/** Region states a development build may open with `?state=`; anything else is the loaded grid. */
const STATE_PARAMS = ["loading", "empty", "error", "partial", "forbidden"] as const;
export type InventoryState = RegionStatus | "empty";

/** The region state asked for by `?state=`, honoured only outside production so users never see a fake state. */
export function inventoryStateFrom(
  param: string | undefined,
  env: string | undefined,
): InventoryState {
  if (env === "production") return "ready";
  return (STATE_PARAMS as readonly string[]).includes(param ?? "")
    ? (param as InventoryState)
    : "ready";
}

/**
 * What the inventory grid reads of a unit: its UPI, what the catalog says of the five unit attributes and, when the unit
 * stands in one, the name of its complex (row NT-G).
 */
export type InventoryUnit = Pick<Unit, "upi"> &
  CatalogAttributes & { complexName?: string; unitCodes?: readonly string[]; bareNumber?: string };

/**
 * One grid row per listing. The unit attributes are the listing's effective ones (row 3h): its own value, else the
 * value of the unit the listing's unit link points at, found by UPI; a link to a unit the catalog does not have leaves
 * them to the listing's own values rather than borrowing another unit's numbers.
 */
export function inventoryRows(input: {
  listings: readonly Listing[];
  listingUnits: readonly Pick<ListingUnit, "listingId" | "upi">[];
  units: readonly InventoryUnit[];
}): GridRow[] {
  const unitByUpi = new Map(input.units.map((u) => [u.upi, u]));
  const upiByListing = new Map(input.listingUnits.map((x) => [x.listingId, x.upi]));
  return input.listings.map((l) => {
    const upi = upiByListing.get(l.id);
    const unit = upi === undefined ? undefined : unitByUpi.get(upi);
    const e = effectiveAttributes(l, unit);
    return {
      ...customValues(l),
      id: l.id,
      "Listing.unitNumber": l.unitNumber ?? null,
      "Listing.buildingName": l.buildingName ?? null,
      "Listing.subdivisionName": l.subdivisionName ?? null,
      // Row NT-G: the listing's complex, else the one of the catalog unit its link points at.
      [COMPLEX_FIELD]: l.complexName ?? unit?.complexName ?? null,
      "Listing.standardStatus": l.standardStatus,
      // Row BH-6: the keeper's user key, or «nobody» — a code (L1), shown by name through the column's labels.
      [KEEPER_FIELD]: l.listAgentKey ?? NOBODY_KEY,
      "Listing.listPrice": l.listPrice ?? null,
      "Unit.livingArea": e.livingArea.value,
      "Unit.bedroomsTotal": e.bedroomsTotal.value,
      "Unit.floor": e.floor.value,
      "Unit.directionFaces": e.directionFaces.value,
      "Unit.propertySubType": e.propertySubType.value,
      "Listing.lastConfirmedAt": l.lastConfirmedAt ?? null,
      // Row BH-2: what the row is also found by — the unit's active codes and its bare number — never shown.
      ...(unit?.unitCodes || unit?.bareNumber
        ? { findBy: { codes: unit.unitCodes ?? [], bare: unit.bareNumber ?? "" } }
        : {}),
    };
  });
}

/** A listing's own-field values under `custom.<code>` (row 7e); a value list or nothing gives no key. */
function customValues(l: Listing): Record<`custom.${string}`, unknown> {
  const own = l.customFields;
  if (!own || Array.isArray(own)) return {};
  return Object.fromEntries(Object.entries(own).map(([code, value]) => [`custom.${code}`, value]));
}

/** Fields of the eight inventory columns, in order; the page gives each its header from the label table. */
export const INVENTORY_FIELDS = [
  "Listing.unitNumber",
  "Listing.buildingName",
  "Listing.subdivisionName",
  "Listing.standardStatus",
  "Listing.listPrice",
  "Unit.livingArea",
  "Unit.bedroomsTotal",
  "Listing.lastConfirmedAt",
] as const;
export type InventoryField = (typeof INVENTORY_FIELDS)[number];

/**
 * The keeper column (row BH-6): the listing's keeper by user key, right after the net-to-seller column. A code, never a name, so a
 * filter on it puts no name in the page address (L1); `NOBODY_KEY` is the cell of a unit nobody keeps, a real value the
 * value filter can pick.
 */
export const KEEPER_FIELD = "Listing.listAgentKey" as const;
export const NOBODY_KEY = "nobody" as const;

/**
 * The reading length of the keeper column: at a person column's 20 a name of 31 characters is cut by 11px, and AC-1 says a
 * long name is not cut. 24 shows it whole (letters are narrower than 1ch) and takes 36px more;
 * a name of 20 characters or fewer gets the width it had.
 */
export const KEEPER_READING_CH = 24;

/** What the page gives the grid for the keeper column: its header and the name shown for each code. */
export interface KeeperColumnWords {
  header: string;
  valueLabels: Readonly<Record<string, string>>;
}

/**
 * The name shown for each keeper code of `listings` — the name the company knows the keeper by, the same for every
 * viewer — and `nobodyWord` for a unit nobody keeps. A keeper no listing names shows the dash of an empty value.
 */
export function keeperLabels(
  listings: readonly Pick<Listing, "listAgentKey" | "listAgentFullName">[],
  nobodyWord: string,
): Record<string, string> {
  const names: Record<string, string> = {};
  for (const l of listings)
    if (l.listAgentKey)
      names[l.listAgentKey] = l.listAgentFullName || names[l.listAgentKey] || EMPTY;
  return { ...names, [NOBODY_KEY]: nobodyWord };
}

/** The complex column (row NT-G): the catalog unit's complex, right after the project column. */
export const COMPLEX_FIELD = "Listing.complexName" as const;

/**
 * Headers of the inventory columns as the page gives them: the eight standard ones, and the complex's (row NT-G). With
 * the complex's header the grid has the complex column; the inventory page always gives it.
 */
export type InventoryHeaders = Readonly<Record<InventoryField, string>> & {
  readonly [COMPLEX_FIELD]?: string;
};

/** A company's own column as the inventory receives it: code, the company's name for it, and its display kind. */
export interface InventoryCustomColumn {
  code: string;
  header: string;
  kind: DisplayKind;
  /** The field's own kind and choices (row 3g): with them the cell edits and takes a paste by that kind. */
  fieldKind?: CustomKind;
  options?: readonly string[];
  /** Longest text a text field takes, from the company layer (row 3g: one rule, one owner). */
  limit?: number;
}

/** The worked-out net-to-seller value of a row (row 19): not a field of the model, so it is keyed like a computed column. */
export const NET_TO_SELLER_FIELD = "custom.netToSeller" as const;
/**
 * The line under the summary of the unit record (row 19b): which fee schedule the net to seller used, as words the page
 * composes, and whether that schedule is no longer the one in force. Not a grid column.
 */
export const NET_BASIS_FIELD = "custom.netBasis" as const;
export interface NetBasis {
  text: string;
  old: boolean;
  /** The words of the «old schedule» mark when `old`, from the page (the listings module has no label table). */
  oldWord: string | null;
}
/** The fee inclusion of a row (row 19), shown by its label. */
export const FEE_INCLUSION_FIELD = "Listing.feeInclusion" as const;

/** Headers of the two fee columns (row 19), from the label table. */
export interface InventoryFeeHeaders {
  netToSeller: string;
  feeInclusion: string;
}

/**
 * Titles of the three attribute columns of row 3i, and the words of the property types: with the words the type column
 * shows its codes by them.
 */
export interface AttributeHeaders {
  readonly propertySubType: string;
  readonly floor: string;
  readonly directionFaces: string;
  readonly subTypes?: Readonly<Record<string, string>>;
}

/**
 * Property type, floor and direction (row 3i), in the order the owner chose. The type's cell holds the code, so a saved
 * view and an address keep working when a word changes. A direction the catalog writes its own way still shows, so that
 * column has no labels; a floor is filtered by the number it starts with.
 */
function attributeColumns(headers: AttributeHeaders): TypedColumn[] {
  const type = { field: "Unit.propertySubType", header: headers.propertySubType } as const;
  return [
    {
      ...(headers.subTypes
        ? valueColumn({ ...type, kind: "select", valueLabels: headers.subTypes })
        : typedColumn(type)),
      filterBy: { as: "choice", order: PROPERTY_SUB_TYPES },
    },
    {
      ...typedColumn({ field: "Unit.floor", header: headers.floor }),
      filterBy: { as: "leading-number" },
    },
    {
      ...typedColumn({ field: "Unit.directionFaces", header: headers.directionFaces }),
      filterBy: { as: "choice", order: DIRECTION_VALUES },
    },
  ];
}

/**
 * The reading length of the project column: at the text kind's 16 characters «Vinhomes Ocean Park 1» is cut before its
 * number, so three projects read the same (row DT-5a). 18 shows the three names whole and keeps the net-to-seller column
 * inside the frame at 1440 (AC-7 of bang-hang-ma-can-tron); 20 pushed it out where the font runs 1% wider (GitHub).
 */
export const PROJECT_READING_CH = 18;

/**
 * The columns of the inventory grid, in order, with the headers the page gives, then the company's own columns in the
 * order given (row 7e: never before a standard column). With the complex's header (row NT-G), the complex column comes
 * right after the project. With fee headers (row 19), the net-to-seller column comes right after the list price, and
 * the fee inclusion column after the standard ones.
 */
export function inventoryColumns(
  headers: InventoryHeaders,
  custom: readonly InventoryCustomColumn[] = [],
  fees?: InventoryFeeHeaders,
  /** Row 3g (Hỏi-3 «lối C»): the four details as columns after the bedrooms, in Quỹ hàng's order. */
  details?: DetailColumnWords,
  /** Row 3i: with these headers, property type, floor and direction right after the bedrooms. */
  attributes?: AttributeHeaders,
  /** Row BH-6: with the keeper's words, the keeper column right after the net-to-seller column. */
  keeper?: KeeperColumnWords,
): TypedColumn[] {
  const standard = INVENTORY_FIELDS.flatMap((field) => {
    const typed = typedColumn({ field, header: headers[field] });
    const column: TypedColumn =
      field === "Listing.subdivisionName" ? { ...typed, readingCh: PROJECT_READING_CH } : typed;
    const complex = headers[COMPLEX_FIELD];
    if (complex !== undefined && field === "Listing.subdivisionName")
      return [column, typedColumn({ field: COMPLEX_FIELD, header: complex })];
    if ((fees || keeper) && field === "Listing.listPrice")
      return [
        column,
        ...(fees
          ? [customColumn({ code: "netToSeller", header: fees.netToSeller, kind: "money" })]
          : []),
        ...(keeper
          ? [
              {
                ...valueColumn({ field: KEEPER_FIELD, kind: "select", ...keeper }),
                readingCh: KEEPER_READING_CH,
              },
            ]
          : []),
      ];
    if (field === "Unit.bedroomsTotal")
      return [
        column,
        ...(attributes ? attributeColumns(attributes) : []),
        ...(details
          ? DETAIL_COLUMN_FIELDS.map((f) =>
              typedColumn({
                field: f,
                header: details[f.slice("Listing.".length) as keyof DetailColumnWords] as string,
              }),
            )
          : []),
      ];
    return [column];
  });
  return [
    ...standard,
    ...(fees ? [typedColumn({ field: FEE_INCLUSION_FIELD, header: fees.feeInclusion })] : []),
    ...custom.map((c) => customColumn({ code: c.code, header: c.header, kind: c.kind })),
  ];
}

/**
 * What a phone card shows at the right end of its facts line (row 19): the net-to-seller amount of a sale whose price
 * includes the fees. A price without the fees, a missing price, a missing fee condition or a rent shows nothing there.
 */
export function cardNetOf(
  row: GridRow,
  feeInclusion: Listing["feeInclusion"] | undefined,
  label: string,
): { label: string; value: number } | null {
  const value = row[NET_TO_SELLER_FIELD];
  return feeInclusion === "Included" && typeof value === "number" && value > 0
    ? { label, value }
    : null;
}

/** The field the inventory grid groups rows under: the building, as the owner's sheet does. */
export const INVENTORY_GROUP_BY = "Listing.buildingName" as const;

/**
 * The group of a unit in no building (row DT-9, Hỏi-3 a): its complex, else its project; a unit of no known project has
 * none. `rows` is every row the grid holds, not the filtered ones, so a group keeps its name while the person filters. A
 * complex name found in two projects is written with its project.
 */
export function placeGroupOf(rows: readonly GridRow[]): EmptyGroup {
  const placeOf = (row: Parameters<EmptyGroup>[0]) => {
    const name = (field: string) =>
      wholeName(String((row as Readonly<Record<string, unknown>>)[field] ?? ""));
    if (name(INVENTORY_GROUP_BY) !== "") return null;
    const project = name("Listing.subdivisionName");
    return project === "" ? null : { project, complex: name(COMPLEX_FIELD) };
  };
  const projectsOf = new Map<string, Set<string>>();
  for (const row of rows) {
    const place = placeOf(row);
    if (!place?.complex) continue;
    projectsOf.set(place.complex, (projectsOf.get(place.complex) ?? new Set()).add(place.project));
  }
  return (row) => {
    const place = placeOf(row);
    if (!place) return null;
    const { project, complex } = place;
    const shared = (projectsOf.get(complex)?.size ?? 0) > 1;
    return {
      key: JSON.stringify([project, complex]),
      label: complex === "" ? project : shared ? `${complex} · ${project}` : complex,
    };
  };
}

/**
 * The status filter a status shortcut asks for with `?status=<StandardStatus>` (several joined by commas); an unknown
 * status is dropped, and no known status leaves the grid unfiltered.
 */
export function inventoryFiltersFrom(param: string | undefined): ColumnFilters {
  const wanted = (param ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => (STATUS_ORDER as readonly string[]).includes(part));
  return wanted.length > 0 ? { "Listing.standardStatus": wanted } : {};
}

/**
 * Development only (row 2b, AC-8): `?sample=edge` adds nine rows the sample company does not have — a 14-character unit
 * code, a price in the hundreds of billions, a monthly rent, a unit without a price, and the six statuses — so the phone
 * cards can be measured at 360 px. `?sample=types` adds the kinds of unit it does not have either (row BHH2): townhouses,
 * villas, land and units of no known type, some in a project of the sample. Honoured only outside production, like
 * `?state=`; anything else adds nothing.
 */
export function inventoryEdgeRowsFrom(
  param: string | undefined,
  env: string | undefined,
): GridRow[] {
  if (env === "production") return [];
  if (param === "types") return typeRows();
  if (param !== "edge") return [];
  const base = {
    "Listing.buildingName": "[MAU] Biên",
    "Listing.subdivisionName": "[MAU] Một cái tên rất dài để thử cắt chữ ở thẻ",
    "Unit.livingArea": 128.5,
    "Unit.bedroomsTotal": 4,
    "Listing.lastConfirmedAt": "2026-11-01T02:00:00.000Z",
  };
  const row = (
    n: number,
    code: string,
    status: string,
    price: number | null,
    transaction?: "lease",
  ) => ({
    ...base,
    id: `bien-${n}`,
    ...(transaction ? { transaction } : {}),
    "Listing.unitNumber": code,
    "Listing.standardStatus": status,
    "Listing.listPrice": price,
  });
  return [
    row(1, "S1.01-2508APH2", "Active", 6_170_000_000),
    row(2, "BIEN-02", "Pending", 125_500_000_000),
    row(3, "BIEN-03", "Active", 25_000_000, "lease"),
    row(4, "BIEN-04", "Incomplete", null),
    row(5, "BIEN-05", "Hold", 3_080_000_000),
    row(6, "BIEN-06", "Closed", 4_550_000_000),
    row(7, "BIEN-07", "Withdrawn", 3_830_000_000),
    row(8, "BIEN-08", "Pending", 999_990_000_000),
    row(9, "BIEN-09", "Incomplete", 0),
  ];
}

/** Rows of the kinds the sample company lacks: four townhouses, two villas, one plot of land, two of no known type. */
function typeRows(): GridRow[] {
  const PROJECTS = ["Vinhomes Ocean Park 1", "Vinhomes Ocean Park 2 – The Empire"] as const;
  const row = (
    code: string,
    type: ListingPropertySubType | null,
    status: string,
    price: number,
    project: 0 | 1,
  ): GridRow => ({
    id: `loai-${code.toLowerCase()}`,
    "Listing.unitNumber": code,
    "Listing.buildingName": null,
    "Listing.subdivisionName": PROJECTS[project],
    "Listing.standardStatus": status,
    "Listing.listPrice": price,
    [KEEPER_FIELD]: NOBODY_KEY,
    "Unit.livingArea": 82.5,
    "Unit.bedroomsTotal": 4,
    "Unit.floor": null,
    "Unit.directionFaces": null,
    "Unit.propertySubType": type,
    "Listing.lastConfirmedAt": "2026-11-01T02:00:00.000Z",
  });
  return [
    row("NP-01", "Townhouse", "Active", 9_800_000_000, 0),
    row("NP-02", "Townhouse", "Pending", 11_400_000_000, 0),
    row("NP-03", "Townhouse", "Active", 14_200_000_000, 1),
    row("NP-04", "Townhouse", "Closed", 8_900_000_000, 1),
    row("BT-01", "Single Family Residence", "Active", 32_000_000_000, 0),
    row("BT-02", "Single Family Residence", "Hold", 28_500_000_000, 1),
    row("DN-01", "Unimproved Land", "Active", 6_200_000_000, 0),
    row("CR-01", null, "Active", 4_100_000_000, 0),
    row("CR-02", null, "Incomplete", 3_700_000_000, 1),
  ];
}

/** Address of the inventory grid filtered to one status: what each status shortcut of the App Shell opens. */
export function inventoryStatusHref(status: string): string {
  return `/inventory?status=${encodeURIComponent(status)}`;
}

/**
 * Text compared the way a person types it: no spaces at the ends, letter case and Vietnamese marks ignored, through the
 * grid's one folding rule (row 2e, AC-11), so «dong» finds «Đông» here as in the column filter.
 */
const DIGITS = /^\d+$/;
const noLeadingZero = (digits: string): string => digits.replace(/^0+(?=\d)/, "");

/** The codes a row is found by, folded: the shown code first, then every active code of its unit. */
function codesOf(r: GridRow): string[] {
  const all = [String(r["Listing.unitNumber"] ?? ""), ...(r.findBy?.codes ?? [])];
  return [...new Set(all.map(foldCode).filter((c) => c !== ""))];
}

/** Whether a typed bare number (digits only) is the row's bare unit number, leading zeros aside: «501» = «0501». */
function bareMatches(r: GridRow, key: string, whole: boolean): boolean {
  const bare = r.findBy?.bare ?? "";
  if (!DIGITS.test(key) || !DIGITS.test(bare)) return false;
  return whole
    ? noLeadingZero(bare) === noLeadingZero(key)
    : noLeadingZero(bare).startsWith(noLeadingZero(key)) || bare.startsWith(key);
}

/** Whether the row is a low-rise unit: its project, not its row, tells two units with one code apart. */
const isLowRise = (r: GridRow): boolean =>
  (LOW_RISE_SUB_TYPES as readonly unknown[]).includes(r["Unit.propertySubType"]);

/**
 * What stands beside a unit code on the phone card and in the record title (row BH-2, AC-6): the building and the
 * place, joined by « · », except the building when the code already starts with it — its whole text or its last word,
 * folded, and only at a whole part of the code («LK01» in «LK01-01», never «LK0»). One rule for every kind of unit.
 */
export function placeBesideCode(code: string, building: string, place: string): string {
  const folded = foldCode(code);
  const words = building.trim().split(/\s+/);
  const says = [building, words[words.length - 1] ?? ""]
    .map(foldCode)
    .some(
      (b) => b !== "" && folded.startsWith(b) && !/[\p{L}\p{N}]/u.test(folded.charAt(b.length)),
    );
  return [says ? "" : building.trim(), place].filter((part) => part !== "").join(" · ");
}

/** What a typed unit code finds among the inventory rows (row 3f): one unit, a code in several buildings, or nothing. */
export type CodeMatch =
  | { kind: "mot"; rows: GridRow[] }
  | { kind: "nhieu"; rows: GridRow[] }
  | { kind: "khong"; rows: [] };

/**
 * The rows whose unit has the typed code, whole — never a prefix — in the order the rows come: the shown code, any
 * other active code of the unit, or, for digits only, its bare number (row BH-2, AC-10).
 */
export function findByCode(rows: readonly GridRow[], typed: string): CodeMatch {
  const key = foldCode(typed);
  if (key === "") return { kind: "khong", rows: [] };
  const found = rows.filter((r) => codesOf(r).includes(key) || bareMatches(r, key, true));
  if (found.length === 0) return { kind: "khong", rows: [] };
  return found.length === 1 ? { kind: "mot", rows: found } : { kind: "nhieu", rows: found };
}

/** What the top-bar search asks the inventory for: a unit code, a building or a subdivision. */
export interface InventoryAsk {
  code?: string;
  building?: string;
  subdivision?: string;
}

/**
 * How the inventory opens for a search (row 3f): the text goes into its column's filter, so the filter row shows what
 * was typed; a code that finds exactly one unit opens that unit's record too. Several buildings or nothing found
 * open no record — the person picks a row, or sees that nothing matches.
 */
export function inventoryOpeningFor(
  rows: readonly GridRow[],
  ask: InventoryAsk,
): { filters: ColumnFilters; recordId: string | null } {
  const code = ask.code?.trim();
  if (code) {
    // A low-rise code comes with its project (row BH-2, AC-10): two projects may each have a «LK01-04».
    const project = ask.subdivision?.trim();
    const found = findByCode(rows, code).rows;
    const inProject = project
      ? found.filter((r) => r["Listing.subdivisionName"] === project)
      : found;
    return {
      filters: {
        "Listing.unitNumber": code,
        // The project as a whole name, never typed text: «contains» would keep «Ocean Park 2» for «Ocean Park».
        ...(project ? { "Listing.subdivisionName": [project] } : {}),
      },
      recordId: inProject.length === 1 ? inProject[0]!.id : null,
    };
  }
  const building = ask.building?.trim();
  if (building) return { filters: { "Listing.buildingName": building }, recordId: null };
  const subdivision = ask.subdivision?.trim();
  if (subdivision) return { filters: { "Listing.subdivisionName": subdivision }, recordId: null };
  return { filters: {}, recordId: null };
}

/** What the top-bar search can be asked for (row 3f): a unit code, a building or a subdivision. */
export type SearchKind = "unit" | "building" | "subdivision";

/** One suggestion of the top-bar search: what it is, the text that finds it, and where it sends the grid. */
export interface SearchSuggestion {
  kind: SearchKind;
  /** The text put in the column filter. */
  value: string;
  /** For an apartment code: the buildings it is in, in the order the rows come. Empty for a low-rise code. */
  buildings: string[];
  /** For a low-rise code: the project it is in (row BH-2) — two projects may each have a «LK01-04». */
  project?: string;
}

/** The search parameter of the inventory address for each kind (read by `inventoryOpeningFor` through the page). */
export const SEARCH_PARAM: Readonly<Record<SearchKind, string>> = {
  unit: QUERY_WORD.unit,
  building: QUERY_WORD.building,
  subdivision: QUERY_WORD.subdivision,
};

/** At most this many suggestions show under the box. */
export const SEARCH_LIMIT = 8;

/**
 * The suggestions for what was typed, from the inventory rows already read (SP-1: no new way of reading data).
 * Unit codes come first and match from their start, one suggestion per code with its buildings; then buildings and
 * subdivisions that contain the text. A code typed whole comes before the codes it starts.
 */
export function searchSuggestions(rows: readonly GridRow[], typed: string): SearchSuggestion[] {
  const key = foldCode(typed);
  if (key === "") return [];
  const place = foldText(typed.trim());
  const units = new Map<string, SearchSuggestion>();
  const places: SearchSuggestion[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    const code = String(r["Listing.unitNumber"] ?? "").trim();
    if (!code || !(codesOf(r).some((c) => c.startsWith(key)) || bareMatches(r, key, false)))
      continue;
    const project = isLowRise(r) ? String(r["Listing.subdivisionName"] ?? "") : undefined;
    const id = project === undefined ? foldCode(code) : `${foldCode(code)}|${project}`;
    const found = units.get(id);
    if (project !== undefined) {
      if (!found) units.set(id, { kind: "unit", value: code, buildings: [], project });
      continue;
    }
    // A unit waiting for the catalog may name no building (row DT-9): its suggestion is the code alone.
    const building = String(r["Listing.buildingName"] ?? "").trim();
    const suggestion = found ?? { kind: "unit", value: code, buildings: [] };
    if (building && !suggestion.buildings.includes(building)) suggestion.buildings.push(building);
    units.set(id, suggestion);
  }
  for (const [kind, field] of [
    ["building", "Listing.buildingName"],
    ["subdivision", "Listing.subdivisionName"],
  ] as const) {
    for (const r of rows) {
      const text = String(r[field] ?? "").trim();
      if (text && foldText(text).includes(place) && !seen.has(`${kind}|${text}`)) {
        seen.add(`${kind}|${text}`);
        places.push({ kind, value: text, buildings: [] });
      }
    }
  }
  const unitList = [...units.values()].sort(
    (a, b) => Number(foldCode(b.value) === key) - Number(foldCode(a.value) === key),
  );
  return [...unitList, ...places].slice(0, SEARCH_LIMIT);
}

/**
 * The inventory address a search opens: the typed or chosen text in the column of its kind; a low-rise code also names
 * its project, so one of two units with the same code in two projects opens alone (row BH-2, AC-10).
 */
export function searchHref(kind: SearchKind, value: string, project?: string): string {
  const query = new URLSearchParams({ [SEARCH_PARAM[kind]]: value.trim() });
  if (kind === "unit" && project?.trim()) query.set(SEARCH_PARAM.subdivision, project.trim());
  return `/inventory?${query}`;
}

/** One suggestion's own key in the palette: two projects may each give a «LK01-04», and each is its own item. */
export function suggestionKey(s: SearchSuggestion): string {
  return [s.kind, s.value, s.project ?? ""].join("|");
}

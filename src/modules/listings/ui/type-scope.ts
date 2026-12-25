// Row BHH2 (the-loai-hinh-bang-hang): the type tabs of the inventory are the filter of its type column seen
// another way, as the status button is the status filter's. This file is the rule alone, safe on the server: which tab is
// lit, what each holds, and which columns are off at a tab and by whose choice.
import type { FieldKey, TypedColumn } from "@/components/candidate/column-kind";
import type { GridRow } from "@/components/candidate/data-region";
import { filterIsEmpty, filterRows, type ColumnFilters } from "@/components/candidate/grid-view";
import type { ListingPropertySubType } from "@/generated/ontology";

import { fieldsFor, subtypeOf } from "../field-set";
import { PROPERTY_SUB_TYPES } from "../unit-attributes";

/** The column the tabs filter: its cells and its filter hold the code, never the word shown. */
export const TYPE_FIELD: FieldKey = "Unit.propertySubType";

/** The first tab, no type filter: land and units whose type nobody knows yet are found here. */
export const EVERY_TYPE = "Tất cả";

/** The tabs in order. Land has none (row DTH3): the column's filter and the button's list still pick it. */
export const TYPE_TABS = [
  null,
  "Condominium",
  "Townhouse",
  "Single Family Residence",
] as const satisfies readonly (ListingPropertySubType | null)[];

/** What the control says: a type, null for no type filter, "several" for several types ticked. */
export type LitType = ListingPropertySubType | null | "several";

/** The type the filters amount to: none, exactly one, or several. */
export function litType(filters: ColumnFilters): LitType {
  const filter = filters[TYPE_FIELD];
  if (filterIsEmpty(filter)) return null;
  const values = typeof filter === "string" ? [filter] : (filter ?? []);
  const only = values[0] as ListingPropertySubType;
  return values.length === 1 && PROPERTY_SUB_TYPES.includes(only) ? only : "several";
}

/** The tab of a type; land has none, and neither have several types: their columns are those of «Tất cả». */
export function tabOfType(lit: LitType): ListingPropertySubType | null {
  return (TYPE_TABS as readonly unknown[]).includes(lit) ? (lit as ListingPropertySubType) : null;
}

/** The tab whose columns the filters ask for. */
export function tabOf(filters: ColumnFilters): ListingPropertySubType | null {
  return tabOfType(litType(filters));
}

/** The filters with the type filter set to one type, or dropped for null; every other filter kept as it is. */
export function filtersWithType(
  filters: ColumnFilters,
  type: ListingPropertySubType | null,
): ColumnFilters {
  const rest = Object.fromEntries(
    Object.entries(filters).filter(([field]) => field !== TYPE_FIELD),
  ) as ColumnFilters;
  return type === null ? rest : { ...rest, [TYPE_FIELD]: [type] };
}

/**
 * How many of `rows` each type holds under every filter but the type's; null counts them all, land and units without a
 * type too. The same filtering as the grid's own, so a tab's count is the footer's count after the press.
 */
export function countByType(
  rows: readonly GridRow[],
  columns: readonly TypedColumn[],
  filters: ColumnFilters,
): Map<ListingPropertySubType | null, number> {
  const here = filterRows(rows, columns, filtersWithType(filters, null));
  return new Map<ListingPropertySubType | null, number>([
    [null, here.length],
    ...PROPERTY_SUB_TYPES.map(
      (type) => [type, here.filter((row) => row[TYPE_FIELD] === type).length] as const,
    ),
  ]);
}

const UNIT_PREFIX = "Unit.";

/**
 * The columns a tab turns off: the type, which every row of the tab shares, and each unit column its kind has no field
 * for (the generated field sets of ontology/entities/Unit.yaml). Only columns the grid has; none of the listing's or the
 * company's own.
 */
export function hiddenByTab(
  tab: ListingPropertySubType | null,
  columns: readonly TypedColumn[],
  fields: typeof fieldsFor = fieldsFor,
): readonly FieldKey[] {
  if (tab === null) return [];
  const has = new Set<string>(fields(subtypeOf(tab)));
  return columns
    .map((column) => column.field)
    .filter(
      (field) =>
        field === TYPE_FIELD ||
        (field.startsWith(UNIT_PREFIX) && !has.has(field.slice(UNIT_PREFIX.length))),
    );
}

/**
 * Two reasons a column is off, kept apart: the person turned it off (at every tab), or the tab did (and the person may
 * turn it back on there). In one set, «Tất cả» could not tell which columns to give back.
 */
export interface ColumnChoices {
  /**
   * The tab whose columns are on the grid. It follows a press, not the lit tab: while types are ticked in the column's
   * own list the tab lights but no column may leave under the person's hand.
   */
  readonly applied: ListingPropertySubType | null;
  /** Off by the person's choice, at every tab. */
  readonly person: readonly FieldKey[];
  /** By tab: the columns the tab turns off that the person turned back on. */
  readonly reopened: Readonly<Partial<Record<ListingPropertySubType, readonly FieldKey[]>>>;
}

/** The choices of a grid nobody has arranged: `person` holds the columns that open off. */
export function freshChoices(
  person: readonly FieldKey[],
  applied: ListingPropertySubType | null,
): ColumnChoices {
  return { applied, person, reopened: {} };
}

/** The choices that amount to exactly `hidden` at the tab: a saved view wins over what its tab would turn off. */
export function openingChoices(
  hidden: readonly FieldKey[],
  applied: ListingPropertySubType | null,
  columns: readonly TypedColumn[],
): ColumnChoices {
  return withHidden(freshChoices([], applied), hidden, columns);
}

/** The columns off now. */
export function hiddenNow(
  choices: ColumnChoices,
  columns: readonly TypedColumn[],
): readonly FieldKey[] {
  const reopened = new Set(choices.applied ? choices.reopened[choices.applied] : []);
  return [...new Set([...choices.person, ...hiddenByTab(choices.applied, columns)])].filter(
    (field) => !reopened.has(field),
  );
}

/**
 * The choices once the grid reports `hidden`: a column the tab turns off changes what is reopened there, any other
 * changes the person's own set. The same object when the report is what was expected.
 */
export function choicesAfter(
  choices: ColumnChoices,
  hidden: readonly FieldKey[],
  columns: readonly TypedColumn[],
): ColumnChoices {
  const shown = new Set(columns.map((column) => column.field));
  const expected = hiddenNow(choices, columns).filter((field) => shown.has(field));
  const now = new Set(hidden);
  if (expected.length === now.size && expected.every((field) => now.has(field))) return choices;
  return withHidden(choices, hidden, columns);
}

function withHidden(
  choices: ColumnChoices,
  hidden: readonly FieldKey[],
  columns: readonly TypedColumn[],
): ColumnChoices {
  const { applied } = choices;
  const byTab = new Set(hiddenByTab(applied, columns));
  const now = new Set(hidden);
  return {
    ...choices,
    person: [
      ...hidden.filter((field) => !byTab.has(field)),
      ...choices.person.filter((field) => byTab.has(field)),
    ],
    reopened: applied
      ? { ...choices.reopened, [applied]: [...byTab].filter((field) => !now.has(field)) }
      : choices.reopened,
  };
}

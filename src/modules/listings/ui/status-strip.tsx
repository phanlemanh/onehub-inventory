// Row IA-3 (cot-thu-hai-chi-noi-chon), AC-2..AC-4, kept by row BH-4: the inventory's status shortcut is the grid's status
// filter seen another way. What it lights is read from the grid's own filters, and a pick changes only that filter, in
// place — the place, the other filters, the sort and an open saved view stay. Row BH-4 drew it as one button
// (status-menu.tsx) instead of the strip of chips.
import type { FieldKey } from "@/components/candidate/column-kind";
import { STATUS_ORDER, type ColumnFilters } from "@/components/candidate/grid-view";
import { filtersWithState, litStateOf } from "@/components/candidate/state-menu";
import type { ListingStandardStatus } from "@/generated/ontology";

/** The status column the shortcut filters (row 2a). */
export const STATUS_FIELD: FieldKey = "Listing.standardStatus";

/** What the shortcut lights: a status, null for no status filter, "several" for several statuses ticked. */
export type LitStatus = ListingStandardStatus | null | "several";

/** What the shortcut lights for the grid's filters: no status filter, exactly one status, or several. */
export const litStatus = (filters: ColumnFilters): LitStatus =>
  litStateOf(filters, STATUS_FIELD, STATUS_ORDER);

/** The filters with the status filter set to one status, or dropped for null; every other filter kept as it is. */
export const filtersWithStatus = (
  filters: ColumnFilters,
  status: ListingStandardStatus | null,
): ColumnFilters => filtersWithState(filters, STATUS_FIELD, status);

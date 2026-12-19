// Row IA-3 (cot-thu-hai-chi-noi-chon), AC-2..AC-4, kept by row BH-4: the inventory's status shortcut is the grid's status
// filter seen another way. What it lights is read from the grid's own filters, and a pick changes only that filter, in
// place — the place, the other filters, the sort and an open saved view stay. Row BH-4 drew it as one button
// (status-menu.tsx) instead of the strip of chips.
import type { FieldKey } from "@/components/candidate/column-kind";
import { STATUS_ORDER, filterIsEmpty, type ColumnFilters } from "@/components/candidate/grid-view";
import type { ListingStandardStatus } from "@/generated/ontology";

/** The status column the shortcut filters (row 2a). */
const STATUS_FIELD: FieldKey = "Listing.standardStatus";

/** What the shortcut lights: a status, null for no status filter, "several" for several statuses ticked. */
export type LitStatus = ListingStandardStatus | null | "several";

/** What the shortcut lights for the grid's filters: no status filter, exactly one status, or several. */
export function litStatus(filters: ColumnFilters): LitStatus {
  const filter = filters[STATUS_FIELD];
  if (filterIsEmpty(filter)) return null;
  const values = typeof filter === "string" ? [filter] : (filter ?? []);
  if (values.length !== 1) return "several";
  const only = values[0] as ListingStandardStatus;
  return STATUS_ORDER.includes(only) ? only : "several";
}

/** The filters with the status filter set to one status, or dropped for null; every other filter kept as it is. */
export function filtersWithStatus(
  filters: ColumnFilters,
  status: ListingStandardStatus | null,
): ColumnFilters {
  const rest = Object.fromEntries(
    Object.entries(filters).filter(([field]) => field !== STATUS_FIELD),
  ) as ColumnFilters;
  return status === null ? rest : { ...rest, [STATUS_FIELD]: [status] };
}

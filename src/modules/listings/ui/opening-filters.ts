// What the address says the inventory opens with: the one composition of the status shortcut (row 2a), the ⌘K words
// (row 3f) and the places of the geography tree (row 2d). The page uses it on the server, and the grid's own opening
// (addressed-grid.tsx) uses it on the address on show, so the two never read one address in two ways.
import type { GridRow } from "@/components/candidate/data-region";
import type { ColumnFilters } from "@/components/candidate/grid-view";

import { GEO_PARAM, geoFiltersFor, type GeoNode } from "./geo-tree";
import { inventoryFiltersFrom, inventoryOpeningFor } from "./inventory-rows";
import { QUERY_WORD } from "./query-words";

export interface InventoryOpening {
  /** The column filters the grid opens with. */
  filters: ColumnFilters;
  /** The `filter=` values, read by the grid on the viewer's own columns. */
  addressFilters: readonly string[];
  /** The one unit a searched code finds, or null. */
  recordId: string | null;
}

/** The opening an address asks for; a word given twice counts once, except `place=` and `filter=`. */
export function inventoryOpening(
  params: Pick<URLSearchParams, "get" | "getAll">,
  rows: readonly GridRow[],
  tree: readonly GeoNode[],
): InventoryOpening {
  const word = (name: string) => params.get(name) ?? undefined;
  const search = inventoryOpeningFor(rows, {
    code: word(QUERY_WORD.unit),
    building: word(QUERY_WORD.building),
    subdivision: word(QUERY_WORD.subdivision),
  });
  return {
    filters: {
      ...inventoryFiltersFrom(word(QUERY_WORD.status)),
      ...search.filters,
      ...geoFiltersFor(tree, params.getAll(GEO_PARAM)),
    },
    addressFilters: params.getAll(QUERY_WORD.filter),
    recordId: search.recordId,
  };
}

"use client";

import { useSearchParams } from "next/navigation";
import { useState, type ComponentProps } from "react";

import { usePlaceChange } from "@/components/templates/app-shell/place-change";

import { InventoryGrid } from "./inventory-grid";
import { inventoryOpening } from "./opening-filters";

/**
 * The inventory grid as its page opens it (row BL-1): the filters are read from the address on show, once each time the
 * grid is drawn anew. The page's own copy is the one it was first read with, and the browser's Back brings that copy
 * again, so a filter picked or dropped since would be lost while the address still told it.
 *
 * Read through the router, not from `window.location`: while a navigation is being drawn the window still holds the
 * address the person is leaving. A saved view opens its own arrangement, so the page gives no filters and none are read;
 * the lit entry of the second column pressed again opens what the page gave, as before.
 */
export function AddressedInventoryGrid({
  filters,
  addressFilters,
  ...grid
}: ComponentProps<typeof InventoryGrid>) {
  const params = useSearchParams();
  const { reopened } = usePlaceChange();
  const [opened] = useState(() => ({
    reopened,
    opening: filters ? inventoryOpening(params, grid.rows, grid.geoTree ?? []) : undefined,
  }));
  const own = opened.reopened === reopened && filters ? opened.opening : undefined;
  return (
    <InventoryGrid
      {...grid}
      filters={own?.filters ?? filters}
      addressFilters={own?.addressFilters ?? addressFilters}
    />
  );
}

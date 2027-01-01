"use client";

import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useState, type ComponentProps } from "react";

import { usePlaceChange } from "@/components/templates/app-shell/place-change";

import { GEO_PARAM, placeLinkStays } from "./geo-tree";
import { useGridAddress, useGridGoing, useOpenedInPlace } from "./grid-visit";
import { InventoryGrid } from "./inventory-grid";
import { inventoryOpening } from "./opening-filters";
import { QUERY_WORD } from "./query-words";

type Grid = ComponentProps<typeof InventoryGrid>;
type Opening = Pick<Grid, "filters" | "addressFilters">;

/** The words of the top search that amount to a place. */
const SEARCHED = [QUERY_WORD.unit, QUERY_WORD.building, QUERY_WORD.subdivision];

/** The words a filter is told with, the place left out. */
const FILTER_WORDS = [...SEARCHED, QUERY_WORD.status, QUERY_WORD.filter, QUERY_WORD.view];

/** The address of the entry of the places in `lit`, or of every unit: the filters go, and the open unit stays. */
function entryAddress(lit: URLSearchParams): string {
  const next = new URL(window.location.href);
  for (const word of [...FILTER_WORDS, GEO_PARAM]) next.searchParams.delete(word);
  for (const place of lit.getAll(GEO_PARAM)) next.searchParams.append(GEO_PARAM, place);
  return next.search;
}

/**
 * The inventory grid as its page opens it (row BL-1): the filters are read from the address on show, once each time the
 * grid is drawn anew. The page's own copy is the one it was first read with, and the browser's Back brings that copy
 * again, so a filter picked or dropped since would be lost while the address still told it.
 *
 * Read through the router, not from `window.location`: while a navigation is being drawn the window still holds the
 * address the person is leaving. A saved view opens its own arrangement, so the page gives no filters and none are read.
 *
 * What the page gives can be of an address left long ago, for a filter picked or left does not read the page again. So
 * nothing here opens with it, and the sentence about a unit that is gone is for the unit the address names.
 *
 * The lit entry of the second column pressed again opens that entry's own address, the place on show or every unit.
 * Where nothing was picked since the grid opened, its link brings that address in a step of its own: until then the
 * grid keeps what it has, or it would write over the step the person is on, and Next would drop the link's. The link of
 * a place carries the other filters over, so it can be the very address on show: nothing comes then, and the grid opens
 * the place at once, unless the page was read for that address. So does an address with a `filter=` value: the grid
 * leaves those behind when it opens afresh, so it would write the address at once, the status still in it.
 * Opened at once there, the entry gets a step of its own from here, as its link gave it one before this row: Back is
 * then the list the person left. Not where the page was read for the address on show, or the entry's own list is
 * the one on show: the link brought no step there.
 *
 * Another address of the screen the page was not read for (`useOpenedInPlace`) is opened the same way, by all it says.
 *
 * On the server the router may not know the whole address (inventory-address.ts), so the first draw takes the one the page
 * was given, `address`: the list comes filtered, and the browser goes on from the very same one.
 */
export function AddressedInventoryGrid({
  filters,
  addressFilters,
  address,
  staleLinkNote,
  ...grid
}: Grid & { address: string }) {
  const shown = useSearchParams();
  const asked = typeof window === "undefined" ? new URLSearchParams(address) : shown;
  const { reopened } = usePlaceChange();
  const inPlace = useOpenedInPlace();
  const openingAt = (params: URLSearchParams): Opening | undefined =>
    filters ? inventoryOpening(params, grid.rows, grid.geoTree ?? []) : undefined;
  const [opened, setOpened] = useState(() => ({
    reopened,
    inPlace,
    opening: openingAt(asked),
    /** The address of the step to make for this opening, or none. */
    step: null as string | null,
  }));
  // The person went to another address and the page stayed as it was: the grid opens that one, whatever is lit.
  if (opened.inPlace !== inPlace)
    setOpened({ reopened, inPlace, opening: openingAt(asked), step: null });
  else if (opened.reopened !== reopened) {
    const [searched, lit] = [new URLSearchParams(asked), new URLSearchParams()];
    if (SEARCHED.some((word) => asked.has(word))) searched.delete(GEO_PARAM);
    for (const place of asked.getAll(GEO_PARAM)) lit.append(GEO_PARAM, place);
    // Nothing was picked where the address is what this grid opened with, or what the page was read for since. The grid
    // itself adds the place to an address that searched for one, so that one is the same with it or without.
    const said = (is?: Opening) => JSON.stringify([is?.filters, is?.addressFilters]);
    const here = [asked, searched].map((params) => said(openingAt(params)));
    const read = { filters, addressFilters };
    const whole = (is?: Opening) => !is?.addressFilters?.length;
    const onShow = (is?: Opening) => here.includes(said(is));
    const kept = (placeLinkStays(asked) ? [read] : [opened.opening, read].filter(whole)).find(
      onShow,
    );
    const steps = !kept && onShow(opened.opening) && ![read, openingAt(lit)].some(onShow);
    setOpened({
      reopened,
      inPlace,
      opening: kept ?? openingAt(lit),
      step: steps ? entryAddress(lit) : null,
    });
  }
  // Before the grid writes its address: it would write over the step the person is on.
  const page = useGridAddress();
  useLayoutEffect(() => {
    if (opened.step === null) return;
    window.history.pushState(null, "", `${window.location.pathname}${opened.step}`);
    page?.wrote(opened.step);
  }, [opened, page]);
  const own = filters ? opened.opening : undefined;
  const going = useGridGoing();
  const unit = asked.get(QUERY_WORD.record);
  const gone = !going && unit !== null && !grid.rows.some((row) => row.id === unit);
  return (
    <InventoryGrid
      {...grid}
      filters={own?.filters ?? filters}
      addressFilters={own?.addressFilters ?? addressFilters}
      staleLinkNote={gone ? staleLinkNote : undefined}
    />
  );
}

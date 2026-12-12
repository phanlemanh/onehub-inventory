"use client";
// The two reads of the call mode's «So giá» (row 14b, can-cu-tra-gia, AC-7): the units of the same kind in the building
// and the owner's floor prices. Each is read once when the call mode opens, shared by the tab and its compact view
// beside «Tính giá», and fails on its own: one failed block never stops the other or the call. Nothing is kept on the
// device: no-store on the request, no browser storage (AC-9, no copy of company data kept offline).
import { useCallback, useEffect, useState } from "react";

import type { FloorPriceView } from "@/modules/contacts";

import type { ComparablesView } from "../../comparables";

/** One read as the screen sees it; `forbidden` holds no value at all, the door said 403 (AC-5). */
export type Load<T> =
  | { state: "loading" }
  | { state: "error"; retry: () => void }
  | { state: "forbidden" }
  | { state: "ready"; data: T };

export interface FloorPricesBody {
  items: FloorPriceView[];
}

/** A screen that reads no server (a sample screen): nothing to compare and no floor said, never a failed read. */
const EMPTY_COMPARABLES: ComparablesView = {
  subjectNet: null,
  scope: "same-bedrooms",
  buildingName: null,
  bedrooms: null,
  items: [],
};

/** A body with a list of items: anything else is a failed read, never a broken screen. */
const hasItems = (body: unknown): boolean =>
  typeof body === "object" && body !== null && Array.isArray((body as { items?: unknown }).items);

function useRead<T>(url: string, reads: boolean, none: T): Load<T> {
  const [load, setLoad] = useState<Load<T>>({ state: "loading" });
  const [again, setAgain] = useState(0);
  const retry = useCallback(() => {
    setLoad({ state: "loading" });
    setAgain((n) => n + 1);
  }, []);
  useEffect(() => {
    if (!reads) return;
    let live = true;
    fetch(url, { cache: "no-store", headers: { accept: "application/json" } })
      .then(async (res) => {
        if (!live) return;
        if (res.status === 403) return setLoad({ state: "forbidden" });
        if (!res.ok) return setLoad({ state: "error", retry });
        const body: unknown = await res.json();
        if (!live) return;
        setLoad(hasItems(body) ? { state: "ready", data: body as T } : { state: "error", retry });
      })
      .catch(() => {
        if (live) setLoad({ state: "error", retry });
      });
    return () => {
      live = false;
    };
  }, [url, reads, again, retry]);
  return reads ? load : { state: "ready", data: none };
}

/** The listing's units of the same kind (GET /api/v1/listings/{id}/comparables). */
export function useComparables(listingId: string, reads = true): Load<ComparablesView> {
  return useRead(`/api/v1/listings/${listingId}/comparables`, reads, EMPTY_COMPARABLES);
}

/** The newest floors the owner named (GET /api/v1/listings/{id}/floor-prices). */
export function useFloorPrices(listingId: string, reads = true): Load<FloorPricesBody> {
  return useRead(`/api/v1/listings/${listingId}/floor-prices`, reads, { items: [] });
}

/** Both reads of one call, made once and handed to the tab and its compact view. */
export interface CompareReads {
  comparables: Load<ComparablesView>;
  floors: Load<FloorPricesBody>;
}

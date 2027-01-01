"use client";
// Where the boxes of the Inventory screen leave the words that were not saved (row hop-hoi-mot-cach-tra-loi). The screen
// holds them (ways-back.tsx), outside the grid's region and the record: picking a status draws the whole region again, and
// a record closes. A box drawn without that screen only tells that it was not saved, as before.
import { createContext, useContext } from "react";

import type { GridView } from "@/components/candidate/grid-view";
import { recordIdIn } from "@/components/candidate/data-region";
import type { OnLeft } from "@/components/candidate/way-back";

import type { FoundUnit, UnitKeeper } from "../unit-search-types";

/** A view being named: a new one takes the grid's arrangement as it was when it was sent. */
export type ViewDraft = { name: string } & (
  { of: "save" | "saveAsNew"; view: GridView | null } | { of: "rename"; id: string; was: string }
);

/** `record`: the record the box stood in, by its address. */
export interface InRecord {
  record: string;
  listingId: string;
  unitNumber: string;
}
interface Person {
  userId: string;
  name: string;
}
/** `from`: who kept the unit when the box was read or as its answer told, so that the server still sees another change. */
export type KeeperDraft = InRecord & { from: Person | null; to: Person | null };
export type MoveDraft = InRecord & {
  code: string;
  chosen: FoundUnit;
  keeper: UnitKeeper | null;
  /** The version the move was sent over, so that a change made by someone else since is still seen; none once told of it. */
  version: number | undefined;
};

export interface InventoryWays {
  view: OnLeft<ViewDraft>;
  keeper: OnLeft<KeeperDraft>;
  move: OnLeft<MoveDraft>;
}

export const InventoryWaysContext = createContext<InventoryWays | null>(null);

export function useInventoryWaysBack(): InventoryWays | null {
  return useContext(InventoryWaysContext);
}

/** Whether the record a box stood in is the one the address has open. */
export const inItsRecord = ({ record }: InRecord): boolean =>
  recordIdIn(window.location.search) === record;

/** Asks the server whether a listing is still there: only a plain 404 says that it is not. */
export const listingThere = (id: string, of: "list-agent" | "events") => async () => {
  const res = await fetch(`/api/v1/listings/${encodeURIComponent(id)}/${of}`, {
    cache: "no-store",
  });
  return res.ok ? true : res.status === 404 ? false : null;
};

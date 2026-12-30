"use client";

// The four details of the open listing in its record (row 3g): legal status, furnished, financing and occupant type, and
// the grid's write the record borrows to edit them. Since VP10-4 they are edited in place with the rest of the record
// (listing-record-edit.tsx, one edit button, one «Lưu»); this file keeps what the details' edit is made of: the record's view of
// a listing as the grid last saved it, the draft of the four details and the change it sends.
import { createContext, useContext, type ReactNode } from "react";

import type { WriteOutcome } from "@/components/candidate/use-change";
import type { Listing, ListingFurnished, ListingOccupantType } from "@/generated/ontology";
import type { ProjectDraft } from "@/modules/company-config/ui";

import type { CellEditLabels } from "./cell-edit-copy";
import type { LastCalls } from "./record-parts/last-calls";
import { confirmationAge } from "../record";
import { detailText } from "../edit-rules";
import type { DetailsChange, Invalid, ListingChange, UnitBefore } from "../save-door";

/** The four details as the record holds them. */
export interface ListingDetails {
  /** Days since the last confirmation with the owner, when a save moved it (the record's confirmation line). */
  confirmedDays?: number | null | undefined;
  legalStatus?: string | undefined;
  furnished?: ListingFurnished | undefined;
  financing?: string | undefined;
  occupantType?: ListingOccupantType | undefined;
}

/** What a write asks when its turn comes; the writes of one listing wait for each other, so that may be long after the press. */
export interface WriteTurn {
  /** What else must be answered before it: a write of the same listing the grid does not know of. */
  ahead?: Promise<void> | undefined;
  /** Told the version it leaves over. False keeps it here: nothing is sent, and the write answers «fault». */
  leaves: (version: number) => boolean;
  /** The version the person had when what is sent was made, when that is not the press: a box opened again. */
  seen?: number | undefined;
}

/** The project of a waiting unit: as its field shows it, and as an undo gives it back (row DT-5). */
export interface ProjectHeld {
  draft: ProjectDraft;
  unit: UnitBefore;
}

/** A change of the project as it is sent: see `write` of DetailsEditApi. */
export interface ProjectSent {
  gives: ProjectHeld;
  read: ProjectHeld;
  began?: { project: UnitBefore["project"]; own: boolean };
}

/** What the grid lends the record to edit it: its one write, and the listing as last saved. */
export interface DetailsEditApi {
  /**
   * `via` names the record's move-to-Active button (row 15), whose move the door checks with readyToList. `project` comes
   * with a change of the project, which is no part of the listing: the one it gives, and the one the page read. `began`
   * is the project the page had read when the edit began, and whether the edit began from one sent from here instead;
   * absent for a press that is no edit, an undo. `remade` gives the change again when its turn comes, from what the
   * listing holds then: an earlier save it counted on may have failed. `turn` is asked then too (row NQ-C).
   */
  write: (
    id: string,
    change: ListingChange,
    at: string,
    via?: "record-ready",
    project?: ProjectSent,
    remade?: (held: Listing) => ListingChange,
    turn?: WriteTurn,
  ) => Promise<WriteOutcome>;
  saved: (id: string) => Listing | undefined;
  /**
   * The listing with the edits on their way over it, undefined when none is (row NQ-B): a box opened again meanwhile starts
   * from it. Absent on a door that answers at once.
   */
  onWay?: (id: string) => Listing | undefined;
  /** What the last saved write went over, read as soon as it is answered: what undoing that write goes back to. */
  before?: (id: string) => Listing | undefined;
  /**
   * The project of a waiting unit as last sent or saved, undefined once it failed or the page read the unit again since:
   * the answer of a save carries no project, so what the page read is behind until then (row NQ-B).
   */
  project?: (id: string) => ProjectHeld | undefined;
  /** The project the unit had when the turn of that same write came. */
  projectBefore?: (id: string) => ProjectHeld | undefined;
  /**
   * Why the server would not take the last write of a listing, when it answered that the change breaks a rule (VP10-4:
   * the record's edit puts the error under the part's input). Null after any other answer.
   */
  refusal?: (id: string) => Invalid | null;
  /**
   * Whether the last write of a listing saved and matched its unit to the catalog (row DT-5): the project is the
   * catalog's from then on, so undoing that save leaves it alone.
   */
  matched?: (id: string) => boolean;
  /** The calls sent from the record's call sheet: the sheet and the record may be gone before their answer (row NQ-B). */
  calls?: LastCalls;
  /**
   * Tells the record a listing changed, so it shows the saved details. `now`: the listing the server answered to a save that did
   * not go through `write`, a call recorded in the phone's sheet; the record goes on from it.
   */
  changed: (now?: Listing) => void;
  /** Moves on with every change: a new value of the context, so every open record reads `saved` again. */
  tick: number;
  /** Row 4's words of the grid's cells, for the record's quick edit on a phone (row 3d); without them it stays read-only. */
  editLabels?: CellEditLabels;
}

/** The grid's write lent to its records (row 3g); row 3h's unit attributes edit through it too. */
export const DetailsEditContext = createContext<DetailsEditApi | null>(null);

/** Lends the grid's write to every record it opens; without it a record is read-only. */
export function DetailsEditProvider({
  api,
  children,
}: {
  api: DetailsEditApi | null;
  children: ReactNode;
}) {
  return <DetailsEditContext.Provider value={api}>{children}</DetailsEditContext.Provider>;
}

/** The record's details of one listing: the saved ones when the grid saved it since the page was read. */
export function useListingDetails(id: string, read: ListingDetails): ListingDetails {
  const api = useContext(DetailsEditContext);
  const saved = api?.saved(id);
  return saved
    ? {
        confirmedDays: confirmationAge(saved.lastConfirmedAt, new Date()),
        legalStatus: saved.legalStatus,
        furnished: saved.furnished,
        financing: saved.financing,
        occupantType: saved.occupantType,
      }
    : read;
}

/** The status of one listing as the record shows it: the saved one when the record's button moved it (row 15). */
export function useListingStatus<S extends string>(id: string, read: S): S {
  const api = useContext(DetailsEditContext);
  return (api?.saved(id)?.standardStatus as S | undefined) ?? read;
}

/** The asking price of one listing as the record shows it: the saved one when the grid saved it since the page was read. */
export function useListingPrice(id: string, read: number | undefined): number | undefined {
  const api = useContext(DetailsEditContext);
  const saved = api?.saved(id);
  // A price is changed, never cleared: a saved listing without one keeps what the page read.
  return saved?.listPrice ?? read;
}

/**
 * A listing of the record as the grid last saved it: the version a write is checked against, the status and the price
 * (row 18b, S4-r6 t7). The page is not read again after most saves, so what it read is behind by one or more versions and
 * a write that carried it would be refused as someone else's edit. A page read again since holds a newer version and
 * stands. Every part of the record that writes through a door of its own reads its listing through this.
 */
export function asLastSaved<
  L extends {
    version?: number | undefined;
    standardStatus: string;
    listPrice?: number | undefined;
  },
>(listing: L, saved: Listing | undefined): L {
  if (!saved || listing.version === undefined || saved.version <= listing.version) return listing;
  return {
    ...listing,
    version: saved.version,
    standardStatus: saved.standardStatus,
    listPrice: saved.listPrice ?? listing.listPrice,
  };
}

/** `asLastSaved` from the grid that opened the record; outside one, the listing as it was read. */
export function useAsLastSaved<L extends Parameters<typeof asLastSaved>[0] & { id: string }>(
  listing: L,
): L {
  return asLastSaved(listing, useContext(DetailsEditContext)?.saved(listing.id));
}

/** The four details by their field (row 3h: «Còn thiếu» names them). */
export type DetailKey = "legalStatus" | "furnished" | "financing" | "occupantType";

/** The value of a choice that says the listing has none. */
export const DETAILS_NONE = "__none";

export type DetailsDraft = Record<DetailKey, string>;

/** The draft of the four details: what the record shows, a choice with none on DETAILS_NONE. */
export const detailsDraftOf = (d: ListingDetails): DetailsDraft => ({
  legalStatus: d.legalStatus ?? "",
  furnished: d.furnished ?? DETAILS_NONE,
  financing: d.financing ?? "",
  occupantType: d.occupantType ?? DETAILS_NONE,
});

/**
 * Whether typed words cannot be kept (longer than DETAILS_TEXT_LIMIT). Only a part the person changed is checked: words
 * already longer from an imported sheet do not block the save (row 3g).
 */
export const detailTooLong = (
  from: ListingDetails,
  key: "legalStatus" | "financing",
  text: string,
): boolean => text.trim() !== (from[key] ?? "") && !detailText(text).ok;

/** The change from what the record shows to the draft: only the parts that differ; null when nothing differs. */
export function detailsChangeOf(from: ListingDetails, draft: DetailsDraft): DetailsChange | null {
  const change: DetailsChange = { field: "details" };
  const legal = detailText(draft.legalStatus);
  const financing = detailText(draft.financing);
  if (legal.ok && legal.value !== (from.legalStatus ?? null)) change.legalStatus = legal.value;
  if (financing.ok && financing.value !== (from.financing ?? null))
    change.financing = financing.value;
  const furnished = draft.furnished === DETAILS_NONE ? null : (draft.furnished as ListingFurnished);
  if (furnished !== (from.furnished ?? null)) change.furnished = furnished;
  const occupant =
    draft.occupantType === DETAILS_NONE ? null : (draft.occupantType as ListingOccupantType);
  if (occupant !== (from.occupantType ?? null)) change.occupantType = occupant;
  return Object.keys(change).length > 1 ? change : null;
}

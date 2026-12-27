"use client";

// The saves of a listing's full record (rows 3g, 14a, 18b, NQ-A, NQ-B), wired in one place for every screen that shows it: the
// inventory grid, and a list that has no grid (listing-list-record.tsx). A record opened from either writes through one
// door, starts from the same versions and waits for the same answers.
import { useCallback, useMemo, useState } from "react";

import type { Listing } from "@/generated/ontology";

import { unitBefore } from "../save-door";

import type { DetailsEditApi } from "./listing-details-edit";
import type { FullRecordInput } from "./listing-record";
import { useLastCalls, type LastCalls } from "./record-parts/last-calls";
import { useListingCellEdit } from "./use-listing-cell-edit";

type CellEdit = Parameters<typeof useListingCellEdit>[0];

export interface RecordEditInput extends Omit<CellEdit, "versionOf" | "projectReadOf" | "onSaved"> {
  /** The records the page read: they say the version and the project of a listing the screen has no row for. */
  fullRecord: FullRecordInput | undefined;
  /** The calls sent from this page, on a screen that also sends some from outside its records; its own otherwise. */
  calls?: LastCalls;
}

export interface RecordEdit {
  /** The rows with the edits over them, the cell editors and what they ask. */
  edit: ReturnType<typeof useListingCellEdit>;
  /** Moves with every saved write, so what is drawn from a saved listing is drawn again. */
  tick: number;
  /** What the record's parts save through (`DetailsEditProvider`); null while the page gives no listings to edit. */
  api: DetailsEditApi | null;
}

export function useRecordEdit({ fullRecord, calls: given, ...cells }: RecordEditInput): RecordEdit {
  const { listings, labels } = cells;
  // The record also writes the unit's other listings, which the screen shows no row for (row 18b, S4-r6 t7).
  const versionOf = useCallback(
    (id: string) =>
      Object.values(fullRecord?.records ?? {})
        .flatMap((r) => r.listings)
        .find((l) => l.id === id)?.version,
    [fullRecord],
  );
  const projectReadOf = useCallback(
    (id: string) => {
      const waiting = Object.values(fullRecord?.records ?? {}).find((r) =>
        r.listings.some((l) => l.id === id),
      )?.unit.waiting;
      return waiting && unitBefore(waiting).project;
    },
    [fullRecord],
  );
  const [tick, setTick] = useState(0);
  // Any saved write re-renders an open record, so a detail saved on a cell shows there too (row 3g).
  const saved = useCallback(() => setTick((n) => n + 1), []);
  const edit = useListingCellEdit({ ...cells, versionOf, projectReadOf, onSaved: saved });
  const own = useLastCalls();
  const calls = given ?? own;
  // The record edits the open listing's details through the same door (row 3g); a save re-renders the record.
  const {
    writeListing,
    tookSaved,
    savedListing,
    listingOnWay,
    heldBefore,
    projectOf,
    projectBefore,
    refusalOf,
    matchedBy,
    sendsTick,
  } = edit;
  const changed = useCallback(
    (now?: Listing) => {
      if (now) tookSaved(now);
      saved();
    },
    [tookSaved, saved],
  );
  const api = useMemo<DetailsEditApi | null>(
    () =>
      listings && labels
        ? {
            write: writeListing,
            saved: savedListing,
            onWay: listingOnWay,
            before: heldBefore,
            project: projectOf,
            projectBefore,
            calls,
            refusal: refusalOf,
            matched: matchedBy,
            changed,
            tick,
            editLabels: labels,
          }
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sendsTick: `onWay` and `before` read a ref, so a save or an undo sent or answered must hand the open record a new value to start from
    [
      listings,
      labels,
      writeListing,
      savedListing,
      listingOnWay,
      heldBefore,
      projectOf,
      projectBefore,
      calls,
      refusalOf,
      matchedBy,
      changed,
      tick,
      sendsTick,
    ],
  );
  return { edit, tick, api };
}

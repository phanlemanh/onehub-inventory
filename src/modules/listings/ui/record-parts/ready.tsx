"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the ready-to-list button at the head of the freshness and completeness part.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
// Hỏi-9 (figure 7, B): ReadyToList names a state, so it is a label, not a button. While the listing is not on sale yet
// (Incomplete, Hold) every role sees the label at the end of part 4: ready, or not ready with what it misses in order.
// Beside it, only when ready and for a person with activateListing, the outline button MoveToStatus Active; it sends the
// move through the grid's write with `via: "record-ready"`, and the server checks the same rule (readyToList) again.
import { CheckIcon, CircleDashedIcon } from "lucide-react";
import { useContext, useState, type ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { runDoorChange, type WriteOutcome } from "@/components/candidate/use-change";

import { readyToList, type ReadyCondition } from "../../ready";
import { DetailsEditContext } from "../listing-details-edit";
import { READY_COPY, READY_STATUSES } from "../photos/copy";

import type { RecordAction, RecordPartProps } from "./types";

/** Whether the listing in view is one the label speaks for, and how ready it is. */
function readiness({ listing, data, isNewest }: RecordPartProps) {
  if (!isNewest || !READY_STATUSES.includes(listing.standardStatus)) return null;
  return readyToList({
    unitNumber: data.unit.unitNumber,
    listPrice: listing.listPrice,
    legalStatus: listing.legalStatus,
    occupantType: listing.occupantType,
  });
}

/** The ready-to-list label at the end of part 4; nothing for a listing on sale, sold or withdrawn. */
export function RecordReadyLabel(props: RecordPartProps): ReactNode {
  const ready = readiness(props);
  if (!ready) return null;
  const tx = props.listing.transaction;
  return (
    <span
      data-slot="record-ready-label"
      data-ready={ready.ready ? "" : undefined}
      className="flex flex-wrap items-center gap-x-2 gap-y-1"
    >
      {ready.ready ? (
        <Badge variant="success-light" size="lg">
          <CheckIcon aria-hidden="true" />
          {READY_COPY.ready(tx)}
        </Badge>
      ) : (
        <>
          <Badge variant="outline" size="lg">
            <CircleDashedIcon aria-hidden="true" />
            {READY_COPY.notReady(tx)}
          </Badge>
          <span data-slot="record-ready-missing" className="text-xs text-muted-foreground">
            {READY_COPY.lacking(ready.missing)}
          </span>
        </>
      )}
    </span>
  );
}

/** The move-to-Active button beside the label: only for a ready listing, in a record the grid lends its write to. */
export function useReadyAction(props: RecordPartProps): RecordAction | null {
  const api = useContext(DetailsEditContext);
  const [busy, setBusy] = useState(false);
  const ready = readiness(props);
  if (!api || !ready?.ready) return null;
  const { listing, data, keeper } = props;
  const tx = listing.transaction;
  const move = async () => {
    // What the server found missing, read from its refusal or from the listing as it keeps it now.
    let missing: readonly ReadyCondition[] = [];
    const write = async (): Promise<WriteOutcome> => {
      const outcome = await api.write(
        listing.id,
        { field: "standardStatus", standardStatus: "Active" },
        new Date().toISOString(),
        "record-ready",
      );
      api.changed();
      const why = api.refusal?.(listing.id) ?? null;
      if (why?.rule === "not-ready") missing = why.missing;
      else if (outcome === "conflict") {
        // Changed elsewhere since the record was drawn: the label is drawn again from the listing as it is now.
        const now = api.saved(listing.id);
        const again = now ? readyToList({ ...now, unitNumber: data.unit.unitNumber }) : null;
        if (again && !again.ready) missing = again.missing;
      }
      return outcome;
    };
    setBusy(true);
    await runDoorChange({
      done: READY_COPY.done(data.unit.unitNumber, tx),
      write,
      undone: "",
      failed: (why) =>
        missing.length > 0
          ? READY_COPY.refused(tx, missing)
          : READY_COPY.failed(tx, why === "refused" ? "fault" : why),
      undoFailed: () => "",
    });
    setBusy(false);
  };
  return {
    key: "ready",
    label: READY_COPY.button(tx),
    permission: "activateListing",
    mine: keeper === undefined || keeper === null || keeper.kind === "viewer",
    onSelect: () => void move(),
    busy,
  };
}

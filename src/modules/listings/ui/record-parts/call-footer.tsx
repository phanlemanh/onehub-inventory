"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the one button at the foot of the record, `record-footer`.
// Filled by row 14 `hom-nay` (AC-8, Hỏi-4). Only that row edits this file; the record frame reads it through ./order.ts.
// The list agent keeping the unit gets the call button (`RecordOwnerCall`) in every status of the listing (row DT-2,
// AC-1); everyone else gets nothing here, and the frame keeps AskListAgent for them. Row 14a (AC-1): with a work area of
// 800 or more at the press, the button turns the record to its call mode; narrower, it opens the same call result panel
// as Today, with the outcomes of the listing's status, each saved as one call (`writes="call"`, Hỏi-3).
import { PhoneIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useContext, useState } from "react";

import { useRecordAsk } from "@/components/candidate/data-region";
import { callAvailable, regionRoom } from "@/components/candidate/record-pin";
import { Button } from "@/components/ui/button";
import type { ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import type { ListingSaveDoor } from "../../save-door";
import { label } from "@/modules/company-config";
import { PermittedAction, useSessionRoles } from "@/modules/identity/ui";

import type { SampleKeeper } from "../../sample";
import { DetailsEditContext } from "../listing-details-edit";

import { CALL_COPY } from "./call-copy";
import { enterCallMode } from "./call-mode-store";
import { CallResultPanel, type CallListing } from "./call-result";

export interface CallFooterProps {
  listing: CallListing & Pick<Listing, "standardStatus">;
  keeper: SampleKeeper;
  unitName: string;
  /** Where the result is saved; the listing save door over HTTP unless a test gives another. */
  door?: ListingSaveDoor;
}

const words = (code: ConceptCode) => label(code);

/**
 * Whether the foot of the record carries the call button (`RecordOwnerCall`): the list agent who keeps the unit, whatever
 * the listing's status (row DT-2, AC-1). The status decides which outcomes the call offers, never whether it is there.
 */
export function callFooterShown(roles: readonly string[], keeper: SampleKeeper): boolean {
  return roles.includes("ListAgent") && keeper?.kind === "viewer";
}

/** The phone layout's edge, the stylesheet's `md` breakpoint (use-phone-layout.ts). */
const PHONE_BELOW_PX = 768;

export function RecordCallFooter({ listing, keeper, unitName, door }: CallFooterProps) {
  const roles = useSessionRoles();
  const router = useRouter();
  const calls = useContext(DetailsEditContext)?.calls;
  const { ask, dialog } = useRecordAsk();
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"bottom" | "right">("right");
  if (!callFooterShown(roles, keeper)) return null;
  return (
    <PermittedAction action="updateListing">
      <div data-slot="record-footer" className="flex flex-col gap-2 border-t bg-background p-4">
        <Button
          size="lg"
          className="w-full"
          data-action="updateListing"
          data-slot="record-call-open"
          onClick={() => {
            // The call takes the place of the record's body: what is typed there is asked about first (row NQ-B).
            if (callAvailable(regionRoom())) return ask(() => enterCallMode(listing.id));
            // Below 768 at the press the panel is the bottom sheet, as Today opens it: a side sheet there leaves the
            // outcomes too narrow (E1U, round 1).
            setSide(window.innerWidth < PHONE_BELOW_PX ? "bottom" : "right");
            setOpen(true);
          }}
        >
          <PhoneIcon aria-hidden="true" />
          {CALL_COPY.open}
        </Button>
      </div>
      {dialog}
      {open ? (
        <CallResultPanel
          listing={listing}
          unitName={unitName}
          words={words}
          writes="call"
          side={side}
          {...(door ? { door } : {})}
          {...(calls ? { calls } : {})}
          open
          onClose={() => setOpen(false)}
          onDone={(outcome) => {
            // A saved call may change the listing: the record reads it again.
            if (outcome.kind !== "no-answer") router.refresh();
          }}
        />
      ) : null}
    </PermittedAction>
  );
}

"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the one button at the foot of the record, `record-footer`.
// Filled by row 14 `hom-nay` (AC-8, Hỏi-4). Only that row edits this file; the record frame reads it through ./order.ts.
// The list agent keeping the unit gets the call button (`RecordOwnerCall`) in every status of the listing (row DT-2,
// AC-1); everyone else gets nothing here, and the frame keeps AskListAgent for them. Row 14a (AC-1): where the record stands
// beside its rows, the button turns it to its call mode, however narrow the rows are (row hom-nay-dung-khung-chung: no
// second panel over the first, decision 0024); on a phone it opens the sheet Today opens there.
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
import { CallSavedContext } from "./call-saved";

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

export function RecordCallFooter({ listing, keeper, unitName, door }: CallFooterProps) {
  const roles = useSessionRoles();
  const router = useRouter();
  const calls = useContext(DetailsEditContext)?.calls;
  const onSaved = useContext(CallSavedContext);
  const { ask, dialog } = useRecordAsk();
  const [open, setOpen] = useState(false);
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
            if (callAvailable(window.innerWidth, regionRoom()))
              return ask(() => enterCallMode(listing.id));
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
          {...(door ? { door } : {})}
          {...(calls ? { calls } : {})}
          open
          // By name: a browser that gives a pressed button no focus (Safari) would send the keyboard to the record's name.
          returnFocus={() => document.querySelector('[data-slot="record-call-open"]')}
          onClose={() => setOpen(false)}
          onDone={(call, still) => {
            if (onSaved) return onSaved(call, still);
            // A saved call may change the listing: the record reads it again.
            router.refresh();
          }}
        />
      ) : null}
    </PermittedAction>
  );
}

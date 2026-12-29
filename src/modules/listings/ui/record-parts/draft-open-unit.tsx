"use client";
// The ways on from a unit that already has an open listing (row 12, AC-3; row DT-6, AC-7): «Mở hồ sơ», and in the draft
// the ask (label AskListAgent) when somebody else keeps it. Asking only writes the message and opens the device's share sheet: the
// person picks where and presses send (SP-3). The sentence itself stands under the input that names the unit (T8).
import { useState, type MouseEvent, type ReactNode } from "react";

import { useActionPermission } from "@/components/candidate/action-permission";
import { openRecordAddress, openSavedRecordAddress } from "@/components/candidate/data-region";
import { notifyResult } from "@/components/templates/notify";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { openShare, sharedText } from "@/lib/share";
import { cn } from "@/lib/utils";
import { label } from "@/modules/company-config";

import { askListAgentMessage } from "../../messages";
import type { UnitKeeper } from "../../unit-search-types";
import { ASK_COPY } from "../ask-copy";
import { QUERY_WORD } from "../query-words";

import { DRAFT_COPY } from "./draft-copy";

/**
 * A link to the open listing's record: the same panel turns to it; a modified click opens the record on this page in a
 * new tab (the record's own address, like «Chép đường dẫn»). What is typed in the open record is asked about first; only
 * the unit's own draft passes `inDraft`, which goes straight: it holds nothing but the name of that very unit.
 */
export function OpenRecordLink({
  listingId,
  asButton = false,
  inDraft = false,
}: {
  listingId: string;
  asButton?: boolean;
  inDraft?: boolean;
}) {
  const href = `?${QUERY_WORD.record}=${encodeURIComponent(listingId)}`;
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (inDraft) openSavedRecordAddress(listingId);
    else openRecordAddress(listingId);
  };
  return (
    <a
      href={href}
      onClick={open}
      data-slot="draft-open-record"
      data-asks-itself
      className={
        asButton
          ? cn(buttonVariants({ variant: "outline", size: "sm" }))
          : "text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline"
      }
    >
      {DRAFT_COPY.openRecord}
    </a>
  );
}

export interface OpenUnitNoteProps {
  /** The unit as the message to its list agent names it. */
  unit: { unitNumber: string; buildingName: string };
  listingId: string;
  /** Who keeps the open listing; null: nobody; undefined: the answer did not say. */
  keeper: UnitKeeper | null | undefined;
  /** Whether this place offers to ask the list agent: the draft only. */
  ask: boolean;
  /** The draft holds more than the unit's name (row NQ-C, AC-7): «Mở hồ sơ» then asks before it is dropped. */
  asksFirst: boolean;
}

export function OpenUnitNote({
  unit,
  listingId,
  keeper,
  ask,
  asksFirst,
}: OpenUnitNoteProps): ReactNode {
  const permitted = useActionPermission();
  const [failed, setFailed] = useState<string | null>(null);
  const asks = ask && keeper && !keeper.self && permitted("viewListings", false);
  // The share sheet is opened inside the click, before any await: a device refuses a share that lost the gesture.
  const share = () => {
    const message = askListAgentMessage(
      { id: listingId, ...unit },
      label("Unit"),
      window.location.origin,
    );
    void openShare(message, navigator).then((outcome) => {
      if (outcome === "da-chep") notifyResult({ message: ASK_COPY.copied });
      setFailed(outcome === "loi" ? sharedText(message) : null);
    });
  };
  return (
    <div data-slot="draft-open-unit" className="flex w-full flex-col gap-2 py-1">
      <div className="flex flex-wrap items-center gap-2">
        <OpenRecordLink listingId={listingId} asButton inDraft={!asksFirst} />
        {asks ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-slot="draft-ask-list-agent"
            onClick={share}
          >
            {label("AskListAgent")}
          </Button>
        ) : null}
      </div>
      {failed === null ? null : (
        <>
          <p role="alert" className="text-sm text-destructive">
            {ASK_COPY.failed}
          </p>
          <Textarea readOnly aria-label={ASK_COPY.messageLabel} value={failed} rows={3} />
        </>
      )}
    </div>
  );
}

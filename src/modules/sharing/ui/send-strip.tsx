"use client";

// The selection strip of Inventory (roadmap row 16, lối C2, state table ST-inv-selecting, ST-inv-not-sendable,
// ST-inv-limit): how many units are ticked, how many of them cannot be sent, «Gửi cho khách (m)» and «Bỏ chọn». The shape
// is the bulk bar of ReUI data-grid-virtualization-1 (chosen at the scope gate, _acceptance/gui-link/chung-minh-man.md):
// the count on the left, the actions on the right. Over the limit of one link the send button stays focusable, says it
// is unavailable (aria-disabled) and the strip says why; a press then does nothing. On a phone the same strip sits as a
// bar at the foot of the screen, above the App Shell's bottom bar.
import type { ReactElement } from "react";

import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";

import { SEND_MAX_LISTINGS } from "../send";
import type { SendPick } from "../pick";

import { SEND_COPY } from "./send-copy";

export interface SendStripProps {
  pick: SendPick;
  /** The label of a unit, lower case (concept words come from label() at the page). */
  unitWord: string;
  onSend(): void;
  onClear(): void;
  /** «strip»: under the grid's toolbar; «bar»: a phone's bar above the bottom bar. */
  place?: "strip" | "bar";
}

const PLACE = {
  strip:
    "flex flex-wrap items-center justify-between gap-3 border-y border-border bg-muted/40 px-4 py-2.5",
  bar: "fixed inset-x-0 bottom-14 z-20 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background px-4 py-2 md:hidden [body[data-record-full]_&]:hidden",
} as const;

/** The strip, or nothing when no unit is ticked. */
export function SendStrip({ pick, unitWord: u, onSend, onClear, place = "strip" }: SendStripProps) {
  if (pick.picked === 0) return null;
  // The phone's bar is pressed by a finger: each button keeps the store's size inside a 44 × 44 px target (vung-cham-44).
  const target = (button: ReactElement) =>
    place === "bar" ? <TouchTarget phoneOnly>{button}</TouchTarget> : button;
  const notSendable = pick.excluded.length;
  const sendable = pick.sendable.length;
  const strip = (
    <div data-slot="send-strip" data-place={place} className={PLACE[place]}>
      <div className="flex flex-col gap-1">
        <p role="status" className="flex flex-wrap items-center gap-2 text-sm">
          <span data-slot="send-strip-picked" className="font-medium tabular-nums">
            {SEND_COPY.stripPicked(pick.picked, u)}
          </span>
          {notSendable > 0 ? (
            <>
              <span
                aria-hidden="true"
                className="size-1 shrink-0 rounded-full bg-muted-foreground/40"
              />
              <span
                data-slot="send-strip-not-sendable"
                className="text-muted-foreground tabular-nums"
              >
                {SEND_COPY.stripNotSendable(notSendable, u)}
              </span>
            </>
          ) : null}
        </p>
        {pick.over > 0 ? (
          <p data-slot="send-strip-limit" className="text-xs text-destructive">
            {SEND_COPY.limit(SEND_MAX_LISTINGS, pick.over, u)}
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        {target(
          <Button
            size="sm"
            data-slot="send-strip-send"
            aria-disabled={pick.canSend ? undefined : true}
            onClick={() => {
              if (pick.canSend) onSend();
            }}
          >
            {SEND_COPY.sendToCustomer(sendable)}
          </Button>,
        )}
        {target(
          <Button size="sm" variant="ghost" data-slot="send-strip-clear" onClick={onClear}>
            {SEND_COPY.clear}
          </Button>,
        )}
      </div>
    </div>
  );
  if (place === "strip") return strip;
  // On a phone the bar floats over the end of the list: the same room in the page's flow, so the last card can still
  // scroll out from under it.
  return (
    <>
      <div aria-hidden="true" data-slot="send-strip-room" className="h-14 md:hidden" />
      {strip}
    </>
  );
}

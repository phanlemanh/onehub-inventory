"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the net-to-seller line under the summary, with the fee schedule it used.
// Filled by row 19b `lich-su-muc-thue-phi`. Only that row edits this file; the record frame reads it through ./order.ts.
// The words come composed from the inventory page (view.netBasis): the listings module reads no fee schedule itself.
import type { ReactNode } from "react";

import { Badge } from "@/components/reui/badge";

import type { RecordPartProps } from "./types";

/**
 * Part 3: «… · theo mức từ <ngày>: <switched-on items>», with the «old schedule» mark when the schedule it used is no
 * longer the one in force. No button. Nothing — no heading, rule or gap — without a line (no price, no fee inclusion, a
 * lease) or when the record shows an earlier listing than the grid row's.
 */
export function RecordNet({ view, isNewest }: RecordPartProps): ReactNode {
  const line = view.netBasis;
  if (!line || !isNewest) return null;
  return (
    <p
      data-slot="record-net-line"
      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
    >
      <span>{line.text}</span>
      {line.oldWord ? <Badge variant="warning-light">{line.oldWord}</Badge> : null}
    </p>
  );
}

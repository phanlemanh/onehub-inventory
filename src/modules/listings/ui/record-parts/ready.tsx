"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the «Sẵn sàng bán» button at the head of the freshness and completeness part.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
import type { RecordAction } from "./types";

/** Empty until row 15 fills it: asks for no button. */
export function useReadyAction(): RecordAction | null {
  return null;
}

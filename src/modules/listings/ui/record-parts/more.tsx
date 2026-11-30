"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the actions on the whole record in the record head's «…» («Gắn sang căn khác»).
// Filled by row 12 `them-can`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
import type { RecordAction } from "./types";

/** Empty until row 12 fills it: asks for no button. */
export function useMoreActions(): readonly RecordAction[] {
  return [];
}

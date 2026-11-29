"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the «Đã xác nhận với chủ nhà» button at the head of the open listing part.
// Filled by row 3c `lich-su-cua-can`. Only that row edits this file; the record frame reads it through ./order.ts and draws the
// button itself (an outline button, or a menu item), so the row chooses what the button does, never how it looks.
import type { RecordAction } from "./types";

/** Empty until row 3c fills it: asks for no button. */
export function useConfirmAction(): RecordAction | null {
  return null;
}

"use client";
// Draft slot of the unit record template (design/patterns/ho-so-can.md, draft state): the one button at the foot of a new
// record, which saves it. The frame draws it as the record's one primary button.
// Filled by row 12 `them-can` (hàng 12). Only that row edits this file; the record frame reads it through ./order.ts.
import type { RecordAction } from "./types";

/**
 * Whether this slot is filled. Row 12 sets it with the hook below: until then the inventory head keeps the import
 * button and no draft opens (VP10-4, Hỏi-2: a save button that cannot save is a dead end).
 */
export const DRAFT_SAVE_FILLED = false;

/** Empty until row 12 fills it: asks for no button. */
export function useDraftSave(): RecordAction | null {
  return null;
}

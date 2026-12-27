"use client";
// Draft slot of the unit record template (design/patterns/ho-so-can.md, draft state): the one button at the foot of a new
// record, which saves it. The frame draws it as the record's one primary button.
// Filled by row 12 `them-can` (hàng 12). Only that row edits this file; the record frame reads it through ./order.ts.
//
// The button's word is label SaveListing: the owner chose it over CreateListing for the draft's foot (question A-2,
// 06/12); CreateListing stays the inventory head's word. While the save runs the frame turns the button off and says
// «Đang lưu…».
import { useRouter } from "next/navigation";

import { label } from "@/modules/company-config";

import { moveCursorNextFrame } from "./draft-cursor";
import { focusFirstInvalid } from "./draft-focus";
import { useKeeperRequired } from "./draft-keeper";
import { submitDraft } from "./draft-submit";
import { openSavedRecord, useDraft } from "./draft-state";
import type { RecordAction } from "./types";

/**
 * Whether this slot is filled. Row 12 fills it: the inventory head offers the add button instead of the import button
 * and the draft opens (VP10-4, Hỏi-2).
 */
export const DRAFT_SAVE_FILLED = true;

/** The draft's panel while it is still a draft; a saved record has left this mode. */
const DRAFT_PANEL = '[data-slot="record-panel"][data-record-mode="draft"]';

/**
 * Saves the draft in the browser: its fetch, its network state, whether the session must choose the keeper, and the
 * record of the new listing opened after. A press that was refused puts the cursor on the line that says why (A-7),
 * once the draft has drawn that line.
 */
export async function submitInBrowser(refresh: () => void, keeperRequired: boolean): Promise<void> {
  const answered = await submitDraft({
    fetch: (input, init) => fetch(input, init),
    online: () => navigator.onLine,
    open: (id) => openSavedRecord(id, refresh),
    left: refresh,
    keeperRequired,
  });
  // Left meanwhile: the draft on the page, if any, is another one.
  if (answered === false) return;
  moveCursorNextFrame(() => {
    const panel = document.querySelector(DRAFT_PANEL);
    if (panel) focusFirstInvalid(panel);
  });
}

/** The foot button of the draft: saves it through createListing; busy while the save runs. */
export function useDraftSave(): RecordAction | null {
  const draft = useDraft();
  const router = useRouter();
  const keeperRequired = useKeeperRequired();
  return {
    key: "save-listing",
    label: label("SaveListing"),
    permission: "createListing",
    busy: draft.saving,
    onSelect: () => void submitInBrowser(router.refresh, keeperRequired),
  };
}

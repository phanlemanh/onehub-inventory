// The order of the unit record (VP10 slice 2): the one list the record frame reads. It follows the table «Thứ tự phần»
// of design/patterns/ho-so-can.md, which the owner set at the scope gate on 29/11 (Hỏi-1: the photo part after the open
// listing); src/modules/listings/ui/record-parts/khuon.test.ts holds the two together. The frame imports slot files only
// through this list, so a row filling its slot edits its own file and no frame file.
import type { ComponentType } from "react";

import { RecordCallFooter, type CallFooterProps } from "./call-footer";
import { CallMode, type CallModeProps } from "./call-mode";

/** Whether the record of a listing is in its call mode (row 14a): the frame reads the slot's state through this door. */
export { useCallModeOf } from "./call-mode-store";
/** The draft and how it opened, with the rule that says whether closing it would lose something (row NQ-C). */
export { draftTyped } from "./draft-rules";
export { resetDraft, useDraft, useDraftStart } from "./draft-state";
import { useConfirmAction } from "./confirm";
import { DraftOffer } from "./draft-offer";
import { DRAFT_SAVE_FILLED, useDraftSave } from "./draft-save";
import { useDraftSummary, type DraftSummary } from "./draft-summary";
import { forgetPickedListing, setPickedListing } from "./more-in-view";
import { DraftUnit } from "./draft-unit";
import { RecordHistory } from "./history";
import { UnkeptFoot } from "./claim";
import { ChangeKeeperDialog, withKeeperChange } from "./keeper-change";
import { useMoreActions } from "./more";
import { RecordNet } from "./net";
import { RecordOwner } from "./owner";
import { RecordPhotoManager } from "./photo-manager";
import { RecordPhotos } from "./photos";
import { RecordQuickEdit, useQuickEdit, type QuickEdit } from "./quick-edit";
import { RecordReadyLabel, useReadyAction } from "./ready";
import { RecordUnread } from "./record-unread";
import { RecordReuse } from "./reuse";
import type { DraftPartProps, RecordAction, RecordMenuItem, RecordPartProps } from "./types";

/** A part the frame draws itself (the summary, the unit, the listings): rows add to it only through a button slot. */
export interface FramePart {
  slot: string;
  owner: "frame";
}

/** A part one row fills: the frame places its component, which renders nothing until the row fills it. */
export interface SlotPart {
  slot: string;
  owner: "slot";
  /** The roadmap row that fills it. */
  row: string;
  Component: ComponentType<RecordPartProps>;
}

export type RecordPart = FramePart | SlotPart;

/** The ten parts of the unit record, top to bottom. `slot` is the part's `data-slot` on the page. */
export const RECORD_PARTS: readonly RecordPart[] = [
  { slot: "record-photos", owner: "slot", row: "15", Component: RecordPhotos },
  { slot: "record-summary", owner: "frame" },
  { slot: "record-net", owner: "slot", row: "19b", Component: RecordNet },
  { slot: "listing-confirmation", owner: "frame" },
  { slot: "listing-unit", owner: "frame" },
  { slot: "listing-offer", owner: "frame" },
  { slot: "record-photo-manager", owner: "slot", row: "15", Component: RecordPhotoManager },
  { slot: "listings-of-unit", owner: "frame" },
  { slot: "record-owner", owner: "slot", row: "13", Component: RecordOwner },
  { slot: "listing-history", owner: "slot", row: "3c", Component: RecordHistory },
];

/** The button slots: where a row asks the frame for a button, and which row fills each. */
export const RECORD_BUTTON_SLOTS = {
  /** At the end of the freshness and completeness part, beside its label (row 15: the move-to-Active button). */
  ready: { slot: "record-ready", row: "15", use: useReadyAction },
  /** At the head of the open listing part, before the edit button (row 3c: the confirmed-with-owner button). */
  confirm: { slot: "record-confirm", row: "3c", use: useConfirmAction },
} as const satisfies Record<
  string,
  { slot: string; row: string; use: (props: RecordPartProps) => RecordAction | null }
>;

/** At the end of the freshness and completeness part (row 15, Hỏi-9): the ready-to-list label of a listing not on sale. */
export const RECORD_READY_LABEL: {
  slot: string;
  row: string;
  Component: ComponentType<RecordPartProps>;
} = { slot: "record-ready-label", row: "15", Component: RecordReadyLabel };

/** The record head's «…» (row 12: «Gắn sang căn khác»). */
export const RECORD_MORE: {
  slot: string;
  row: string;
  use: (props: RecordPartProps) => readonly RecordMenuItem[];
} = {
  slot: "record-more",
  row: "12",
  // Row 18d puts its change-keeper item into row 12's list, before the removal.
  use: (props) => withKeeperChange(useMoreActions(props), props),
};

/** Inside the summary, around the price and the status (row 3d: change them in place on a phone). */
export const RECORD_QUICK_EDIT: {
  slot: string;
  row: string;
  Component: ComponentType<RecordPartProps>;
  use: (props: RecordPartProps) => QuickEdit;
} = { slot: "record-quick-edit", row: "3d", Component: RecordQuickEdit, use: useQuickEdit };

/**
 * A draft slot of a new record (VP10-4, design/patterns/ho-so-can.md, draft state): its rows stand inside one of the
 * frame's parts, which shows only while the slot gives something.
 */
export interface DraftSlot {
  slot: string;
  /** The frame part (a row of «Thứ tự phần») whose rows the slot gives. */
  part: string;
  row: string;
  Component: ComponentType<DraftPartProps>;
}

/** The draft slots, top to bottom, in the order of the read record's parts. */
export const RECORD_DRAFT_PARTS: readonly DraftSlot[] = [
  { slot: "draft-unit", part: "listing-unit", row: "12", Component: DraftUnit },
  { slot: "draft-offer", part: "listing-offer", row: "12", Component: DraftOffer },
  { slot: "record-reuse", part: "listings-of-unit", row: "12", Component: RecordReuse },
];

/** The one button at the foot of the draft (row 12: label SaveListing), drawn by the frame as the record's primary button. */
export const RECORD_DRAFT_SAVE: {
  slot: string;
  row: string;
  filled: boolean;
  use: (props: DraftPartProps) => RecordAction | null;
} = { slot: "draft-save", row: "12", filled: DRAFT_SAVE_FILLED, use: useDraftSave };

/** Inside the draft's summary (row 12): «project · kind of property» of the chosen unit and the typed price (AC-1). */
export const RECORD_DRAFT_SUMMARY: {
  slot: string;
  row: string;
  use: (props: DraftPartProps) => DraftSummary | null;
} = { slot: "draft-summary", row: "12", use: useDraftSummary };

/** Row 12: the body writes the listing in view here, so the head's «…» acts on it (more-in-view.ts, decision -54). */
export const RECORD_MORE_IN_VIEW: {
  slot: string;
  row: string;
  pick: (viewId: string, listingId: string) => void;
  forget: (viewId: string) => void;
} = { slot: "record-more", row: "12", pick: setPickedListing, forget: forgetPickedListing };

/** The one button at the foot of the record, `record-footer` (row 14, AC-8): the call button (`RecordOwnerCall`) for the unit's list agent. */
export const RECORD_CALL_FOOTER: {
  slot: "record-footer";
  row: "14";
  Component: ComponentType<CallFooterProps>;
} = { slot: "record-footer", row: "14", Component: RecordCallFooter };

/** The record's call mode (row 14a, ghi-cuoc-goi): drawn in place of the reading parts while the record is in it. */
export const RECORD_CALL_MODE: {
  slot: "record-call-mode";
  row: "14a";
  Component: ComponentType<CallModeProps>;
} = { slot: "record-call-mode", row: "14a", Component: CallMode };

/** Row hom-nay-dung-khung-chung: in place of the reading parts, where the page could not read the unit's record. */
export const RECORD_UNREAD: {
  slot: "record-unread";
  row: "hom-nay-dung-khung-chung";
  Component: ComponentType;
} = { slot: "record-unread", row: "hom-nay-dung-khung-chung", Component: RecordUnread };

/**
 * Row 18d (nhan-can-va-doi-nguoi-giu): the foot of an open unit nobody keeps (the claim button for a person who may
 * claim it), and the change-keeper box the record head's «…» opens, which stands in the record.
 */
export const RECORD_KEEPER: {
  row: "18d";
  Foot: typeof UnkeptFoot;
  ChangeBox: typeof ChangeKeeperDialog;
} = { row: "18d", Foot: UnkeptFoot, ChangeBox: ChangeKeeperDialog };

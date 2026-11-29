// The order of the unit record (VP10 slice 2): the one list the record frame reads. It follows the table «Thứ tự phần»
// of design/patterns/ho-so-can.md, which the owner set at the scope gate on 29/11 (Hỏi-1: the photo part after the open
// listing); src/modules/listings/ui/record-parts/khuon.test.ts holds the two together. The frame imports slot files only
// through this list, so a row filling its slot edits its own file and no frame file.
import type { ComponentType } from "react";

import { useConfirmAction } from "./confirm";
import { RecordHistory } from "./history";
import { useMoreActions } from "./more";
import { RecordNet } from "./net";
import { RecordOwner } from "./owner";
import { RecordPhotoManager } from "./photo-manager";
import { RecordPhotos } from "./photos";
import { RecordQuickEdit } from "./quick-edit";
import { useReadyAction } from "./ready";
import type { RecordAction, RecordPartProps } from "./types";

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
  /** At the head of the freshness and completeness part (row 15: the ready-to-list button). */
  ready: { slot: "record-ready", row: "15", use: useReadyAction },
  /** At the head of the open listing part, before the edit button (row 3c: the confirmed-with-owner button). */
  confirm: { slot: "record-confirm", row: "3c", use: useConfirmAction },
} as const satisfies Record<
  string,
  { slot: string; row: string; use: (props: RecordPartProps) => RecordAction | null }
>;

/** The record head's «…» (row 12: «Gắn sang căn khác»). */
export const RECORD_MORE: {
  slot: string;
  row: string;
  use: (props: RecordPartProps) => readonly RecordAction[];
} = { slot: "record-more", row: "12", use: useMoreActions };

/** Inside the summary, around the price and the status (row 3d: change them in place on a phone). */
export const RECORD_QUICK_EDIT: {
  slot: string;
  row: string;
  Component: ComponentType<RecordPartProps>;
} = { slot: "record-quick-edit", row: "3d", Component: RecordQuickEdit };

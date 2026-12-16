// The unit record template (VP10 slice 2, design/patterns/ho-so-can.md): what every slot of the unit record receives,
// and how a slot asks for a button without drawing it. The record frame draws every slot button itself — an outline
// button at a section head, a menu item in the record head's «…» — so no row can add a second primary button to the
// record (owner, 27/11: «mỗi khung nhìn một nút chính, ngăn là khung nhìn riêng»).
// A slot part is a plain function component that returns nothing when it has nothing to show: the frame calls the
// photos part directly to draw the phone's edge-to-edge frame only around real content.
import type { ReactNode } from "react";

import type { PermissionAction } from "@/components/candidate/action-permission";
import type { RemoveChange } from "@/components/candidate/row-actions";

import type { Keeper } from "../../inventory-data";
import type { ListingView } from "../listing-record";
import type { ListingRecordData, RecordLabels, RecordListing } from "../listing-record-full";

/**
 * The words a slot shows, by concept code (ontology/labels.yaml), as the page built them with label() — the company's
 * own labels kept. Plain data, so the server page can hand it into the client record. A word with a lease variant is
 * also under `lease:<code>`. The record's other words stay in RecordLabels; slots read theirs here (G-3011-27).
 */
export type RecordWords = Readonly<Record<string, string>>;

/** What the frame hands every slot: the listing in view, its unit and listings, and where the record stands. */
export interface RecordPartProps {
  /** The grid row the record opened from. */
  view: ListingView;
  /** The unit and all its listings, newest first. */
  data: ListingRecordData;
  /** The listing the record shows now (the newest, or an earlier one the person turned to). */
  listing: RecordListing;
  /** Whether the listing in view is the unit's newest listing. */
  isNewest: boolean;
  /** Whether the listing in view is still open (not sold, not withdrawn). */
  open: boolean;
  /**
   * Who keeps the listing in view, as the viewer sees it: null when no one keeps it. Row 15 reads it as the own scope of
   * the photo and ready buttons. Absent where the page does not say (a sample screen, a check's sample props), which
   * reads as kept by nobody.
   */
  keeper?: Keeper | null;
  /**
   * Row 18b (AC-9): who keeps each listing of the company, by listing id, so the record head's «…» reads the holder of
   * the listing in view when the body turned to an earlier one. Absent where the page does not say.
   */
  keepers?: Readonly<Record<string, Keeper>>;
  /** The words of the slots, from the page; absent on a sample screen, where a slot that needs words draws nothing. */
  words?: RecordWords;
  /**
   * Row 18b: the listings the viewer can see were sent to a customer in a link (the sharing module's answer, joined by
   * the page); the remove-unit item (RemoveListing) is not offered on them. Absent where the page does not say: the server still refuses.
   */
  sent?: readonly string[];
}

/**
 * One thing a slot asks the frame to offer: the frame draws it as an outline button (section head) or a menu item
 * (record head «…»), through the permission table. A slot never passes a drawn button.
 */
export interface RecordAction {
  /** Stable key, also the button's `data-action-key`. */
  key: string;
  /** The button's words, from the module's copy or the label table. */
  label: string;
  /** An icon before the words; decorative, hidden from screen readers. */
  icon?: ReactNode;
  /** The permission table's action the button runs; the frame shows it only when the session may. */
  permission: PermissionAction;
  /** Whether the record in view is the session's own (for own-scope actions). */
  mine?: boolean;
  /** Runs the action. */
  onSelect: () => void;
  /** While true the button is turned off and reads «Đang lưu…» (owner, 27/11, question (e)). */
  busy?: boolean;
  /** A removal: last in a menu, in red, behind a confirmation (the «…» rule). */
  destructive?: boolean;
}

/**
 * What the frame hands every draft slot of a new record (VP10-4, the draft state): the record's words. A draft has no unit
 * and no listing yet; row 12, which fills the draft slots, reads what it needs through its module's public door.
 */
export interface DraftPartProps {
  labels: RecordLabels;
}

/**
 * Row 18b: a removal of the whole record, offered only in the record head's «…»: last, in red, behind the shared
 * confirmation (row-actions.tsx), never as a section button.
 */
export interface RecordRemoval extends Omit<RecordAction, "onSelect"> {
  remove: RemoveChange;
  onSelect?: never;
}

/** One item of the record head's «…»: an action, or a removal (row 18b). */
export type RecordMenuItem = RecordAction | RecordRemoval;

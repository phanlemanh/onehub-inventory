"use client";

// Rows ticked on a grid for one action of the screen (roadmap row 16, lối C2): the grid draws the ticks — the store's
// tick box in the number column on a computer, the card's tile on a phone — and the screen around it owns what they do
// (Inventory: send the ticked units to a customer). A grid with no pick around it draws no tick at all.
import { createContext, useContext, type ReactNode } from "react";

import type { RecordView } from "./record-panel";

// The address of what a pick opens (`?them=1&gui=1`, a draft of the second kind in the record panel): the screen opens
// it from its strip and closes it once done; the panel itself is still shown only through DataRegion's `record`.
export {
  closeSendAddress as closePickAddress,
  openSendAddress as openPickAddress,
  useSendOpen as usePickOpen,
} from "./record-panel";

export interface RowPick {
  /** Whether the row is ticked. */
  ticked(id: string): boolean;
  /** Ticks the row, or unticks it. */
  toggle(id: string): void;
  /** The header box: ticks every row shown, or unticks them when all are ticked; rows not shown keep their tick. */
  toggleShown(ids: readonly string[]): void;
  /** How many rows are ticked, shown or not. */
  count: number;
  /** The name of one row's box, from the row's code («Chọn căn 1101»). */
  label(code: string): string;
  /** The name of the header box («Chọn tất cả căn đang hiện»). */
  labelAll: string;
  /** The strip under the grid's toolbar while any row is ticked (on a computer; a phone has its own bar). */
  strip: ReactNode;
  /** What the pick opens in the record panel's draft slot while its address is open; null otherwise. */
  draft: RecordView | null;
}

const RowPickContext = createContext<RowPick | null>(null);

/** Gives the grid inside a pick. */
export function RowPickProvider({ value, children }: { value: RowPick; children: ReactNode }) {
  return <RowPickContext.Provider value={value}>{children}</RowPickContext.Provider>;
}

/** The pick around this grid, or null when the screen asked for none. */
export function useRowPick(): RowPick | null {
  return useContext(RowPickContext);
}

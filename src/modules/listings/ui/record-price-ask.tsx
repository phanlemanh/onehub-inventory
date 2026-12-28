"use client";
// The question the unit record's edit state asks before a price moves by more than the asking threshold (row
// gia-chua-ro-don-vi, AC-3): the grid's own words (cell-edit-copy.ts), in the place of the foot's «Thôi» and «Lưu».
import type { ReactNode } from "react";

import { useOwnPress } from "@/components/candidate/own-press";
import { Button } from "@/components/ui/button";

import { priceSwing } from "../edit-rules";

import { CELL_EDIT_COPY as COPY } from "./cell-edit-copy";

export interface PriceMove {
  from: number;
  to: number;
}

export interface RecordPriceAskProps {
  move: PriceMove;
  /** Back to the edit state, with every typed word as it was. */
  onCancel: () => void;
  /** Saves every changed part, once. */
  onConfirm: () => void;
}

export function RecordPriceAsk({ move, onCancel, onConfirm }: RecordPriceAskProps): ReactNode {
  // The press that asked is not the answer, nor is the Enter still held.
  const own = useOwnPress(`${move.from} ${move.to}`);
  return (
    <div
      data-slot="record-price-ask"
      role="alert"
      className="flex flex-col gap-1 text-sm"
      {...own.guard}
    >
      <span className="font-medium">
        {COPY.ask(Math.round(priceSwing(move.from, move.to) * 100))}
      </span>
      <span className="text-muted-foreground">{COPY.askFromTo(move.from, move.to)}</span>
      {/* At the start of the foot, and on a phone one above the other, where «Lưu» takes the rest of the last row: a second
        press on it, however late, finds nothing. The way out is the lower one. */}
      <span className="flex flex-col-reverse items-start gap-2 pt-2 md:flex-row [&>button]:min-h-11">
        <Button type="button" variant="outline" autoFocus onClick={onCancel}>
          {COPY.cancel}
        </Button>
        <Button type="button" onClick={onConfirm}>
          {COPY.changePrice}
        </Button>
      </span>
    </div>
  );
}

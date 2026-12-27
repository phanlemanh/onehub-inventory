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
  // «Đổi giá» stands where «Lưu» stood: the press that asked is not the answer.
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
      <span className="flex justify-end gap-2 pt-2">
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

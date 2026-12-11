"use client";

// A sheet that slides up from the bottom of a phone screen (row 3d, need `ngan-day`): the kit's own Sheet with
// side="bottom", its motion and its tokens, nothing added. A screen gives a title, which names the sheet for a screen
// reader, a body and a foot; Esc and a tap on the backdrop close it, and the focus goes back where the caller says.
import type { ReactNode } from "react";

import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";

import { useInDialog } from "./form-dialog";

/** Where the focus goes when the sheet closes: an element, or false to leave it where it is (a dialog opens next). */
export type BottomSheetReturn = () => HTMLElement | null | false;

export interface BottomSheetProps {
  open: boolean;
  /** Esc, a tap on the backdrop, or the caller's own «Thôi». */
  onClose: () => void;
  /** Required: the sheet's accessible name. */
  title: string;
  /** The body and, last, a BottomSheetFoot. */
  children: ReactNode;
  returnFocus?: BottomSheetReturn;
  /**
   * Where the sheet slides in from: the bottom of a phone (default), or the right side of a wider screen (row 14, the
   * call result panel from 768). The same kit Sheet either way: its focus trap, Esc and name do not change.
   */
  side?: "bottom" | "right";
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  returnFocus,
  side = "bottom",
}: BottomSheetProps) {
  // Inside an open dialog (the record on a phone) the sheet is nested, and a nested Base UI dialog draws no backdrop:
  // nothing would take the tap outside. It draws the kit's dialog backdrop anyway (the
  // kit's Sheet keeps its own unexported, and both sit on the same Base UI dialog), as FormDialog does (row 3g).
  const nested = useInDialog();
  return (
    <Sheet open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      {nested ? (
        <DialogPortal>
          <DialogOverlay forceRender data-slot="bottom-sheet-backdrop" />
        </DialogPortal>
      ) : null}
      <SheetContent side={side} showCloseButton={false} finalFocus={returnFocus ?? true}>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}

/** The foot of a bottom sheet: its buttons at the right end, each at least 44 px high on a phone (design/behaviors.md). */
export function BottomSheetFoot({ children }: { children: ReactNode }) {
  return (
    <SheetFooter>
      <div className="flex justify-end gap-2 [&>button]:min-h-11">{children}</div>
    </SheetFooter>
  );
}

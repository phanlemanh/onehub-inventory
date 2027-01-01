"use client";

// A sheet that slides up from the bottom of a phone screen (row 3d, need `ngan-day`): the kit's own Sheet with
// side="bottom", its motion and its tokens, nothing added. A screen gives a title, which names the sheet for a screen
// reader, a body and a foot; Esc and a tap on the backdrop close it, and the focus goes back where the caller says.
// It has no other side: what opens beside a list is the record frame (decision 0024; ListRecord, DataRegion's record).
import type { ComponentProps, ReactNode } from "react";

import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { useInDialog } from "./form-dialog";
import { useHoldsRecordFrame } from "./record-panel";

/** Where the focus goes when the sheet closes: an element, or false to leave it where it is (a dialog opens next). */
export type BottomSheetReturn = () => HTMLElement | null | false;

export interface BottomSheetProps {
  open: boolean;
  /** Esc, a tap on the backdrop, or the caller's own «Thôi». */
  onClose: () => void;
  /** Required: the sheet's accessible name. */
  title: string;
  /** The body, a BottomSheetBody where it can be longer than the screen, and last a BottomSheetFoot. */
  children: ReactNode;
  returnFocus?: BottomSheetReturn;
}

export function BottomSheet({ open, onClose, title, children, returnFocus }: BottomSheetProps) {
  // Inside an open dialog (the record on a phone) the sheet is nested, and a nested Base UI dialog draws no backdrop:
  // nothing would take the tap outside. It draws the kit's dialog backdrop anyway (the
  // kit's Sheet keeps its own unexported, and both sit on the same Base UI dialog), as FormDialog does (row 3g).
  const nested = useInDialog();
  useHoldsRecordFrame(open);
  return (
    <Sheet open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      {nested ? (
        <DialogPortal>
          <DialogOverlay forceRender data-slot="bottom-sheet-backdrop" />
        </DialogPortal>
      ) : null}
      <SheetContent side="bottom" showCloseButton={false} finalFocus={returnFocus ?? true}>
        {/* Never taller than the screen, the kit's line along the top (-mt-px) included; where even the shortest body has
            no room, the name goes and the foot stays. */}
        <div className="-mt-px flex max-h-dvh flex-col justify-end gap-4">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
}

const OPEN_BOX = ':is([role="dialog"], [role="alertdialog"])[data-open]';

/**
 * Whether the box `inside` stands in is the one opened last. A sheet that hears keys from the whole page acts on them only
 * then: under a question, whoever asks it, they would change what the person is asked about (row NQ-E).
 */
export function isTopBox(inside: Element | null): boolean {
  const last = [...document.querySelectorAll(OPEN_BOX)].at(-1);
  return inside !== null && inside.closest(OPEN_BOX) === last;
}

/**
 * A body that can be longer than the screen: it takes what the name and the foot leave, a few lines at the least, and scrolls. The
 * room above and below is that of the ring around a control in focus, which a box that scrolls would cut.
 */
export function BottomSheetBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="bottom-sheet-body"
      {...props}
      className={cn("-my-1 flex min-h-32 flex-1 flex-col overflow-y-auto py-1", className)}
    />
  );
}

/**
 * The foot of a bottom sheet: its buttons at the right end, each at least 44 px high on a phone (design/behaviors.md). With large
 * text they stand one above the other.
 */
export function BottomSheetFoot({ children }: { children: ReactNode }) {
  return (
    <SheetFooter>
      <div className="flex flex-wrap justify-end gap-2 [&>button]:min-h-11">{children}</div>
    </SheetFooter>
  );
}

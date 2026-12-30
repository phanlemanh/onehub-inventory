"use client";

import type { KeyboardEvent, ReactNode } from "react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { CornerClose } from "./corner-close";

/**
 * One picture of several, large, in a dialog (row ZL-7): the box and its width, the arrow keys that walk to the picture before
 * or after, the way out and where the focus goes then. The picture itself, its words and its buttons are the screen's.
 */
export function PictureDialog({
  open,
  onClose,
  title,
  onStep,
  focusAfter,
  children,
}: {
  open: boolean;
  onClose: () => void;
  /** Which picture this is; the name of the dialog. */
  title: string;
  /** One picture back (-1) or on (1). */
  onStep: (by: -1 | 1) => void;
  /** What takes the focus once it is closed: the small picture of the one last looked at. */
  focusAfter: () => HTMLElement | null;
  children: ReactNode;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // A key pressed in a menu of the dialog comes here too, though the menu does not stand inside.
    if (!event.currentTarget.contains(event.target as Node)) return;
    if (event.key === "ArrowLeft") onStep(-1);
    if (event.key === "ArrowRight") onStep(1);
  };
  return (
    <Dialog open={open} onOpenChange={(now) => now || onClose()}>
      <DialogContent
        showCloseButton={false}
        // eslint-disable-next-line shadcn/no-restyle -- a picture needs the width the owner approved for it (row ZL-7); the supplier's dialog is as wide as a form
        className="sm:max-w-2xl"
        onKeyDown={onKeyDown}
        finalFocus={focusAfter}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
        <CornerClose of="dialog" />
      </DialogContent>
    </Dialog>
  );
}

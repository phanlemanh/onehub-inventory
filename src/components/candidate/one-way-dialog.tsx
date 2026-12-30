"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * What happened, why, and the one way on (record trang-cu-khong-ghi-nham): for a screen that must not be gone back to. Neither
 * Escape nor a press beside it closes it, and there is no ×; the focus stands on its button. Where a person may go back, the
 * form dialog and `useChange` are the ones to use.
 */
export function OneWayDialog({
  open,
  title,
  why,
  button,
  onPress,
  slot,
}: {
  open: boolean;
  title: string;
  why: string;
  /** The words of the only button. */
  button: string;
  onPress: () => void;
  /** data-slot of the dialog, for tests. */
  slot: string;
}) {
  const only = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    // A dialog left open behind this one hears Escape too, and would close or ask its own question.
    const deaf = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    // A press beside the box would take the focus to nowhere, and Enter would then do nothing.
    const still = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) event.preventDefault();
    };
    window.addEventListener("keydown", deaf, true);
    window.addEventListener("mousedown", still, true);
    return () => {
      window.removeEventListener("keydown", deaf, true);
      window.removeEventListener("mousedown", still, true);
    };
  }, [open]);
  return (
    <Dialog open={open} disablePointerDismissal>
      <DialogContent ref={box} showCloseButton={false} initialFocus={only} data-slot={slot}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{why}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button ref={only} onClick={onPress}>
            {button}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

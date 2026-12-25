"use client";

import type { ReactNode } from "react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import { CornerClose } from "./corner-close";

/**
 * The side column of a screen, where the window is too narrow to hold it beside the rest (row ZL-2): the same content,
 * opened over the screen and closed again. Read only; a record opens in `RecordPanel`.
 */
export function PaneSheet({
  open,
  onOpenChange,
  title,
  about,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Whose column it is. */
  about: string;
  children: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false}>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{about}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
        <CornerClose of="sheet" />
      </SheetContent>
    </Sheet>
  );
}

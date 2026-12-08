"use client";

import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SheetClose } from "@/components/ui/sheet";
import { useSidebar } from "@/components/ui/sidebar";

import { FRAME_COPY } from "../frame-copy";

/**
 * The × at the head of the phone's navigation sheet, read «Đóng» (ledger row way-back): the kit's sheet hides its own.
 * It closes the sheet as Esc does, and focus goes back to the menu button that opened it. Phone only.
 */
export function NavSheetClose() {
  const { isMobile } = useSidebar();
  if (!isMobile) return null;
  // A 44 px target: the kit's icon button is smaller, so the wrapper sizes it (as the phone list does).
  return (
    <span className="flex [&>button]:size-11">
      <SheetClose
        data-slot="nav-sheet-close"
        render={<Button variant="ghost" size="icon" title={FRAME_COPY.closeSheet} />}
      >
        <XIcon aria-hidden="true" />
        <span className="sr-only">{FRAME_COPY.closeSheet}</span>
      </SheetClose>
    </span>
  );
}

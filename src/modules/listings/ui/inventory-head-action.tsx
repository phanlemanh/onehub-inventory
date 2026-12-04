"use client";
// The inventory head's one button (VP10-4, Hỏi-2; design.md §2): import a sheet while the draft record's save slot is
// empty, add a unit once it is filled — by row 12, or by the showcase's stand-in on /proto/ho-so-can. One condition
// (pageHeadAction) picks one of the two, so the head never holds both and never none for a role that may run both. A
// session the permission table does not give the action gets nothing in its place, not a disabled button.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { MouseEvent } from "react";

import { draftHref, openDraftAddress } from "@/components/candidate/data-region";
import { Button } from "@/components/ui/button";
import { PermittedAction } from "@/modules/identity/ui";

import { pageHeadAction } from "../page-head";
import { useDraftSaveFilled } from "./listing-record-draft";

export function InventoryHeadAction({
  importHref,
  importWord,
  createWord,
}: {
  /** The import screen (row 11). */
  importHref: string;
  /** label("ImportScreen") */
  importWord: string;
  /** label("CreateListing") */
  createWord: string;
}) {
  const filled = useDraftSaveFilled();
  const pathname = usePathname();
  const search = useSearchParams();
  if (pageHeadAction(filled) === "importListings")
    return (
      // Importing a sheet (row 11): an outline button.
      <PermittedAction action="importListings">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href={importHref} />}
        >
          {importWord}
        </Button>
      </PermittedAction>
    );
  // Adding a unit: the primary button opens the record panel as a draft on this same page, its address `?them=1`.
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    openDraftAddress();
  };
  return (
    <PermittedAction action="createListing">
      <Button
        size="sm"
        nativeButton={false}
        data-record-new=""
        data-slot="create-listing"
        render={<Link href={draftHref(pathname, search?.toString() ?? "")} onClick={open} />}
      >
        {createWord}
      </Button>
    </PermittedAction>
  );
}

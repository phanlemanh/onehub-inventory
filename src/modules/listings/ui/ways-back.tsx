"use client";
// The way back to the boxes of the Inventory screen that were left while they saved (row hop-hoi-mot-cach-tra-loi): naming
// a view, changing who keeps a unit, moving a listing to another unit. The page puts it around the grid's visits: another
// view or place draws a new grid on the same screen, and the words stay. A view's box is drawn here; the other two stand
// in their record, so the record is opened first and the box comes with it.
import { useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";

import { openRecordAsked } from "@/components/candidate/data-region";
import { useWayBack } from "@/components/candidate/way-back";
import { PermittedAction } from "@/modules/identity/ui";

import type { SavedView } from "../saved-view";
import { openMove } from "./record-parts/draft-move";
import { openChangeKeeper } from "./record-parts/keeper-change";
import { SaveViewBox } from "./save-view-buttons";
import { savedViewCopy, type SavedViewLabels } from "./saved-view-copy";
import { RenameViewDialog } from "./saved-view-menu";
import {
  InventoryWaysContext,
  type InventoryWays,
  type KeeperDraft,
  type MoveDraft,
  type ViewDraft,
} from "./ways-back-context";

export function InventoryWaysBack({
  savedViews,
  viewLabels,
  rows: read,
  children,
}: {
  /** The person's saved views; null where none can be saved. */
  savedViews: readonly SavedView[] | "unreadable" | null;
  viewLabels: SavedViewLabels;
  /** The records the grid can open; null while they could not be read. */
  rows: readonly { id: string }[] | null;
  children: ReactNode;
}) {
  const views = savedViews && savedViews !== "unreadable" ? savedViews : [];
  const copy = useMemo(
    () => (savedViews ? savedViewCopy(viewLabels) : null),
    [savedViews, viewLabels],
  );
  const rows = useRef(read);
  useEffect(() => {
    rows.current = read;
  });
  const { back, close, offer: view } = useWayBack<ViewDraft>();
  const { offer: keeper } = useWayBack<KeeperDraft>((left) => {
    openRecordAsked(left.draft.record);
    const { listingId, unitNumber } = left.draft;
    openChangeKeeper({ listingId, unitNumber, again: left });
  });
  const { offer: move } = useWayBack<MoveDraft>((left) => {
    openRecordAsked(left.draft.record);
    const { listingId, unitNumber } = left.draft;
    openMove({ listingId, unitNumber, again: left });
  });
  /** A record that left the grid cannot be opened, whatever the server still has of its listing. */
  const there = useCallback(
    async (record: string, asks?: () => Promise<boolean | null>): Promise<boolean | null> =>
      rows.current && !rows.current.some((row) => row.id === record)
        ? false
        : ((await asks?.()) ?? null),
    [],
  );
  const ways = useMemo(
    (): InventoryWays => ({
      view,
      keeper: (left) => keeper({ ...left, there: () => there(left.draft.record, left.there) }),
      move: (left) => move({ ...left, there: () => there(left.draft.record, left.there) }),
    }),
    [view, keeper, move, there],
  );
  const setOpen = (open: boolean) => {
    if (!open) close();
  };
  const names = views.map((v) => v.name);
  const shared = { copy: copy!, open: true, onOpenChange: setOpen, onLeft: view };
  return (
    <InventoryWaysContext value={ways}>
      {children}
      {!back || !copy ? null : back.draft.of === "rename" ? (
        <PermittedAction action="editView">
          <RenameViewDialog
            key={back.n}
            {...shared}
            id={back.draft.id}
            name={nameNow(views, back.draft)}
            taken={names.filter((n) => n !== nameNow(views, back.draft))}
            start={back}
          />
        </PermittedAction>
      ) : (
        <PermittedAction action="saveView">
          <SaveViewBox
            key={back.n}
            {...shared}
            asNew={back.draft.of === "saveAsNew"}
            view={back.draft.view}
            taken={names}
            start={back}
          />
        </PermittedAction>
      )}
    </InventoryWaysContext>
  );
}

const nameNow = (views: readonly SavedView[], draft: ViewDraft): string =>
  draft.of === "rename" ? (views.find((v) => v.id === draft.id)?.name ?? draft.was) : draft.name;

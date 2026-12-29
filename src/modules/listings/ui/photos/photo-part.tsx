"use client";
// The PhotosSection part of the unit record (row 15, part 7, _acceptance/anh-va-san-sang-ban design.md): the part's title
// with AddPhotos at its head for a person who may add, two tabs by permission (PhotoPublic, PhotoPrivate), the grid of the
// open tab, and every state of the state table: loading, empty, with photos, pending, refused, internal tab locked, and a
// change that failed (a toast, then the photos as the server keeps them). AddPhotos, dropping and pasting need
// addListingPhoto; the cover and the tab in «…» need updateListingPhoto; RemovePhoto and its undo need removeListingPhoto. A
// person with none sees the same grid without AddPhotos and without «…»; one who may not see the internal tab sees it
// locked, with no count.
// Removing is done at once with «Hoàn tác» (Hỏi-8; the exception under X1 of design/behaviors.md); setting the cover and
// moving a photo save at once with «Hoàn tác» too (the save rule).
import { ImageIcon, LockIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";

import { runDoorChange, type WriteOutcome } from "@/components/candidate/use-change";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FRAME_COPY } from "@/components/templates/frame-copy";

import { QUERY_WORD } from "../query-words";

import { PHOTO_COPY } from "./copy";
import { PhotoGrid, type PhotoMenu } from "./photo-grid";
import { AddPhotosButton, filesOf, useUploads } from "./photo-upload";
import type { PhotoSource, PhotoTab, PhotoView } from "./source";
import { inOrder, reloadPhotos, showPhotos, usePhotos } from "./use-photos";

const TABS: readonly PhotoTab[] = ["Public", "Private"];

/** Whether the person is typing somewhere: a paste there is text for that field, never a photo. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** The listing's photos with one changed in place, as the page shows it before the server answers. */
function changedLocally(
  photos: readonly PhotoView[],
  id: string,
  change: Partial<PhotoView> | null,
) {
  return inOrder(
    change === null
      ? photos.filter((p) => p.id !== id)
      : photos.map((p) => (p.id === id ? { ...p, ...change } : p)),
  );
}

/** The writes of one listing's photos, each through the save rule (runDoorChange): «Hoàn tác», and a toast on failure. */
function useChanges(listingId: string, source: PhotoSource, photos: readonly PhotoView[]) {
  const write = (photoId: string, change: Parameters<PhotoSource["change"]>[1]) => async () => {
    const answer = await source.change(photoId, change);
    if (answer.photos) showPhotos(source, listingId, answer.photos);
    return answer.outcome;
  };
  /** After a change that did not go through, the photos as the server keeps them (AC-5). */
  const settle = (outcome: WriteOutcome) => {
    if (outcome !== "saved") void reloadPhotos(source, listingId);
    return outcome;
  };
  return {
    remove: (photo: PhotoView) => {
      showPhotos(source, listingId, changedLocally(photos, photo.id, null));
      let again = false;
      return runDoorChange({
        done: PHOTO_COPY.removed,
        write: write(photo.id, { action: "remove" }),
        // The same picture is back in the unit already (row ZL-7): nothing to try again, so the undo is over, and its
        // toast, read after the undo, says what the page now shows.
        undo: async () => {
          const answer = await source.change(photo.id, { action: "restore" });
          again = answer.again === true;
          if (again) await reloadPhotos(source, listingId);
          else if (answer.photos) showPhotos(source, listingId, answer.photos);
          return again ? "saved" : answer.outcome;
        },
        get undone() {
          return again ? PHOTO_COPY.backAlready : PHOTO_COPY.removeUndone;
        },
        failed: () => PHOTO_COPY.removeFailed,
        undoFailed: () => PHOTO_COPY.removeUndoFailed,
      }).then(settle);
    },
    setCover: (photo: PhotoView) => {
      const before = photos.find((p) => p.isCover && p.permission === "Public");
      showPhotos(
        source,
        listingId,
        inOrder(photos.map((p) => ({ ...p, isCover: p.id === photo.id }))),
      );
      return runDoorChange({
        done: PHOTO_COPY.coverSet,
        write: write(photo.id, { action: "cover" }),
        ...(before ? { undo: write(before.id, { action: "cover" }) } : {}),
        undone: PHOTO_COPY.coverUndone,
        failed: () => PHOTO_COPY.coverFailed,
        undoFailed: () => PHOTO_COPY.coverUndoFailed,
      }).then(settle);
    },
    move: (photo: PhotoView, to: PhotoTab) => {
      const rest = photos.filter((p) => p.id !== photo.id);
      showPhotos(
        source,
        listingId,
        inOrder([...rest, { ...photo, permission: to, isCover: false }]),
      );
      return runDoorChange({
        done: PHOTO_COPY.moved(to),
        write: write(photo.id, { action: "move", tab: to }),
        undo: write(photo.id, { action: "move", tab: photo.permission }),
        undone: PHOTO_COPY.moveUndone,
        failed: () => PHOTO_COPY.moveFailed,
        undoFailed: () => PHOTO_COPY.moveUndoFailed,
      }).then(settle);
    },
  };
}

// The part's three states are drawn here, inside the record's section: the store's state blocks are a whole region's
// (DataRegion) or a whole page's (PageState), and the record's parts have none of their own yet.

/** The open tab while the list is read: three waiting squares in the grid's place. */
function Waiting() {
  return (
    <div data-slot="photo-loading" aria-busy="true" className="grid grid-cols-3 gap-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="aspect-square animate-pulse rounded-md bg-muted" />
      ))}
    </div>
  );
}

function StateBlock({
  kind,
  icon,
  title,
  why,
  children,
}: {
  kind: "empty" | "error";
  icon?: ReactNode;
  title: string;
  why: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-slot="region-state"
      data-kind={kind}
      className="flex flex-col items-center gap-3 rounded-md border border-dashed p-6 text-center text-balance"
    >
      {icon ? (
        <span className="flex size-8 items-center justify-center rounded-md bg-muted [&_svg]:size-4">
          {icon}
        </span>
      ) : null}
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-sm text-muted-foreground">{why}</span>
      </span>
      {children}
    </div>
  );
}

function NoPhotos({ tab, hint }: { tab: PhotoTab; hint: ReactNode }) {
  return (
    <StateBlock
      kind="empty"
      icon={<ImageIcon aria-hidden="true" />}
      title={PHOTO_COPY.empty[tab].title}
      why={PHOTO_COPY.empty[tab].why}
    >
      {hint}
    </StateBlock>
  );
}

function CouldNotRead({ onRetry }: { onRetry: () => void }) {
  return (
    <StateBlock kind="error" title={PHOTO_COPY.loadFailed.title} why={PHOTO_COPY.loadFailed.why}>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {FRAME_COPY.retry}
      </Button>
    </StateBlock>
  );
}

/** What a person may do to the photos of this listing, one entry per action (record-parts/photo-manager.tsx). */
export interface PhotoRights {
  /** addListingPhoto: AddPhotos, dropping and pasting. */
  add: boolean;
  /** updateListingPhoto: set the cover, move between tabs. */
  update: boolean;
  /** removeListingPhoto: remove, and undo a removal. */
  remove: boolean;
}

/** Nothing to do but look: an earlier listing, or a person with no photo action. */
export const VIEW_ONLY: PhotoRights = { add: false, update: false, remove: false };

/**
 * The part. `can`: what the person may do, one entry per photo action; `internal`: the person may see the internal tab.
 */
export function PhotoPart({
  listingId,
  unitNumber,
  can,
  internal,
  frame,
}: {
  listingId: string;
  unitNumber: string;
  can: PhotoRights;
  internal: boolean;
  /** The record's section frame: the part's title row with its head buttons, and the body. */
  frame: (head: ReactNode, body: ReactNode) => ReactNode;
}) {
  const { list, source, reload } = usePhotos(listingId);
  const [tab, setTab] = useState<PhotoTab>("Public");
  const [dragging, setDragging] = useState(false);
  const add = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const byTab = useMemo(
    () => ({
      Public: list.photos.filter((p) => p.permission === "Public"),
      Private: list.photos.filter((p) => p.permission === "Private"),
    }),
    [list.photos],
  );
  const counts = { Public: byTab.Public.length, Private: byTab.Private.length };
  const uploads = useUploads({ listingId, source, counts });
  const changes = useChanges(listingId, source, list.photos);
  const open = tab;

  // A link may name one photo (row ZL-7): once the photos are read its tab opens and it takes the focus, and the address
  // forgets it, so a reload or another record does not jump again. One that is not there leaves the record as it opens.
  const { status, photos } = list;
  useEffect(() => {
    if (status !== "ready") return;
    const { pathname, search, hash } = window.location;
    const query = new URLSearchParams(search);
    const asked = query.get(QUERY_WORD.photo);
    if (asked === null || query.get(QUERY_WORD.record) !== listingId) return;
    query.delete(QUERY_WORD.photo);
    window.history.replaceState(null, "", `${pathname}?${query}${hash}`);
    const photo = photos.find(({ id }) => id === asked);
    if (!photo) return;
    requestAnimationFrame(() => {
      setTab(photo.permission);
      requestAnimationFrame(() => {
        const tile = body.current?.querySelector<HTMLElement>(
          `[data-photo-id="${CSS.escape(photo.id)}"]`,
        );
        tile?.focus({ preventScroll: true });
        tile?.scrollIntoView({ block: "center" });
      });
    });
  }, [listingId, photos, status]);

  // A paste anywhere on the page goes into the open tab, unless the person is typing in a field (design.md §4).
  const pick = uploads.pick;
  useEffect(() => {
    if (!can.add || (open === "Private" && !internal)) return;
    const onPaste = (event: ClipboardEvent) => {
      if (typing(event.target)) return;
      const files = filesOf(event.clipboardData);
      if (files.length === 0) return;
      event.preventDefault();
      pick(files, open);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [can.add, internal, open, pick]);

  /** After a removal the keyboard goes to the next photo, or the one before, or AddPhotos when none is left. */
  const focusAfter = (index: number) =>
    requestAnimationFrame(() => {
      const tiles = body.current?.querySelectorAll<HTMLElement>(
        `[data-slot="photo-grid"][data-tab="${open}"] [data-slot="photo-tile"]`,
      );
      const next = tiles?.[Math.min(index, (tiles?.length ?? 0) - 1)];
      const target =
        next?.querySelector<HTMLElement>('[data-slot="row-actions"]') ?? add.current ?? null;
      target?.focus();
    });

  const menu: PhotoMenu = {
    setCover: can.update ? (photo) => void changes.setCover(photo) : undefined,
    move: can.update ? (photo, to) => void changes.move(photo, to) : undefined,
    remove: can.remove
      ? (photo) => {
          const index = byTab[photo.permission].findIndex((p) => p.id === photo.id);
          void changes.remove(photo);
          focusAfter(index);
        }
      : undefined,
  };

  // Dropping and pasting are a computer's ways: the hint is drawn from 768 px only, by the stylesheet's `md` rule.
  const hint = can.add ? (
    <p data-slot="photo-drop-hint" className="text-xs text-muted-foreground max-md:hidden">
      {PHOTO_COPY.dropHint}
    </p>
  ) : null;

  const panel = (t: PhotoTab): ReactNode => {
    if (t === "Private" && !internal)
      return (
        <p
          data-slot="photo-locked"
          className="flex items-center gap-1.5 text-sm text-muted-foreground"
        >
          <LockIcon aria-hidden="true" className="size-4" />
          {PHOTO_COPY.locked}
        </p>
      );
    if (list.status === "loading") return <Waiting />;
    if (list.status === "error") return <CouldNotRead onRetry={reload} />;
    const tiles = can.add ? uploads.of(t) : [];
    if (byTab[t].length === 0 && tiles.length === 0) return <NoPhotos tab={t} hint={hint} />;
    return (
      <div className="flex flex-col gap-2">
        <PhotoGrid
          photos={byTab[t]}
          tab={t}
          source={source}
          unitNumber={unitNumber}
          menu={menu}
          uploads={tiles}
          onDismiss={uploads.dismiss}
        />
        {hint}
      </div>
    );
  };

  const onDragOver = (event: DragEvent) => {
    if (!can.add || !event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setDragging(true);
  };
  const onDrop = (event: DragEvent) => {
    if (!can.add) return;
    event.preventDefault();
    setDragging(false);
    if (open === "Private" && !internal) return;
    pick(filesOf(event.dataTransfer), open);
  };

  const head = can.add ? <AddPhotosButton ref={add} onPick={(files) => pick(files, open)} /> : null;
  // Files dropped on the part's body go into the open tab; the part's frame (its title row) stays the record's.
  return frame(
    head,
    <div
      ref={body}
      data-slot="photo-drop"
      data-dragging={dragging ? "" : undefined}
      className="rounded-md data-dragging:ring-2 data-dragging:ring-primary data-dragging:ring-offset-4"
      onDragOver={onDragOver}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <Tabs value={open} onValueChange={(value) => setTab(value as PhotoTab)}>
        <TabsList>
          {TABS.map((t) => (
            <TabsTrigger
              key={t}
              value={t}
              data-tab={t}
              data-locked={t === "Private" && !internal ? "" : undefined}
              // eslint-disable-next-line shadcn/no-restyle -- reason: the vendor tab text (foreground at 60%) reads 4.24:1 on its muted ground in light, under the 4.5:1 floor (axe color-contrast); the muted text colour reads 5.06:1, and the active tab keeps its own colour
              className="text-muted-foreground"
            >
              {t === "Private" && !internal ? <LockIcon aria-hidden="true" /> : null}
              {PHOTO_COPY.tab(t)}
              {t === "Private" && !internal ? null : (
                <span data-slot="photo-count" className="text-muted-foreground tabular-nums">
                  {list.status === "ready" ? byTab[t].length : ""}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent key={t} value={t}>
            {panel(t)}
          </TabsContent>
        ))}
      </Tabs>
    </div>,
  );
}

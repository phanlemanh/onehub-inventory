"use client";
// The grid of one photo tab (row 15, part 7, after ReUI c-sortable-7 without drag): square pictures in three columns, the
// cover first with CoverPhoto in its top-left corner, and one «…» per photo in the top-right corner, so the two never meet
// (E11). The «…» holds SetCoverPhoto (shareable tab only), MovePhotoToTab and RemovePhoto, last and in red; it is a
// 28 px button from 768 px and a 44 px touch target under it. Pending and refused uploads stand after the photos.
// Plain <img>, not next/image: the bytes come back «private, no-store» (photo-head.tsx).
import { AlertTriangleIcon, EllipsisIcon } from "lucide-react";
import type { ReactNode } from "react";

import { TouchTarget } from "@/components/candidate/touch-target";
import { usePhoneLayout } from "@/components/candidate/use-phone-layout";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { FRAME_COPY } from "@/components/templates/frame-copy";

import { PHOTO_COPY } from "./copy";
import type { PhotoSource, PhotoTab, PhotoView } from "./source";

/**
 * What a person may do to one photo: set the cover and move it between tabs with updateListingPhoto, remove it with
 * removeListingPhoto. An entry is present only when its action is permitted.
 */
export interface PhotoMenu {
  setCover?: ((photo: PhotoView) => void) | undefined;
  move?: ((photo: PhotoView, to: PhotoTab) => void) | undefined;
  remove?: ((photo: PhotoView) => void) | undefined;
}

/** Whether a menu has anything to offer: without an entry the photo has no «…». */
export const menuHasEntry = (menu: PhotoMenu | undefined): menu is PhotoMenu =>
  !!menu && !!(menu.setCover || menu.move || menu.remove);

/** One upload that has not landed yet: going up, or refused with its reason. */
export type UploadTile =
  | { key: string; name: string; state: "pending"; share: number }
  | { key: string; name: string; state: "refused"; reason: string; retry?: () => void };

const other = (tab: PhotoTab): PhotoTab => (tab === "Public" ? "Private" : "Public");

function PhotoMore({
  photo,
  n,
  tab,
  menu,
}: {
  photo: PhotoView;
  n: number;
  tab: PhotoTab;
  menu: PhotoMenu;
}) {
  const phone = usePhoneLayout();
  const { setCover, move, remove } = menu;
  const button = (
    <span className="flex rounded-md bg-background/90">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              data-slot="row-actions"
              aria-label={PHOTO_COPY.more(n)}
              title={PHOTO_COPY.more(n)}
            />
          }
        >
          <EllipsisIcon aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {setCover || move ? (
            <DropdownMenuGroup>
              {setCover && tab === "Public" && !photo.isCover ? (
                <DropdownMenuItem
                  data-photo-action="cover"
                  data-action="updateListingPhoto"
                  onClick={() => setCover(photo)}
                >
                  {PHOTO_COPY.setCover}
                </DropdownMenuItem>
              ) : null}
              {move ? (
                <DropdownMenuItem
                  data-photo-action="move"
                  data-action="updateListingPhoto"
                  onClick={() => move(photo, other(tab))}
                >
                  {PHOTO_COPY.moveTo(other(tab))}
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuGroup>
          ) : null}
          {(setCover || move) && remove ? <DropdownMenuSeparator /> : null}
          {remove ? (
            <DropdownMenuGroup>
              <DropdownMenuItem
                variant="destructive"
                data-photo-action="remove"
                data-action="removeListingPhoto"
                onClick={() => remove(photo)}
              >
                {PHOTO_COPY.remove}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </span>
  );
  return (
    // The light ground sits on the button only: on a phone the 44 px touch box around it stays clear of the photo.
    <span data-slot="photo-more" className="absolute top-1 right-1 flex">
      {phone ? <TouchTarget>{button}</TouchTarget> : button}
    </span>
  );
}

function PendingTile({ tile }: { tile: Extract<UploadTile, { state: "pending" }> }) {
  return (
    <li
      data-slot="photo-pending"
      aria-label={PHOTO_COPY.sending(tile.name)}
      className="flex aspect-square flex-col justify-end gap-1.5 rounded-md border border-dashed p-2"
    >
      <span className="truncate text-xs text-muted-foreground">{tile.name}</span>
      <Progress value={Math.round(tile.share * 100)} max={100} aria-label={tile.name} />
    </li>
  );
}

function RefusedTile({
  tile,
  onDismiss,
}: {
  tile: Extract<UploadTile, { state: "refused" }>;
  onDismiss: () => void;
}) {
  return (
    <li
      data-slot="photo-refused"
      role="alert"
      className="flex min-h-full flex-col gap-1.5 rounded-md border border-dashed border-destructive/40 bg-destructive/5 p-2 text-xs"
    >
      <AlertTriangleIcon aria-hidden="true" className="size-4 shrink-0 text-destructive" />
      <span data-slot="photo-refused-reason" className="text-destructive">
        {tile.reason}
      </span>
      <span className="truncate text-muted-foreground">{tile.name}</span>
      <span className="mt-auto flex flex-wrap gap-1">
        {tile.retry ? (
          <Button variant="outline" size="xs" onClick={tile.retry}>
            {FRAME_COPY.retry}
          </Button>
        ) : null}
        <Button variant="outline" size="xs" onClick={onDismiss}>
          {PHOTO_COPY.dismiss}
        </Button>
      </span>
    </li>
  );
}

export function PhotoGrid({
  photos,
  tab,
  source,
  unitNumber,
  menu,
  uploads = [],
  onDismiss,
}: {
  /** The tab's photos, cover first then by place. */
  photos: readonly PhotoView[];
  tab: PhotoTab;
  source: PhotoSource;
  unitNumber: string;
  /** What the person may do to a photo; without an entry the grid is for viewing. */
  menu?: PhotoMenu | undefined;
  uploads?: readonly UploadTile[];
  onDismiss?: (key: string) => void;
}): ReactNode {
  return (
    <ul data-slot="photo-grid" data-tab={tab} className="grid grid-cols-3 gap-2">
      {photos.map((photo, i) => (
        <li
          key={photo.id}
          data-slot="photo-tile"
          data-photo-id={photo.id}
          data-cover={photo.isCover && tab === "Public" ? "" : undefined}
          // A link may open the record at this photo (row ZL-7); Tab does not stop here.
          tabIndex={-1}
          className="focus-visible:ring-2 focus-visible:ring-ring relative aspect-square overflow-hidden rounded-md bg-muted"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- the bytes are «private, no-store»; the image optimiser would keep them on disk (AC-8) */}
          <img
            src={source.href(photo.id, "thumb")}
            alt={PHOTO_COPY.alt(unitNumber, i + 1, photos.length)}
            className="size-full object-cover"
            loading="lazy"
            decoding="async"
          />
          {photo.isCover && tab === "Public" ? (
            <Badge
              variant="secondary"
              data-slot="photo-cover"
              className="absolute top-1.5 left-1.5"
            >
              {PHOTO_COPY.cover}
            </Badge>
          ) : null}
          {menuHasEntry(menu) ? <PhotoMore photo={photo} n={i + 1} tab={tab} menu={menu} /> : null}
        </li>
      ))}
      {uploads.map((tile) =>
        tile.state === "pending" ? (
          <PendingTile key={tile.key} tile={tile} />
        ) : (
          <RefusedTile key={tile.key} tile={tile} onDismiss={() => onDismiss?.(tile.key)} />
        ),
      )}
    </ul>
  );
}

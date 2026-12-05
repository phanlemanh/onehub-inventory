"use client";
// Adding photos (row 15, AC-1 and AC-2): AddPhotos opens the device's own picker (on a phone: camera, library, files),
// several at once; on a computer a file dropped on the part or an image pasted (⌘V, Ctrl+V) goes in too. Every photo
// goes to the tab that is open. The pick is checked first with the module's rule (checkPick), each file is drawn again
// in the browser (redraw.ts) and sent one after the other; each shows as a pending tile with its name and a bar, and one
// that fails becomes a red tile that says why, with «Bỏ» and, when the network or the server failed, «Thử lại». A failed
// photo never blocks the others.
import { PlusIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type Ref } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { PHOTO_LIMITS, checkPick } from "../../photos";

import { PHOTO_COPY } from "./copy";
import type { UploadTile } from "./photo-grid";
import { redraw } from "./redraw";
import { reloadPhotos } from "./use-photos";
import type { PhotoSource, PhotoTab, UploadOutcome } from "./source";

type Tile = UploadTile & { tab: PhotoTab };
type Parts = { full: Blob; thumb: Blob };

let nextKey = 1;

/**
 * The uploads of one listing while the part is open: pick files into a tab, see them pending or refused, dismiss a
 * refused one. `counts` are the photos the tabs already hold.
 */
export function useUploads({
  listingId,
  source,
  counts,
}: {
  listingId: string;
  source: PhotoSource;
  counts: Record<PhotoTab, number>;
}) {
  const [tiles, setTiles] = useState<readonly Tile[]>([]);
  // One upload at a time, in pick order: the queue is a promise each new photo waits on.
  const queue = useRef<Promise<void>>(Promise.resolve());
  const live = useRef(tiles);
  useEffect(() => {
    live.current = tiles;
  }, [tiles]);
  // «Thử lại» of a red tile sends again through the latest `send`.
  const resend = useRef<(key: string, name: string, tab: PhotoTab, parts: Parts) => Promise<void>>(
    () => Promise.resolve(),
  );

  const set = useCallback((key: string, next: Tile | null) => {
    setTiles((all) =>
      next === null ? all.filter((t) => t.key !== key) : all.map((t) => (t.key === key ? next : t)),
    );
  }, []);

  const refuse = useCallback(
    (key: string, name: string, tab: PhotoTab, reason: string, retry?: () => void) =>
      set(key, { key, name, tab, state: "refused", reason, ...(retry ? { retry } : {}) }),
    [set],
  );

  /** Sends one drawn photo; on a network or server failure the red tile keeps the drawn renditions for «Thử lại». */
  const send = useCallback(
    (key: string, name: string, tab: PhotoTab, parts: Parts): Promise<void> => {
      set(key, { key, name, tab, state: "pending", share: 0 });
      return source
        .upload(listingId, tab, parts, (share) =>
          set(key, { key, name, tab, state: "pending", share }),
        )
        .then(async (outcome: UploadOutcome) => {
          if (outcome.kind === "added") {
            await reloadPhotos(source, listingId);
            set(key, null);
          } else if (outcome.kind === "rejected") {
            refuse(key, name, tab, PHOTO_COPY.rejected(outcome.reason, tab));
          } else {
            const again = () => {
              queue.current = queue.current.then(() => resend.current(key, name, tab, parts));
            };
            refuse(
              key,
              name,
              tab,
              outcome.why === "expired" ? PHOTO_COPY.uploadExpired : PHOTO_COPY.uploadFailed,
              outcome.why === "expired" ? undefined : again,
            );
          }
        });
    },
    [listingId, refuse, set, source],
  );
  useEffect(() => {
    resend.current = send;
  }, [send]);

  const pick = useCallback(
    (files: readonly File[], tab: PhotoTab) => {
      if (files.length === 0) return;
      // What the tabs hold plus what is already on its way there.
      const waiting = (t: PhotoTab) =>
        live.current.filter((x) => x.tab === t && x.state === "pending").length;
      const verdicts = checkPick(
        [...files],
        { Public: counts.Public + waiting("Public"), Private: counts.Private + waiting("Private") },
        tab,
      );
      const added: Tile[] = [];
      files.forEach((file, i) => {
        const key = `upload-${nextKey++}`;
        const verdict = verdicts[i]!;
        const name = file.name || PHOTO_COPY.section;
        if (!verdict.ok) {
          added.push({
            key,
            name,
            tab,
            state: "refused",
            reason: PHOTO_COPY.rejected(verdict.reason, tab),
          });
          return;
        }
        added.push({ key, name, tab, state: "pending", share: 0 });
        queue.current = queue.current.then(async () => {
          const drawn = await redraw(file);
          if (!drawn.ok) {
            refuse(key, name, tab, PHOTO_COPY.rejected("type", tab));
            return;
          }
          if (
            drawn.full.size > PHOTO_LIMITS.maxStoredBytes ||
            drawn.thumb.size > PHOTO_LIMITS.maxStoredBytes
          ) {
            refuse(key, name, tab, PHOTO_COPY.rejected("too-large-stored", tab));
            return;
          }
          await send(key, name, tab, { full: drawn.full, thumb: drawn.thumb });
        });
      });
      setTiles((all) => [...all, ...added]);
    },
    [counts.Private, counts.Public, refuse, send],
  );

  const dismiss = useCallback((key: string) => set(key, null), [set]);
  const of = useCallback((tab: PhotoTab) => tiles.filter((t) => t.tab === tab), [tiles]);
  return { pick, dismiss, of };
}

/** The files of a drop or a paste that are files at all (a dragged link or text is not). */
export function filesOf(list: DataTransfer | null): File[] {
  if (!list) return [];
  return Array.from(list.files ?? []);
}

/** AddPhotos: an outline button at the part's head that opens the device's picker, several files at once. */
export function AddPhotosButton({
  onPick,
  ref,
}: {
  onPick: (files: File[]) => void;
  ref?: Ref<HTMLButtonElement>;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        ref={ref}
        variant="outline"
        size="sm"
        data-slot="photo-add"
        data-action="manageListingPhotos"
        onClick={() => input.current?.click()}
      >
        <PlusIcon aria-hidden="true" />
        {PHOTO_COPY.add}
      </Button>
      <Input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        hidden
        data-slot="photo-file-input"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          onPick(files);
        }}
      />
    </>
  );
}

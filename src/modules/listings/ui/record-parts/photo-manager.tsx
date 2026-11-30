"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the photo part: the two photo tabs by permission.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts.
// The photos section (design §2–§6, Hỏi-3, Hỏi-9 look A): Sendable for everyone who reads the inventory, Internal only
// for whom the database lets see it; the one-line upload bar of ReUI c-file-upload-3 above a three-column grid; every
// file ends saved, or not saved with the reason. What the viewer may change is the server's answer (the database's two
// functions), never worked out here. Confirms go through useChange: removing is for good, moving into Sendable leaves the
// company's inside.
import { EllipsisIcon, ImageUpIcon } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { useChange } from "@/components/candidate/use-change";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

import { drawerFull, PHOTO_DRAWERS, type PhotoDrawer } from "../../photos/rules";
import {
  usePhotoDoor,
  usePhotoWords,
  type PhotoDoor,
  type PhotoItem,
  type PhotoWrite,
} from "../photo-door";
import { shrinkPhoto, type ShrunkPhoto } from "../photo-shrink";
import { photosCopy, type PhotosCopy } from "../photos-copy";
import { useUnitPhotos } from "../use-unit-photos";

import type { RecordPartProps } from "./types";

/** One file of an upload, as its line says it; a file the server never answered keeps what it was, to send again. */
type Line = { key: string; text: string; failed: boolean; again?: ShrunkPhoto };

/** Throws the refusal's words, so the shared change door reports it and records nothing. */
const doneWith = (C: PhotosCopy) => (w: PhotoWrite) => {
  if (w.kind === "refused") throw new Error(C.why(w.why));
};

function Drawer({
  C,
  door,
  listingId,
  drawer,
  photos,
  canChange,
  onChanged,
}: {
  door: PhotoDoor;
  listingId: string;
  drawer: PhotoDrawer;
  photos: PhotoItem[];
  canChange: boolean;
  onChanged: () => Promise<void>;
  C: PhotosCopy;
}) {
  const done = doneWith(C);
  const file = useRef<HTMLInputElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [over, setOver] = useState(false);
  const change = useChange();
  const mine = photos.filter((p) => p.drawer === drawer);
  const full = drawerFull(photos, drawer);
  const other: PhotoDrawer = drawer === "Sendable" ? "Internal" : "Sendable";

  /** Sends one shrunk file and says how it ended on its line: saved, refused with its reason, or not saved — try again. */
  async function send(key: string, shrunk: ShrunkPhoto) {
    const out = await door.upload(listingId, drawer, shrunk);
    // A file the network or the server dropped (offline, a cut connection, 413, 500) is not refused by a rule: its line
    // offers «Thử lại» with the same file (design, state ST-inventory-photos-upload-failed).
    const dropped = out.kind === "refused" && (out.why === "fault" || out.why === "offline");
    setLines((l) =>
      l.map((x) =>
        x.key !== key
          ? x
          : out.kind === "saved"
            ? { key, text: C.saved(shrunk.name), failed: false }
            : dropped
              ? { key, text: C.notSavedRetry(shrunk.name), failed: true, again: shrunk }
              : { key, text: C.notSaved(shrunk.name, C.why(out.why)), failed: true },
      ),
    );
  }

  async function take(files: readonly File[]) {
    for (const f of files) {
      const key = `${f.name}-${f.size}-${Math.random()}`;
      setLines((l) => [...l, { key, text: C.uploading(f.name), failed: false }]);
      await send(key, await shrinkPhoto(f));
    }
    await onChanged();
  }

  async function again(line: Line) {
    if (!line.again) return;
    setLines((l) =>
      l.map((x) =>
        x.key === line.key ? { key: x.key, text: C.uploading(line.again!.name), failed: false } : x,
      ),
    );
    await send(line.key, line.again);
    await onChanged();
  }

  const run = (c: Parameters<typeof change.run>[0]) =>
    change
      .run(c)
      .catch(() => undefined)
      .finally(() => void onChanged());

  return (
    <div
      data-slot="photo-drawer"
      data-drawer={drawer}
      className="flex flex-col gap-2"
      onPaste={(e) => {
        if (!canChange) return;
        const pasted = [...e.clipboardData.files];
        if (pasted.length > 0) void take(pasted);
      }}
    >
      <h4 className="text-sm font-medium">
        {C.drawer(drawer)}{" "}
        <span className="text-muted-foreground tabular-nums">· {mine.length}</span>
      </h4>
      {canChange ? (
        <div
          data-slot="photo-upload"
          data-over={over || undefined}
          className="flex items-center justify-between gap-2 rounded-md border border-dashed px-3 py-2 data-over:border-primary data-over:bg-accent"
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            void take([...e.dataTransfer.files]);
          }}
        >
          <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <ImageUpIcon aria-hidden="true" className="size-4 shrink-0" />
            <span>{full ? C.full(drawer) : C.drop}</span>
          </span>
          <Button variant="outline" size="sm" disabled={full} onClick={() => file.current?.click()}>
            {C.upload}
          </Button>
          <Input
            ref={file}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            multiple
            hidden
            aria-label={`${C.upload} — ${C.drawer(drawer)}`}
            onChange={(e) => {
              const picked = [...(e.target.files ?? [])];
              e.target.value = "";
              if (picked.length > 0) void take(picked);
            }}
          />
        </div>
      ) : null}
      {lines.length > 0 ? (
        // The live region wraps the list: a role on the <ul> itself would take the list away from its items.
        <div role="status" aria-live="polite">
          <ul data-slot="photo-upload-lines" className="flex flex-col gap-0.5 text-xs">
            {lines.map((l) => (
              <li
                key={l.key}
                data-failed={l.failed || undefined}
                className="text-muted-foreground data-failed:text-destructive"
              >
                {l.text}
                {l.again ? (
                  <Button variant="link" size="xs" onClick={() => void again(l)}>
                    {C.retry}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {mine.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2">
          {mine.map((p, i) => (
            <li key={p.id} data-slot="photo-tile" data-photo={p.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- the photo route answers bytes or a 302 to a link signed for 60 s; next/image would cache and re-serve it past that */}
              <img
                src={door.src(listingId, p.id, "thumb")}
                alt={C.photo(i + 1, mine.length)}
                loading="lazy"
                className="aspect-square w-full rounded-md bg-muted object-cover"
              />
              {p.isCover ? (
                <Badge variant="secondary" size="xs" className="absolute top-1 left-1">
                  {C.cover()}
                </Badge>
              ) : null}
              {canChange ? (
                <span className="absolute top-1 right-1">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="secondary" size="icon-xs" aria-label={C.more(i + 1)} />
                      }
                    >
                      <EllipsisIcon aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {drawer === "Sendable" && !p.isCover ? (
                        <DropdownMenuItem
                          onClick={() =>
                            void run({
                              verb: C.setCover(),
                              what: C.setCover(),
                              done: C.covered(),
                              reversible: false,
                              apply: async () => done(await door.cover(listingId, p.id)),
                            })
                          }
                        >
                          {C.setCover()}
                        </DropdownMenuItem>
                      ) : null}
                      <DropdownMenuItem
                        onClick={() =>
                          void run({
                            verb: C.moveTo(other),
                            what: other === "Sendable" ? C.publishWhat() : C.moveTo(other),
                            done: C.moved(other),
                            reversible: true,
                            // Into Sendable is the one step that takes a paper to the customer page: always confirmed.
                            leavesCompany: other === "Sendable",
                            apply: async () => done(await door.move(listingId, p.id, other)),
                            undo: async () => {
                              await door.move(listingId, p.id, drawer);
                              await onChanged();
                            },
                          })
                        }
                      >
                        {C.moveTo(other)}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() =>
                          void run({
                            verb: C.remove,
                            what: C.removeWhat,
                            done: C.removed,
                            reversible: false,
                            apply: async () => done(await door.remove(listingId, p.id)),
                          })
                        }
                      >
                        {C.remove}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {change.dialog}
    </div>
  );
}

function Shell({ C, children }: { C: PhotosCopy; children: ReactNode }) {
  return (
    <section
      data-slot="record-photo-manager"
      aria-label={C.section()}
      className="flex flex-col gap-3 border-t pt-4"
    >
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {C.section()}
      </h3>
      {children}
    </section>
  );
}

/** The photos section; nothing on a page that lends no photo door (the sample page). */
export function RecordPhotoManager({ listing }: RecordPartProps): ReactNode {
  const door = usePhotoDoor();
  const words = usePhotoWords();
  const { entry, reload } = useUnitPhotos(door, listing.id);
  // No door (the sample page), or no words (no page passed them): the slot draws nothing.
  if (!door || !words) return null;
  const C = photosCopy(words);
  if (entry.state === "loading")
    return (
      <Shell C={C}>
        <p className="text-sm text-muted-foreground" aria-busy="true">
          …
        </p>
      </Shell>
    );
  if (entry.state === "failed")
    return (
      <Shell C={C}>
        <p role="alert" className="flex items-center gap-2 text-sm text-muted-foreground">
          {C.readFailed}
          <Button variant="link" size="sm" onClick={() => void reload()}>
            {C.retry}
          </Button>
        </p>
      </Shell>
    );
  const { photos, seesInternal, canChange, storeReady } = entry.listing;
  return (
    <Shell C={C}>
      {storeReady ? null : (
        <p
          data-slot="photo-store-not-ready"
          role="status"
          className="text-sm text-muted-foreground"
        >
          {C.storeNotReady}
        </p>
      )}
      {PHOTO_DRAWERS.filter((d) => d === "Sendable" || seesInternal).map((d) => (
        <Drawer
          C={C}
          key={d}
          door={door}
          listingId={listing.id}
          drawer={d}
          photos={photos}
          canChange={storeReady && canChange[d]}
          onChanged={reload}
        />
      ))}
    </Shell>
  );
}

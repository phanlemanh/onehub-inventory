"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ImageIcon,
  MoreHorizontalIcon,
  UploadIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Frame, FrameHeader, FramePanel, FrameTitle } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { label } from "@/modules/company-config";

import { PHOTOS_COPY as C } from "./photos-copy";

/**
 * Clickable prototype of row 15 for its scope gate: the record's head (cover and strip, owner's «A»), the photos
 * section with two drawers (owner's «C», two drawers per Hỏi-3), the ready-to-list button with its missing list, and
 * the phone card. Nothing is saved; photos are coloured placeholder tiles, a chosen file is shown from memory only.
 */
type Drawer = "sendable" | "internal";
type Photo = { id: string; drawer: Drawer; src: string; alt: string };

const HUES = [210, 25, 140, 280, 45, 0, 180, 320];
const tile = (i: number) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="hsl(${HUES[i % 8]} 45% 62%)"/><text x="400" y="320" font-size="64" text-anchor="middle" fill="white" font-family="sans-serif">${i + 1}</text></svg>`,
  )}`;

function seed(count: number): Photo[] {
  const out: Photo[] = [];
  for (let i = 0; i < count; i++)
    out.push({ id: `p${i}`, drawer: "sendable", src: tile(i), alt: C.photoAlt(i + 1) });
  if (count > 1) out.push({ id: "n0", drawer: "internal", src: tile(7), alt: C.photoAlt(8) });
  return out;
}

const READY_PARTS = ["ListPrice", "FeeInclusion", "LegalStatus", "OccupantType"] as const;

export type UploadLayout = "bar" | "zone" | "strip";

export function PhotosShowcase({
  count,
  keeper,
  upload = "bar",
}: {
  count: number;
  keeper: boolean;
  upload?: UploadLayout;
}) {
  const [photos, setPhotos] = useState<Photo[]>(() => seed(count));
  const [coverId, setCoverId] = useState<string | null>(count > 0 ? "p0" : null);
  const [drawer, setDrawer] = useState<Drawer>("sendable");
  const [errors, setErrors] = useState<string[]>([]);
  const [removing, setRemoving] = useState<Photo | null>(null);
  const [publishing, setPublishing] = useState<Photo | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const [missing, setMissing] = useState<string[] | null>(null);
  const [filled, setFilled] = useState(false);
  const [active, setActive] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const sendable = photos.filter((p) => p.drawer === "sendable");
  const cover = sendable.find((p) => p.id === coverId) ?? sendable[0] ?? null;
  const ordered = cover ? [cover, ...sendable.filter((p) => p.id !== cover.id)] : sendable;
  const shown = drawer === "sendable" ? ordered : photos.filter((p) => p.drawer === "internal");
  const drawers: Drawer[] = keeper ? ["sendable", "internal"] : ["sendable"];

  function add(files: FileList | File[]) {
    const bad: string[] = [];
    const next: Photo[] = [];
    for (const f of Array.from(files)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) bad.push(C.notImage(f.name));
      else next.push({ id: crypto.randomUUID(), drawer, src: URL.createObjectURL(f), alt: f.name });
    }
    setErrors(bad);
    setPhotos((all) => [...all, ...next]);
    if (!coverId && drawer === "sendable" && next[0]) setCoverId(next[0].id);
  }

  useEffect(() => {
    if (!keeper) return;
    const onPaste = (e: ClipboardEvent) =>
      e.clipboardData?.files.length && add(e.clipboardData.files);
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  function move(p: Photo) {
    setPhotos((all) =>
      all.map((x) =>
        x.id === p.id ? { ...x, drawer: x.drawer === "sendable" ? "internal" : "sendable" } : x,
      ),
    );
    setPublishing(null);
  }

  function remove(p: Photo) {
    setPhotos((all) => all.filter((x) => x.id !== p.id));
    if (p.id === cover?.id) setCoverId(ordered.find((x) => x.id !== p.id)?.id ?? null);
    setRemoving(null);
  }

  function ready() {
    if (!filled) setMissing(READY_PARTS.filter((part) => part === "LegalStatus"));
    else {
      setMissing(null);
      setActive(true);
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    add(e.dataTransfer.files);
  };
  const drop = !keeper ? null : upload === "bar" ? (
    <div
      className="text-muted-foreground flex items-center gap-3 rounded-md border border-dashed px-3 py-2 text-sm"
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <Button size="sm" variant="outline" onClick={() => input.current?.click()}>
        <UploadIcon aria-hidden /> {C.upload}
      </Button>
      <span>{C.dropHint}</span>
    </div>
  ) : (
    <div
      className={
        upload === "zone"
          ? "flex flex-col items-center gap-2 rounded-md border border-dashed px-4 py-8 text-center"
          : "flex flex-col items-center gap-2 rounded-md border px-4 py-6 text-center"
      }
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <span className="bg-muted flex size-10 items-center justify-center rounded-full">
        <ImageIcon className="size-5" aria-hidden />
      </span>
      <p className="text-sm font-medium">{C.zoneTitle}</p>
      <p className="text-muted-foreground text-xs">{C.dropHint}</p>
      <Button size="sm" variant="outline" onClick={() => input.current?.click()}>
        <UploadIcon aria-hidden /> {C.upload}
      </Button>
    </div>
  );

  const uploadButton = keeper ? (
    <Button size="sm" variant="outline" onClick={() => input.current?.click()}>
      <UploadIcon aria-hidden /> {C.upload}
    </Button>
  ) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => e.target.files && add(e.target.files)}
      />
      <Frame className="min-w-0 lg:col-span-2">
        <FrameHeader>
          <FrameTitle>
            {label("Unit")} {C.unitCode}
          </FrameTitle>
        </FrameHeader>
        <FramePanel className="flex flex-col gap-4">
          {cover ? (
            <div className="flex flex-col gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- placeholder tile from memory */}
              <img
                src={cover.src}
                alt={cover.alt}
                className="aspect-video w-full rounded-md object-cover"
              />
              <div className="flex gap-2 overflow-x-auto">
                {ordered.slice(1).map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element -- placeholder tile from memory
                  <img
                    key={p.id}
                    src={p.src}
                    alt={p.alt}
                    className="h-14 w-20 shrink-0 rounded object-cover"
                  />
                ))}
              </div>
              <Button
                size="sm"
                variant="outline"
                className="self-start"
                onClick={() => setViewing(0)}
              >
                {C.viewAll}
              </Button>
            </div>
          ) : (
            <div className="bg-muted text-muted-foreground flex h-16 items-center justify-between gap-3 rounded-md px-4">
              <span className="flex items-center gap-2 text-sm">
                <ImageIcon className="size-4" aria-hidden /> {C.noPhoto}
              </span>
              {uploadButton}
            </div>
          )}

          {/* Order of the unit record template the owner approved 29/11 (VP10 slice 2): 1 photos, 2 summary,
              4 completeness with an outline ready-to-list button at its head, 6 open listing, 7 Photos, 8 listings of the unit. */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">{label("StandardStatus")}</dt>
            <dd>{active ? label("StatusActive") : label("StatusIncomplete")}</dd>
            <dt className="text-muted-foreground">{label("ListPrice")}</dt>
            <dd>4.650.000.000</dd>
          </dl>

          <section aria-labelledby="ready-head" className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h3 id="ready-head" className="text-sm font-semibold">
                {C.completeness}
              </h3>
              {keeper && !active ? (
                <Button size="sm" variant="outline" onClick={ready}>
                  {label("ReadyToList")}
                </Button>
              ) : null}
            </div>
            {missing ? (
              <p role="alert" className="text-sm font-medium">
                {C.missing}:{" "}
                {missing.map((m) => label(m as (typeof READY_PARTS)[number])).join(", ")}.{" "}
                <span className="text-muted-foreground font-normal">{C.missingNote}</span>
              </p>
            ) : null}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {READY_PARTS.map((part) => {
                const value =
                  part === "LegalStatus" ? (filled ? C.sample.LegalStatus : null) : C.sample[part];
                return (
                  <div key={part} className="contents">
                    <dt className="text-muted-foreground">{label(part)}</dt>
                    <dd>
                      {value ?? (
                        <Button size="sm" variant="link" onClick={() => setFilled(true)}>
                          {missing?.includes(part) ? C.missing : "—"}
                        </Button>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
            {active ? <p className="text-sm">{C.nowActive}</p> : null}
          </section>

          <section aria-labelledby="offer-head" className="flex flex-col gap-1">
            <h3 id="offer-head" className="text-sm font-semibold">
              {C.openListing}
            </h3>
            <p className="text-muted-foreground text-sm">{C.standIn}</p>
          </section>

          <section aria-labelledby="photos-head" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 id="photos-head" className="text-sm font-semibold">
                {C.section}
              </h3>
              {cover ? uploadButton : null}
            </div>
            {drawers.length > 1 ? (
              <div role="tablist" className="bg-muted inline-flex self-start rounded-md p-0.5">
                {drawers.map((d) => (
                  <Button
                    key={d}
                    role="tab"
                    aria-selected={drawer === d}
                    size="sm"
                    variant={drawer === d ? "outline" : "ghost"}
                    onClick={() => setDrawer(d)}
                  >
                    {d === "sendable" ? C.sendable : C.internal} ·{" "}
                    {photos.filter((p) => p.drawer === d).length}
                  </Button>
                ))}
              </div>
            ) : null}
            {drawer === "internal" ? (
              <p className="text-muted-foreground text-xs">{C.internalNote}</p>
            ) : null}
            {upload !== "strip" ? drop : null}
            {errors.map((e) => (
              <p key={e} role="alert" className="text-destructive text-sm">
                {e}
              </p>
            ))}
            {shown.length === 0 ? (
              <p className="text-muted-foreground text-sm">{C.emptySection}</p>
            ) : (
              <ul
                className={
                  upload === "strip" ? "flex gap-2 overflow-x-auto" : "grid grid-cols-3 gap-2"
                }
              >
                {shown.map((p) => (
                  <li
                    key={p.id}
                    className={upload === "strip" ? "relative w-40 shrink-0" : "relative"}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- placeholder tile from memory */}
                    <img
                      src={p.src}
                      alt={p.alt}
                      className="aspect-square w-full rounded object-cover"
                    />
                    {p.id === cover?.id ? (
                      <span className="bg-background/90 absolute top-1 left-1 rounded px-1.5 text-xs">
                        {C.cover}
                      </span>
                    ) : null}
                    {keeper ? (
                      <div className="absolute top-1 right-1">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button size="icon-sm" variant="secondary" aria-label={C.more}>
                                <MoreHorizontalIcon aria-hidden />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end">
                            {p.drawer === "sendable" && p.id !== cover?.id ? (
                              <DropdownMenuItem onClick={() => setCoverId(p.id)}>
                                {C.setCover}
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuItem
                              onClick={() => (p.drawer === "internal" ? setPublishing(p) : move(p))}
                            >
                              {C.moveTo(p.drawer === "sendable" ? C.internal : C.sendable)}
                            </DropdownMenuItem>
                            <DropdownMenuItem variant="destructive" onClick={() => setRemoving(p)}>
                              {C.remove}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            {upload === "strip" ? drop : null}
          </section>

          <section aria-labelledby="history-head" className="flex flex-col gap-1">
            <h3 id="history-head" className="text-sm font-semibold">
              {C.listingsOfUnit}
            </h3>
            <p className="text-muted-foreground text-sm">{C.standIn}</p>
          </section>
        </FramePanel>
      </Frame>

      <Frame className="self-start lg:max-w-xs">
        <FrameHeader>
          <FrameTitle>{C.phoneCard}</FrameTitle>
        </FrameHeader>
        <FramePanel className="flex gap-3">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- placeholder tile from memory
            <img src={cover.src} alt={cover.alt} className="size-20 rounded object-cover" />
          ) : (
            <div className="bg-muted size-20 rounded" aria-hidden />
          )}
          <div className="text-sm">
            <p className="font-medium">{C.unitCode}</p>
            <p>4,65 tỷ</p>
          </div>
        </FramePanel>
      </Frame>

      <Dialog open={publishing !== null} onOpenChange={(o) => !o && setPublishing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{C.publishTitle}</DialogTitle>
            <DialogDescription>{C.publishWhat}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">{C.cancel}</Button>} />
            <Button onClick={() => publishing && move(publishing)}>{C.moveTo(C.sendable)}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={removing !== null} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{C.removeTitle}</DialogTitle>
            <DialogDescription>{C.removeWhat}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">{C.cancel}</Button>} />
            <Button variant="destructive" onClick={() => removing && remove(removing)}>
              {C.remove}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={viewing !== null} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent
          onKeyDown={(e) => {
            if (viewing === null) return;
            if (e.key === "ArrowRight") setViewing((viewing + 1) % ordered.length);
            if (e.key === "ArrowLeft") setViewing((viewing - 1 + ordered.length) % ordered.length);
          }}
        >
          <DialogHeader>
            <DialogTitle>
              {viewing !== null ? C.viewer(viewing + 1, ordered.length) : ""}
            </DialogTitle>
          </DialogHeader>
          {viewing !== null && ordered[viewing] ? (
            // eslint-disable-next-line @next/next/no-img-element -- placeholder tile from memory
            <img
              src={ordered[viewing].src}
              alt={ordered[viewing].alt}
              className="max-h-96 w-full object-contain"
            />
          ) : null}
          <DialogFooter>
            <Button
              variant="outline"
              aria-label={C.prev}
              onClick={() => setViewing(((viewing ?? 0) - 1 + ordered.length) % ordered.length)}
            >
              <ChevronLeftIcon aria-hidden />
            </Button>
            <Button
              variant="outline"
              aria-label={C.next}
              onClick={() => setViewing(((viewing ?? 0) + 1) % ordered.length)}
            >
              <ChevronRightIcon aria-hidden />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

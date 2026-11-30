"use client";
// The large photo viewer (row 15 `anh-va-san-sang-ban`, the owner's «Lối 3», 30/11): a dialog over the screen with the
// photo large, whole and uncropped, above a strip of small photos, the one in view outlined. ← → change the photo, a
// swipe on the large photo too, a press on a small one jumps to it; Esc or ✕ closes and the focus goes back to the
// photo that opened it.
// Started from ReUI c-carousel-9 (main carousel above a thumbnail strip). Kept: the main carousel and the outlined small
// photo in view. Changed, as the owner was told on the options page: the photo shows whole (object-contain, never
// cropped) and each small photo is a button a keyboard reaches. The strip is a scrolling list of the store's small photo
// buttons, the ones of the strip at the head of the record, not a second carousel: a second carousel takes ← → for
// itself and would scroll the strip instead of changing the photo.
// Base UI's Dialog rather than the kit's DialogContent, as the record panel does on a phone: DialogContent is fixed at
// 24 rem wide and takes no classes, while the owner was shown a frame up to 1100 px wide (the whole width on a phone).
import { Dialog } from "@base-ui/react/dialog";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";

import { CornerClose } from "./corner-close";

/** One photo the viewer shows: its large file, its small file, and what a screen reader hears for it. */
export interface ViewerPhoto {
  id: string;
  src: string;
  thumb: string;
  alt: string;
}

export interface PhotoViewerProps {
  photos: readonly ViewerPhoto[];
  /** The photo to open on, by position; null keeps the viewer closed. */
  at: number | null;
  onClose: () => void;
  /** The dialog's name, read by a screen reader (the screen's own word for it). */
  title: string;
  /** Where the focus goes back on closing: the photo that opened the viewer. Without it, what had the focus before. */
  returnTo?: () => HTMLElement | null;
}

export function PhotoViewer({ photos, at, onClose, title, returnTo }: PhotoViewerProps) {
  const open = at !== null && photos.length > 0;
  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogPortal>
        {/* Opened from the record, which is itself a dialog on a phone: a nested dialog draws its own backdrop. */}
        <DialogOverlay forceRender />
        {open ? (
          <ViewerBody
            key={`${at}`}
            photos={photos}
            start={Math.min(Math.max(at, 0), photos.length - 1)}
            title={title}
            returnTo={returnTo}
          />
        ) : null}
      </DialogPortal>
    </Dialog.Root>
  );
}

function ViewerBody({
  photos,
  start,
  title,
  returnTo,
}: {
  photos: readonly ViewerPhoto[];
  start: number;
  title: string;
  returnTo: (() => HTMLElement | null) | undefined;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(start);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  // The small photo in view stays in sight when the strip is wider than the screen (six photos at 360 px).
  useEffect(() => {
    thumbs.current[index]?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [index]);

  const go = useCallback(
    (to: number) => {
      const next = Math.min(Math.max(to, 0), photos.length - 1);
      setIndex(next);
      api?.scrollTo(next);
    },
    [api, photos.length],
  );

  // ← → anywhere in the viewer change the photo; the carousel's own keys work only while the focus is inside it, and
  // when they did (defaultPrevented) the photo already changed.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    }
  };

  return (
    <Dialog.Popup
      data-slot="photo-viewer"
      // The small photo opened on takes the focus; one photo alone, the dialog's own first stop (✕).
      initialFocus={() => thumbs.current[start] ?? true}
      finalFocus={() => returnTo?.() ?? true}
      onKeyDown={onKeyDown}
      // The owner's sizes at the options gate (30/11): the whole width on a phone, up to 1100 px from 768 px.
      // eslint-disable-next-line shadcn/no-arbitrary-values, onehub-ui/no-off-scale-spacing -- reason: 1100 px is the frame width the owner was shown and chose (Lối 3, 30/11); no width step of the scale is 1100 px
      className="fixed top-1/2 left-1/2 z-50 flex w-full -translate-x-1/2 -translate-y-1/2 flex-col gap-3 bg-popover p-2 pt-12 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none md:w-[min(1100px,calc(100%-2rem))] md:rounded-xl md:p-4 md:pt-12"
    >
      <Dialog.Title className="sr-only">{title}</Dialog.Title>
      <Carousel setApi={setApi} opts={{ startIndex: start }} aria-label={title}>
        <CarouselContent>
          {photos.map((p, i) => (
            <CarouselItem key={p.id} aria-label={p.alt} aria-hidden={i !== index}>
              <div className="flex h-full items-center justify-center bg-muted md:rounded-md">
                {/* eslint-disable-next-line @next/next/no-img-element -- reason: the photo route answers bytes or a 302 to a link signed for 60 s, which next/image would cache past */}
                <img
                  src={p.src}
                  alt={p.alt}
                  draggable={false}
                  // eslint-disable-next-line shadcn/no-arbitrary-values, onehub-ui/no-off-scale-spacing -- reason: 70 % and 80 % of the screen's height are the owner's sizes (Lối 3, 30/11); the height scale has no step in screen units below the whole screen
                  className="max-h-[70vh] w-auto max-w-full object-contain md:max-h-[80vh]"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      {photos.length > 1 ? (
        <ul data-slot="photo-viewer-strip" className="flex gap-2 overflow-x-auto p-1">
          {photos.map((p, i) => (
            <li
              key={p.id}
              data-current={i === index || undefined}
              className="shrink-0 rounded-lg ring-2 ring-transparent data-current:ring-primary"
            >
              <Button
                ref={(el) => {
                  thumbs.current[i] = el;
                }}
                variant="ghost"
                size="icon-lg"
                aria-label={p.alt}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- reason: see the large photo above */}
                <img
                  src={p.thumb}
                  alt=""
                  className={`size-full rounded-sm object-cover transition-opacity ${i === index ? "opacity-100" : "opacity-60"}`}
                />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      <CornerClose of="dialog" />
    </Dialog.Popup>
  );
}

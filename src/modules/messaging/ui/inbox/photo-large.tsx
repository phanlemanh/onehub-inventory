"use client";

// One photo of a group, large (row ZL-7, AC-4 and AC-5): the way to put a single one into a unit, for a group with one that
// should stay out, like a picture of papers.
import { ChevronLeftIcon, ChevronRightIcon, CircleAlertIcon } from "lucide-react";
import type { KeyboardEvent } from "react";

import { CornerClose } from "@/components/candidate/corner-close";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

import { marksOf, type PhotoLine } from "../../photo-groups";
import { PHOTO_WORDS, problemSentence } from "./photo-copy";
import {
  AddingStatus,
  AddToUnit,
  Again,
  InUnits,
  type Adding,
  type PhotoUnit,
} from "./photo-parts";
import { usePicture } from "./use-picture";

type Props = {
  lines: PhotoLine[];
  id: string;
  units: PhotoUnit[];
  adding: Adding;
  onMove: (id: string) => void;
  onAdd: (id: string, unit: PhotoUnit) => void;
  onAgain: () => void;
};

export function PhotoLarge({
  open,
  onClose,
  focusAfter,
  ...photo
}: Props & { open: boolean; onClose: () => void; focusAfter: () => HTMLElement | null }) {
  const { lines, id, onMove } = photo;
  const at = Math.max(
    0,
    lines.findIndex((line) => line.id === id),
  );
  const step = (by: number) => onMove(lines[(at + by + lines.length) % lines.length]!.id);
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // A key pressed in the menu of units comes here too, though the menu does not stand inside.
    if (!event.currentTarget.contains(event.target as Node)) return;
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  };
  return (
    <Dialog open={open} onOpenChange={(now) => now || onClose()}>
      <DialogContent
        showCloseButton={false}
        // eslint-disable-next-line shadcn/no-restyle -- a picture needs the width the owner approved for it (row ZL-7); the supplier's dialog is as wide as a form
        className="sm:max-w-2xl"
        onKeyDown={onKeyDown}
        finalFocus={focusAfter}
      >
        <DialogHeader>
          <DialogTitle>{PHOTO_WORDS.name(at, lines.length, lines[at]!.wroteAt)}</DialogTitle>
        </DialogHeader>
        <One key={lines[at]!.id} {...photo} line={lines[at]!} step={step} />
        <CornerClose of="dialog" />
      </DialogContent>
    </Dialog>
  );
}

function One({
  lines,
  line,
  units,
  adding,
  onAdd,
  onAgain,
  step,
}: Props & { line: PhotoLine; step: (by: number) => void }) {
  const { gone, units: inside } = line.photo;
  const picture = usePicture(line.id, "large", !gone);
  const state = gone ? "gone" : picture.state;
  const why = state === "waiting" || state === "shown" ? null : state;
  const { progress, end } = adding;
  // How another photo went is said under the group.
  const about = progress !== undefined || (end?.of === 1 && end.ids[0] === line.id);
  // «Try again» asks for that very unit: no second button beside it, but another unit may take the photo.
  const asked = about && end?.again ? end.unit.listingId : undefined;
  const open = units.filter(
    ({ listingId }) => listingId !== asked && !inside.some((u) => u.listingId === listingId),
  );
  return (
    <>
      <div className="flex h-80 md:h-96 items-center justify-center overflow-hidden rounded-lg bg-muted">
        {why ? (
          <div role="status" className="flex max-w-xs flex-col items-center gap-2 p-4 text-center">
            <CircleAlertIcon className="size-5 shrink-0 text-destructive" aria-hidden />
            {problemSentence(why)}
            {why === "failed" ? <Again onPress={picture.retry} /> : null}
          </div>
        ) : state === "shown" ? (
          // eslint-disable-next-line @next/next/no-img-element -- the bytes are «private, no-store»; the image optimiser would keep them on disk
          <img
            src={picture.url}
            alt=""
            onError={picture.unreadable}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="grid size-full">
            <Skeleton />
          </span>
        )}
      </div>
      <InUnits marks={marksOf([line])} of={1} />
      {about ? <AddingStatus adding={adding} onAgain={onAgain} /> : null}
      <div className="flex flex-wrap items-center justify-between gap-2 empty:hidden">
        {lines.length > 1 ? (
          <div className="flex gap-2">
            <TouchTarget phoneOnly>
              <Button variant="outline" size="sm" onClick={() => step(-1)}>
                <ChevronLeftIcon aria-hidden />
                {PHOTO_WORDS.before}
              </Button>
            </TouchTarget>
            <TouchTarget phoneOnly>
              <Button variant="outline" size="sm" onClick={() => step(1)}>
                {PHOTO_WORDS.next}
                <ChevronRightIcon aria-hidden />
              </Button>
            </TouchTarget>
          </div>
        ) : null}
        {state === "shown" && !progress ? (
          <AddToUnit
            units={open}
            words={PHOTO_WORDS.addThis}
            onPick={(unit) => onAdd(line.id, unit)}
          />
        ) : null}
      </div>
    </>
  );
}

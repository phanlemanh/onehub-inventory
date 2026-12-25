"use client";

// What the group of photos and the large one share (row ZL-7): the button that puts photos into a unit, how that went, and
// the units they are in.
import {
  Building2Icon,
  CheckIcon,
  CircleAlertIcon,
  ImagePlusIcon,
  RotateCcwIcon,
} from "lucide-react";
import Link from "next/link";

import { Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatMoney } from "@/lib/format";
import { recordPath, type KeptUnit } from "@/modules/listings";

import type { GroupMarks } from "../../photo-groups";
import { INBOX_COPY, openRecord } from "./copy";
import { PHOTO_WORDS, problemSentence } from "./photo-copy";
import type { useAddPhotos } from "./use-add-photos";

/** A unit of this owner that the person keeps. */
export type PhotoUnit = Pick<KeptUnit, "listingId" | "unitCode" | "listPrice">;
export type Adding = ReturnType<typeof useAddPhotos>;

/** One unit is on the button itself; several are a menu. The machine never picks one. */
export function AddToUnit({
  units,
  words,
  onPick,
}: {
  units: PhotoUnit[];
  words: (code: string | null) => string;
  onPick: (unit: PhotoUnit) => void;
}) {
  const [first, ...others] = units;
  if (!first) return null;
  if (others.length === 0)
    return (
      <TouchTarget phoneOnly>
        <Button variant="outline" size="sm" onClick={() => onPick(first)}>
          <ImagePlusIcon aria-hidden />
          {words(first.unitCode)}
        </Button>
      </TouchTarget>
    );
  return (
    <DropdownMenu>
      <TouchTarget phoneOnly>
        <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
          <ImagePlusIcon aria-hidden />
          {words(null)}
        </DropdownMenuTrigger>
      </TouchTarget>
      <DropdownMenuContent className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{INBOX_COPY.unitsTitle}</DropdownMenuLabel>
          {units.map((unit) => (
            <DropdownMenuItem key={unit.listingId} onClick={() => onPick(unit)}>
              <Building2Icon aria-hidden />
              <span className="tabular-nums">
                {unit.unitCode || INBOX_COPY.noCode} ·{" "}
                {unit.listPrice === null ? INBOX_COPY.noPrice : formatMoney(unit.listPrice)}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** How far it is, or what did not go in and why. A press that went well leaves nothing here. */
export function AddingStatus({ adding, onAgain }: { adding: Adding; onAgain: () => void }) {
  const { progress, end } = adding;
  const said = end && end.in < end.of ? sentencesOf(end) : null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-2 text-xs empty:hidden">
      {progress ? <Working>{PHOTO_WORDS.adding(progress.at, progress.of)}</Working> : null}
      {said ? (
        <span className="flex items-start gap-1">
          <CircleAlertIcon className="mt-px size-3.5 shrink-0 text-destructive" aria-hidden />
          {said}
        </span>
      ) : null}
      {end?.again ? <Again onPress={onAgain} /> : null}
    </div>
  );
}
function sentencesOf({ in: got, of, stop, problems, unsure }: NonNullable<Adding["end"]>): string {
  const why =
    stop === "full"
      ? PHOTO_WORDS.full
      : stop
        ? unsure
          ? PHOTO_WORDS.notMineUnsure
          : PHOTO_WORDS.notMine
        : null;
  const [only] = problems.values();
  if (of === 1) return why ?? (only ? problemSentence(only) : "");
  // With nothing in, the reason that stopped them all says it.
  return [got > 0 || !why ? PHOTO_WORDS.partly(got, of) : null, why].filter(Boolean).join(" ");
}

export function Again({ onPress }: { onPress: () => void }) {
  return (
    <TouchTarget phoneOnly>
      <Button size="xs" variant="outline" onClick={onPress}>
        <RotateCcwIcon aria-hidden />
        {PHOTO_WORDS.again}
      </Button>
    </TouchTarget>
  );
}

/** The units these photos are in. Which one somebody else keeps is not known here. */
export function InUnits({ marks, of }: { marks: GroupMarks; of: number }) {
  return (
    <>
      {marks.units.map(({ listingId, code, count }) => (
        <InUnit key={listingId}>
          {count === of ? PHOTO_WORDS.allIn : PHOTO_WORDS.someIn(count, of)}
          <Link
            href={recordPath(listingId)}
            aria-label={openRecord(code)}
            className="font-medium tabular-nums underline underline-offset-2"
          >
            {code || PHOTO_WORDS.noCode}
          </Link>
        </InUnit>
      ))}
      {marks.elsewhere > 0 ? <InUnit>{PHOTO_WORDS.elsewhere}</InUnit> : null}
    </>
  );
}
function InUnit({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-1 text-xs">
      <CheckIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

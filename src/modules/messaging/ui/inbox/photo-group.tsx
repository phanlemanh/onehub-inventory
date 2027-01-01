"use client";

// Photos an owner sent, together as the chat app shows them (row ZL-7, AC-4 and AC-5). Under them, the button that puts all
// of them into a unit: only while none is in one, since who came before may have left one out on purpose.
import { CheckIcon, CircleAlertIcon } from "lucide-react";
import { useRef, useState, type ReactNode, type RefCallback } from "react";

import { PictureWaiting } from "@/components/candidate/pane-state";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent, MessageFooter } from "@/components/ui/message";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/format";

import { marksOf, type PhotoLine } from "../../photo-groups";
import { useTell } from "./drafts";
import { PHOTO_WORDS, problemSentence } from "./photo-copy";
import type { AddProblem } from "./photo-doors";
import { PhotoLarge } from "./photo-large";
import { AddingStatus, AddToUnit, Again, InUnits, type PhotoUnit } from "./photo-parts";
import { useAddPhotos, type UnitOfOwner } from "./use-add-photos";
import { useCameNear, usePicture } from "./use-picture";

export type { PhotoUnit } from "./photo-parts";

const PLACES = 9;

export function PhotoGroup({
  lines,
  units,
  menu,
}: {
  lines: PhotoLine[];
  /** The units of this owner that the person keeps; without one they only look. */
  units: PhotoUnit[];
  /** What else can be done with these lines, beside their hour. */
  menu?: ReactNode;
}) {
  const adding = useAddPhotos(lines);
  const [large, setLarge] = useState({ id: lines[0]!.id, open: false });
  const places = useRef(new Map<string, HTMLElement>());
  const last = useRef<HTMLElement | null>(null);

  const of = lines.length;
  const shown = lines.slice(0, PLACES);
  const marks = marksOf(lines);
  const there = lines.filter((line) => !line.photo.gone);
  const { end, progress } = adding;
  const say = useTell();

  const tell = (all: boolean, n: number, { code }: UnitOfOwner) => {
    if (all) say({ message: PHOTO_WORDS.added(n, code) });
  };
  const add = async (ids: string[], unit: PhotoUnit) => {
    const into = { listingId: unit.listingId, code: unit.unitCode };
    tell(await adding.add(ids, into), ids.length, into);
  };
  const again = async () => {
    if (end) tell(await adding.retry(), end.of, end.unit);
  };

  return (
    <Message align="start" data-kind="photos">
      <MessageContent>
        <ul
          className={cn(
            "grid w-full gap-1.5",
            of === 1 ? "max-w-72" : of === 2 ? "max-w-80 grid-cols-2" : "max-w-md grid-cols-3",
          )}
        >
          {shown.map((line, n) => (
            <Place
              key={line.id}
              line={line}
              name={PHOTO_WORDS.name(n, of, line.wroteAt)}
              more={n === PLACES - 1 ? of - PLACES : 0}
              alone={of === 1}
              problem={progress ? undefined : end?.problems.get(line.id)}
              onOpen={() => setLarge({ id: line.id, open: true })}
              place={(element) => {
                if (element) places.current.set(line.id, element);
                else places.current.delete(line.id);
                if (element && n === shown.length - 1) last.current = element;
              }}
            />
          ))}
        </ul>
        {lines.map(({ id, photo }) =>
          photo.caption ? (
            <Bubble key={id} variant="outline">
              <BubbleContent>
                <span className="whitespace-pre-wrap">{photo.caption}</span>
              </BubbleContent>
            </Bubble>
          ) : null,
        )}
        <div className="flex flex-col items-start gap-2 empty:hidden">
          <InUnits marks={marks} of={of} />
          <AddingStatus adding={adding} onAgain={() => void again()} />
          {marks.untouched && there.length > 0 && !progress && !end?.again ? (
            <AddToUnit
              units={units}
              words={(code) => PHOTO_WORDS.addAll(there.length, code)}
              onPick={(unit) =>
                void add(
                  there.map((line) => line.id),
                  unit,
                )
              }
            />
          ) : null}
        </div>
        <MessageFooter>
          <span className="tabular-nums">{formatTime(lines.at(-1)!.wroteAt)}</span>
          {menu}
        </MessageFooter>
      </MessageContent>
      <PhotoLarge
        lines={lines}
        id={large.id}
        open={large.open}
        units={units}
        adding={adding}
        onMove={(id) => setLarge({ id, open: true })}
        onClose={() => setLarge((now) => ({ ...now, open: false }))}
        onAdd={(id, unit) => void add([id], unit)}
        onAgain={() => void again()}
        // One that has no place of its own here stands behind the last.
        focusAfter={() => places.current.get(large.id) ?? last.current}
      />
    </Message>
  );
}

function Place({
  line,
  name,
  more,
  alone,
  problem,
  onOpen,
  place,
}: {
  line: PhotoLine;
  name: string;
  /** How many photos stand behind this one. */
  more: number;
  alone: boolean;
  /** Why it did not go into the unit. */
  problem: AddProblem | undefined;
  onOpen: () => void;
  /** Where the focus comes back to: the small picture, or what says why there is none. */
  place: RefCallback<HTMLElement>;
}) {
  const { photo } = line;
  const item = useRef<HTMLLIElement>(null);
  const near = useCameNear(item);
  const picture = usePicture(line.id, "small", near && !photo.gone);
  const { state } = picture;
  const why =
    problem ?? (photo.gone ? "gone" : state === "waiting" || state === "shown" ? null : state);
  const shape = alone ? "aspect-4/3" : "aspect-square";
  return (
    <li ref={item} className="relative min-w-0">
      {why ? (
        <div
          ref={place}
          tabIndex={-1}
          className={cn(
            "flex min-h-full w-full flex-col items-center justify-center gap-1 rounded-lg border bg-background p-2 text-center text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            // It may grow: a sentence is never cut.
            alone ? "min-h-40" : "min-h-24",
          )}
        >
          <CircleAlertIcon className="size-4 shrink-0 text-destructive" aria-hidden />
          <span>{problemSentence(why)}</span>
          {why === "failed" && !problem ? <Again onPress={picture.retry} /> : null}
        </div>
      ) : (
        // eslint-disable-next-line onehub-ui/no-raw-controls -- the small picture is the control, as in the photos of a record: the store's Button frames words and icons, not a picture
        <button
          ref={place}
          type="button"
          onClick={onOpen}
          aria-label={name + (more > 0 ? PHOTO_WORDS.more(more) : "")}
          className="relative block w-full overflow-hidden rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {state === "shown" ? (
            // eslint-disable-next-line @next/next/no-img-element -- the bytes are «private, no-store»; the image optimiser would keep them on disk
            <img
              src={picture.url}
              alt=""
              onError={picture.unreadable}
              className={cn(shape, "w-full object-cover")}
            />
          ) : (
            <span className={cn(shape, "grid w-full")}>
              <PictureWaiting />
            </span>
          )}
          {more > 0 ? (
            <span className="absolute inset-0 flex items-center justify-center bg-foreground/60 text-lg font-medium text-background tabular-nums">
              +{more}
            </span>
          ) : null}
        </button>
      )}
      {photo.units.length > 0 || photo.elsewhere ? (
        <span
          data-slot="photo-in"
          className="pointer-events-none absolute end-1.5 top-1.5 rounded-full bg-background p-1"
        >
          <CheckIcon className="size-3.5" aria-hidden />
        </span>
      ) : null}
    </li>
  );
}

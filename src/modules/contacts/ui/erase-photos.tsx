"use client";
// Row ZL-7 (the-can-va-anh-chu-gui, AC-8): in the box that erases a person, what happens to the photos they sent that are in
// units: how many go for good, and which ones stay, each a link to its place in the unit. This module does not know where the
// photos come from: the page lends the question, and without a lender the box is the one of row 18b.
import { ImageOffIcon, RotateCcwIcon } from "lucide-react";
import { createContext, use, type ReactNode, type Ref } from "react";

import { Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { SentPhotos } from "../contacts";

import { CONTACTS_COPY } from "./contacts-copy";

const C = CONTACTS_COPY.erase.photos;

/** Asks for the photos a contact sent; «expired» once the session ended, null when they could not be read for any other reason. */
export type ReadSentPhotos = (contactId: string) => Promise<SentPhotos | "expired" | null>;
/** What the box knows of them. */
export type ShownPhotos = SentPhotos | "reading" | "expired" | null;

const ReadContext = createContext<ReadSentPhotos | null>(null);
export function SentPhotosProvider({
  read,
  children,
}: {
  read: ReadSentPhotos;
  children: ReactNode;
}) {
  return <ReadContext value={read}>{children}</ReadContext>;
}
export const useReadSentPhotos = (): ReadSentPhotos | null => use(ReadContext);

/** Nobody lends the photos, or the person sent none. */
export const NO_PHOTOS: SentPhotos = { internal: 0, kept: [] };
/** What the part says of a list: two lists that say the same are the same to whoever pressed. */
export const saidOf = ({ internal, kept }: SentPhotos): string =>
  JSON.stringify([internal, kept.map(({ photoId, unitCode }) => `${photoId} ${unitCode}`).sort()]);

/** The photos that stay roll in here; lower on a low screen, so that the buttons under them stay on it. */
const LIST = "max-h-56 [@media(max-height:43.75rem)]:max-h-24";
/**
 * The room of the longest list, its two lines over it included, taken while it is read: the box stands in the middle of the
 * screen, so one that grew would bring the button that erases to where «Thôi» just stood.
 */
const LONGEST = "min-h-80 [@media(max-height:43.75rem)]:min-h-48";

/** `changed`: what is said of a list that is another one than when the erase was pressed. */
export function ErasePhotos({
  photos,
  changed,
  onRetry,
  ref,
}: {
  photos: ShownPhotos;
  changed?: string | undefined;
  onRetry: () => void;
  ref?: Ref<HTMLDivElement>;
}) {
  const body = bodyOf(photos, onRetry);
  if (!body && !changed) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-slot="erase-photos"
      className={cn(
        "flex flex-col gap-2 rounded-lg border p-3 text-sm",
        photos === "reading" && LONGEST,
      )}
    >
      {changed ? <p role="alert">{changed}</p> : null}
      {body}
    </div>
  );
}

function bodyOf(photos: ShownPhotos, onRetry: () => void): ReactNode {
  if (photos === "reading")
    return (
      <p role="status">
        <Working>{C.reading}</Working>
      </p>
    );
  if (photos === null || photos === "expired")
    return (
      <div className="flex flex-wrap items-center gap-2">
        <p role="alert" className="flex items-center gap-1.5">
          <ImageOffIcon className="size-4 shrink-0 text-destructive" aria-hidden />
          {photos ? CONTACTS_COPY.erase.expired : C.failed}
        </p>
        <TouchTarget phoneOnly>
          <Button type="button" size="xs" variant="outline" onClick={onRetry}>
            <RotateCcwIcon aria-hidden />
            {C.retry}
          </Button>
        </TouchTarget>
      </div>
    );
  const { internal, kept } = photos;
  if (internal === 0 && kept.length === 0) return null;
  return (
    <>
      <p className="font-medium">{C.title}</p>
      {internal > 0 ? <p>{C.gone(internal)}</p> : null}
      {kept.length > 0 ? (
        <ul className={cn("flex flex-col gap-2 overflow-y-auto", LIST)}>
          {kept.map(({ photoId, unitCode, href, thumb }, i) => (
            <li key={photoId} className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- the bytes are «private, no-store»; the image optimiser would keep them on disk */}
              <img
                src={thumb}
                alt={C.stays}
                className="size-14 shrink-0 rounded-md bg-muted object-cover"
              />
              <p>
                {i === 0 ? `${C.kept(kept.length)} ` : null}
                {/* A tab of its own: the box stays open, and reads the photos again when the person is back. */}
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className="font-medium underline underline-offset-2"
                >
                  {C.open(unitCode)}
                </a>
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the photo part: the two photo tabs by permission.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts.
// The part is drawn in the record's own section frame (its title row and head buttons, 44 px under 768 px); a person who
// may manage the photos of this listing gets the writing part, inside the permission gate of manageListingPhotos, and
// everyone else the same part for viewing. Only the newest listing is managed; an earlier one shows its photos.
import type { ReactNode } from "react";

import { PermittedAction, usePermitted } from "@/modules/identity/ui";

import { Section } from "../listing-record-full";
import { PHOTO_COPY } from "../photos/copy";
import { PhotoPart } from "../photos/photo-part";

import type { RecordPartProps } from "./types";

const frame = (head: ReactNode, body: ReactNode) => (
  <Section slot="record-photo-manager" title={PHOTO_COPY.section} action={head}>
    {body}
  </Section>
);

export function RecordPhotoManager({
  listing,
  data,
  isNewest,
  keeper,
}: RecordPartProps): ReactNode {
  const permitted = usePermitted();
  const mine = keeper?.kind === "viewer";
  const internal = permitted("viewInternalPhotos", mine);
  const part = (manage: boolean) => (
    <PhotoPart
      key={listing.id}
      listingId={listing.id}
      unitNumber={data.unit.unitNumber}
      manage={manage}
      internal={internal}
      frame={frame}
    />
  );
  if (isNewest && permitted("manageListingPhotos", mine))
    return (
      <PermittedAction action="manageListingPhotos" mine={mine}>
        {part(true)}
      </PermittedAction>
    );
  return part(false);
}

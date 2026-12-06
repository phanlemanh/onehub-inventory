"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the photo part: the two photo tabs by permission.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts.
// The part is drawn in the record's own section frame (its title row and head buttons, 44 px under 768 px). What a
// person may do comes from three actions of the same scope, own being the unit one keeps: addListingPhoto (AddPhotos,
// drop, paste), updateListingPhoto (cover, tab) and removeListingPhoto (remove, undo). Only the newest listing is
// managed; an earlier one shows its photos.
import type { ReactNode } from "react";

import { PermittedAction, usePermitted } from "@/modules/identity/ui";

import { Section } from "../listing-record-full";
import { PHOTO_COPY } from "../photos/copy";
import { PhotoPart, VIEW_ONLY, type PhotoRights } from "../photos/photo-part";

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
  const can: PhotoRights = isNewest
    ? {
        add: permitted("addListingPhoto", mine),
        update: permitted("updateListingPhoto", mine),
        remove: permitted("removeListingPhoto", mine),
      }
    : VIEW_ONLY;
  return (
    <>
      {/* Each action's gate records its decision for the role × screen browser suite (row 9b); the part itself draws
          the buttons from `can`. */}
      {isNewest ? (
        <>
          <PermittedAction action="addListingPhoto" mine={mine}>
            {null}
          </PermittedAction>
          <PermittedAction action="updateListingPhoto" mine={mine}>
            {null}
          </PermittedAction>
          <PermittedAction action="removeListingPhoto" mine={mine}>
            {null}
          </PermittedAction>
        </>
      ) : null}
      <PhotoPart
        key={listing.id}
        listingId={listing.id}
        unitNumber={data.unit.unitNumber}
        can={can}
        internal={internal}
        frame={frame}
      />
    </>
  );
}

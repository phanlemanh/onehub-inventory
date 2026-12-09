"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the owner part: the owner's number, and removing an owner written by mistake.
// Filled by row 13 `so-chu-nha`. Only that row edits this file; the record frame reads it through ./order.ts.
// The part's work lives in the contacts module (its `ui` door); this slot only puts it in the record's own section, so
// the part's head is the frame's head and its buttons pass the button keeper as every section's do.
import type { ReactNode } from "react";

import { useOwnerPart } from "@/modules/contacts/ui";

import { Section } from "../listing-record-full";

import type { RecordPartProps } from "./types";

/** Nothing for a person who may not see the owners of this listing: no line, no title. */
export function RecordOwner({ listing }: RecordPartProps): ReactNode {
  // Keyed by listing: turning to another listing starts the part afresh, every number masked again.
  return <OwnerSection key={listing.id} listingId={listing.id} />;
}

function OwnerSection({ listingId }: { listingId: string }) {
  const part = useOwnerPart({ listingId });
  if (!part) return null;
  return (
    <Section slot="record-owner" title={part.title} action={part.head}>
      {part.body}
    </Section>
  );
}

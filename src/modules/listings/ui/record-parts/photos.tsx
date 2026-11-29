"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the cover photo and the photo strip at the top of the record.
// The frame wraps this slot: on a phone it runs edge to edge (no side padding), from 768 px it stays inside the body.
// Filled by row 15 `anh-va-san-sang-ban`. Only that row edits this file; the record frame reads it through ./order.ts.
import type { ReactNode } from "react";

/** Empty until row 15 fills it: renders nothing and leaves no trace in the record. */
export function RecordPhotos(): ReactNode {
  return null;
}

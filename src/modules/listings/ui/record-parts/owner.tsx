"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the «Chủ nhà» part: the owner's number, and removing an owner written by mistake.
// Filled by row 13 `so-chu-nha`. Only that row edits this file; the record frame reads it through ./order.ts.
import type { ReactNode } from "react";

/** Empty until row 13 fills it: renders nothing and leaves no trace in the record. */
export function RecordOwner(): ReactNode {
  return null;
}

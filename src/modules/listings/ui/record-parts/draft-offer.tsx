"use client";
// Draft slot of the unit record template (design/patterns/ho-so-can.md, draft state): the open listing part's rows of a
// new record — the list agent and the asking price.
// Filled by row 12 `them-can` (hàng 12). Only that row edits this file; the record frame reads it through ./order.ts.
import type { ReactNode } from "react";

/** Empty until row 12 fills it: renders nothing, and the draft's open listing part leaves no trace. */
export function DraftOffer(): ReactNode {
  return null;
}

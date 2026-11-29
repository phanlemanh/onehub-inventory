"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the «Lịch sử» part, always last in the record.
// Filled by row 3c `lich-su-cua-can`. Only that row edits this file; the record frame reads it through ./order.ts.
import type { ReactNode } from "react";

/** Empty until row 3c fills it: renders nothing and leaves no trace in the record. */
export function RecordHistory(): ReactNode {
  return null;
}

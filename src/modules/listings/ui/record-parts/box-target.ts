"use client";
// Which box of the record is open, and on what (rows 18d, 12): kept outside React, because the «…» item that opens it is
// a pure function and the box stands elsewhere in the record.
import { useEffect, useRef, useSyncExternalStore } from "react";

import type { Left } from "@/components/candidate/way-back";

import { inItsRecord, type InRecord } from "../ways-back-context";

export interface BoxTarget<D extends InRecord> {
  listingId: string;
  unitNumber: string;
  /** What the box held when it was left, to open it on again (ways-back.tsx). */
  again?: Left<D>;
}

export interface BoxOf<D extends InRecord> {
  open: (at: BoxTarget<D> | null) => void;
  /** What the box is open on, for the one place that draws it; null while it is closed. */
  useTarget: () => BoxTarget<D> | null;
}

export function boxOf<D extends InRecord>(): BoxOf<D> {
  let target: BoxTarget<D> | null = null;
  const listeners = new Set<() => void>();
  const open = (at: BoxTarget<D> | null) => {
    target = at;
    for (const listener of listeners) listener();
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };
  const useTarget = () => {
    const at = useSyncExternalStore(
      subscribe,
      () => target,
      () => null,
    );
    // Opened again for a record that did not come: it goes, rather than open over another one.
    const lost = at?.again !== undefined && !inItsRecord(at.again.draft);
    const here = useRef(false);
    useEffect(() => {
      if (lost) open(null);
    }, [lost]);
    // The record left with its box open (the browser's Back, another page): the box goes with it, or it would stand
    // there by itself the next time a record opens. Asked a moment later: React may only be drawing the record again,
    // and a way back may have named the next record's box already.
    useEffect(() => {
      here.current = true;
      return () => {
        here.current = false;
        queueMicrotask(() => {
          if (!here.current && at !== null && target === at) open(null);
        });
      };
    }, [at]);
    return lost ? null : at;
  };
  return { open, useTarget };
}

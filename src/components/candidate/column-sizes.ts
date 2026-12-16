"use client";

// TRIAL (owner, 2026-12-16: people stretch the columns of a data grid). The widths a person dragged the columns to, by
// column, so they hold on every tab and after a reload. A preference of the screen: no company data is kept.
import type { ColumnSizingState, Updater } from "@tanstack/react-table";
import { useCallback, useSyncExternalStore } from "react";

const STORE_KEY = "inventory_trial_column_sizes";
const NONE: ColumnSizingState = {};
const listeners = new Set<() => void>();
/** The last text read and what it says, so a read with nothing new gives the same object. */
let cache: { raw: string | null; sizes: ColumnSizingState } = { raw: null, sizes: NONE };

function parse(raw: string | null): ColumnSizingState {
  if (raw === null) return NONE;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return NONE;
    return Object.fromEntries(
      Object.entries(value).filter(
        (entry): entry is [string, number] => Number.isFinite(entry[1]) && entry[1] > 0,
      ),
    );
  } catch {
    // A text this code did not write: the columns start at their own widths.
    return NONE;
  }
}

function read(): ColumnSizingState {
  const raw = window.localStorage.getItem(STORE_KEY);
  if (raw !== cache.raw) cache = { raw, sizes: parse(raw) };
  return cache.sizes;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The dragged widths and how to change them, in the shape the table asks for. */
export function useColumnSizes(): [
  ColumnSizingState,
  (change: Updater<ColumnSizingState>) => void,
] {
  const sizes = useSyncExternalStore(subscribe, read, () => NONE);
  const change = useCallback((next: Updater<ColumnSizingState>) => {
    const value = typeof next === "function" ? next(read()) : next;
    window.localStorage.setItem(STORE_KEY, JSON.stringify(value));
    for (const listener of listeners) listener();
  }, []);
  return [sizes, change];
}

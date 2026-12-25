"use client";
// Row 14 (hom-nay), AC-7: the call a phone is in the middle of, kept for this browser tab only (sessionStorage), so the
// result panel opens again after the page reloads while the person is on the phone. Only the listing's id and the
// choice made so far: never a number, a name or anything typed (AGENTS.md: no copy of company data on the device).
import { useMemo, useSyncExternalStore } from "react";

import type { OwnerCallOutcome } from "@/generated/ontology";
import { OWNER_CALL_DOOR_OUTCOMES } from "@/modules/listings";
import type { CallOutcome } from "@/modules/listings/ui";

/**
 * What the panel has picked: one of row 14's four choices, as its saved outcome names them, or an outcome of the unit's
 * status when the panel saves a call (DT-3's reminder frame, DT-2's table).
 */
export type CallChoice = Extract<CallOutcome, { kind: "saved" }>["choice"] | OwnerCallOutcome;

/** The one key the tab keeps. */
export const CALL_KEY = "hom-nay:goi";

export interface KeptCall {
  listingId: string;
  choice: CallChoice | null;
}

const CHOICES: readonly CallChoice[] = [
  "lower",
  "keep",
  "deal",
  "no-answer",
  ...OWNER_CALL_DOOR_OUTCOMES,
];

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Keeps the call in progress: the listing and the choice, nothing else. */
export function keepCall(call: KeptCall): void {
  const kept: KeptCall = { listingId: call.listingId, choice: call.choice };
  storage()?.setItem(CALL_KEY, JSON.stringify(kept));
}

/** A kept call from its stored text; anything that is not exactly a kept call reads as none. */
function parseKept(raw: string | null | undefined): KeptCall | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as { listingId?: unknown; choice?: unknown };
    if (typeof v.listingId !== "string" || v.listingId === "") return null;
    const choice =
      typeof v.choice === "string" && (CHOICES as readonly string[]).includes(v.choice)
        ? (v.choice as CallChoice)
        : null;
    return { listingId: v.listingId, choice };
  } catch {
    return null;
  }
}

/** The call kept by this tab, or null. */
export function keptCall(): KeptCall | null {
  return parseKept(storage()?.getItem(CALL_KEY));
}

const unchanging = () => () => {};

/**
 * The call this tab kept when the page was loaded: undefined on the server and while the page hydrates (the server cannot
 * read the tab's storage), then the kept call or null. Read once: later the screen's own panel state decides.
 */
export function useKeptCall(): KeptCall | null | undefined {
  const raw = useSyncExternalStore(
    unchanging,
    () => storage()?.getItem(CALL_KEY) ?? null,
    () => undefined,
  );
  return useMemo(() => (raw === undefined ? undefined : parseKept(raw)), [raw]);
}

/** Forgets the call once its panel closes. */
export function forgetCall(): void {
  storage()?.removeItem(CALL_KEY);
}

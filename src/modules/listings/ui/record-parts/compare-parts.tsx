"use client";
// Parts the «So giá» tab and its compact view share (row 14b, can-cu-tra-gia), in the «gọn» layout the owner chose on
// 12/12: a fact as label over value, a block's head, the loading placeholder, the failed line with «Thử lại», and the
// words of each difference. Nothing here proposes a price: the badges only say how far two numbers stand apart.
import { useEffect, useState, type ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";

import { bandOfComparables, percentOff, type Band, type ComparablesView } from "../../comparables";

import type { Load } from "./compare-load";
import { COMPARE_COPY as C } from "./compare-copy";

/** Under one second a wait shows nothing (design/behaviors.md). */
const WAIT_SHOWN_AFTER_MS = 1000;

/** «thấp hơn căn này 7,5 %»: a floor against this unit's net, the unit the base. */
export function againstUnit(floor: number, subjectNet: number | null): string | null {
  const p = percentOff(floor, subjectNet);
  return p ? C.againstUnit(p) : null;
}

/** «căn này cao hơn 2,4 %»: this unit against the middle of the band, the middle the base (AC-3). */
export function againstMiddle(subjectNet: number | null, mid: number): string | null {
  const p = percentOff(subjectNet, mid);
  return p ? C.againstMiddle(p) : null;
}

/** The band of a read: none for a whole building (Hỏi-9), nor under two units with a net. */
export function bandOfRead(view: ComparablesView): Band | null {
  return view.scope === "same-bedrooms" ? bandOfComparables(view.items) : null;
}

/** Why there is no middle, in a few words under «Mức giữa cùng loại». */
export function noBandWord(load: Load<ComparablesView>): string {
  if (load.state !== "ready") return C.noBand.failed;
  if (load.data.noRow) return C.noBand.none;
  if (load.data.scope === "whole-building") return C.noBand.noBedrooms;
  const nets = load.data.items.filter((i) => i.net !== null).length;
  return nets === 0 ? C.noBand.none : C.noBand.one;
}

/**
 * The badge sits in narrow cells (the summary's three columns, the compact two, the floor field) of a call panel that
 * is 367px wide at 1024: it wraps inside its cell instead of keeping the library badge's one unbreakable line, which
 * spilled past the panel (round 4 of can-cu-tra-gia, AC-1).
 */
export function DiffBadge({ text }: { text: string | null }) {
  return text ? (
    <Badge
      variant="secondary"
      size="sm"
      data-slot="compare-diff"
      className="h-auto max-w-full shrink py-0.5 text-left leading-tight whitespace-normal"
    >
      {text}
    </Badge>
  ) : null;
}

export function Fact({
  name,
  value,
  sub,
  slot,
}: {
  name: string;
  value: ReactNode;
  sub?: ReactNode;
  slot?: string;
}) {
  return (
    <div data-slot={slot} className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{name}</dt>
      <dd className="text-base font-semibold tabular-nums">{value}</dd>
      {sub ? <dd className="flex flex-wrap items-center gap-1 text-xs">{sub}</dd> : null}
    </div>
  );
}

/**
 * A block still loading: one muted line in its place, as the record's history waits (history.tsx). Under one second it
 * shows nothing (design/behaviors.md), the screen reader still hears what loads.
 */
export function Waiting({ what }: { what: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), WAIT_SHOWN_AFTER_MS);
    return () => clearTimeout(t);
  }, []);
  return (
    <p
      data-slot="compare-waiting"
      role="status"
      aria-busy="true"
      aria-label={C.loading(what)}
      className="text-sm text-muted-foreground"
    >
      {shown ? C.loading(what) : null}
    </p>
  );
}

/** A block that could not load: the sentence and «Thử lại», which reads that block again. */
export function Failed({ text, retry, slot }: { text: string; retry: () => void; slot: string }) {
  return (
    <div data-slot={slot} className="flex flex-wrap items-center gap-3 text-sm">
      <span role="alert" className="text-destructive">
        {text}
      </span>
      <Button type="button" size="sm" variant="outline" onClick={retry}>
        {C.failed.retry}
      </Button>
    </div>
  );
}

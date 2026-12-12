"use client";
// The band bar of «So giá» (row 14b, can-cu-tra-gia, AC-3), as the owner chose it on the clickable proto: the low and
// the high at the two ends, the middle under its own tick, and this unit as a dot. The middle label takes a row of its
// own when it would touch an end label (a narrow panel, or a middle close to one end).
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";

import { formatMoney } from "@/lib/format";

import type { Band } from "../../comparables";

import { COMPARE_COPY as C } from "./compare-copy";

/** Inset, in rem, that keeps the middle label inside the bar at either end. */
const MID_INSET_REM = 2.5;
/** Space, in px, the middle label keeps from the low and high labels before it takes a row of its own. */
const MID_GAP_PX = 8;

function BandLabel({ name, value }: { name: string; value: number }) {
  return (
    <>
      <span className="block text-muted-foreground">{name}</span>
      {formatMoney(value)}
    </>
  );
}

/** Whether the middle label, under its own tick, would touch the low or high label. */
export function useMidNeedsOwnRow(
  rowRef: RefObject<HTMLDivElement | null>,
  lowRef: RefObject<HTMLSpanElement | null>,
  highRef: RefObject<HTMLSpanElement | null>,
  midRef: RefObject<HTMLSpanElement | null>,
  midAt: number,
): boolean {
  const [ownRow, setOwnRow] = useState(false);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const check = () => {
      const [low, high, mid] = [lowRef.current, highRef.current, midRef.current];
      if (!low || !high || !mid) return;
      const width = row.clientWidth;
      const inset = MID_INSET_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
      const centre = Math.min(width - inset, Math.max(inset, (width * midAt) / 100));
      const half = mid.offsetWidth / 2;
      setOwnRow(
        centre - half < low.offsetWidth + MID_GAP_PX ||
          centre + half > width - high.offsetWidth - MID_GAP_PX,
      );
    };
    check();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(check);
    observer.observe(row);
    return () => observer.disconnect();
  }, [rowRef, lowRef, highRef, midRef, midAt]);
  return ownRow;
}

export function BandBar({ band, here }: { band: Band; here: number | null }) {
  const span = band.high - band.low || 1;
  const at = (v: number) => Math.min(100, Math.max(0, ((v - band.low) / span) * 100));
  const midAt = at(band.mid);
  const rowRef = useRef<HTMLDivElement>(null);
  const lowRef = useRef<HTMLSpanElement>(null);
  const highRef = useRef<HTMLSpanElement>(null);
  const midRef = useRef<HTMLSpanElement>(null);
  const ownRow = useMidNeedsOwnRow(rowRef, lowRef, highRef, midRef, midAt);
  const mid = (
    <span
      ref={midRef}
      className="absolute top-0 left-(--x) -translate-x-1/2 text-center whitespace-nowrap"
      style={
        {
          "--x": `clamp(${MID_INSET_REM}rem, ${midAt}%, calc(100% - ${MID_INSET_REM}rem))`,
        } as CSSProperties
      }
    >
      <BandLabel name={C.band.mid} value={band.mid} />
    </span>
  );
  return (
    <div data-slot="compare-band" className="flex flex-col gap-1.5">
      <div className="relative h-2 rounded-full bg-muted" aria-hidden="true">
        <span
          className="absolute inset-y-0 left-(--x) w-px bg-muted-foreground/60"
          style={{ "--x": `${midAt}%` } as CSSProperties}
        />
        {here !== null ? (
          <span
            data-slot="compare-band-here"
            className="absolute top-1/2 left-(--x) size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary"
            style={{ "--x": `${at(here)}%` } as CSSProperties}
          />
        ) : null}
      </div>
      <div ref={rowRef} className="relative flex justify-between text-xs tabular-nums">
        <span ref={lowRef}>
          <BandLabel name={C.band.low} value={band.low} />
        </span>
        {ownRow ? null : mid}
        <span ref={highRef} className="text-right">
          <BandLabel name={C.band.high} value={band.high} />
        </span>
      </div>
      {ownRow ? <div className="relative h-8 text-xs tabular-nums">{mid}</div> : null}
    </div>
  );
}

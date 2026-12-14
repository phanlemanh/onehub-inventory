"use client";
// Beside «Tính giá» when the call panel holds two columns (row 14b, can-cu-tra-gia, AC-1): the owner's latest floor and
// the middle of the same kind with how far this unit stands, and the band. The same reads as the tab, never a second
// request; no field, no button but «Thử lại» of the tab.
import type { ConceptCode } from "@/generated/labels";
import { formatMoney } from "@/lib/format";

import { COMPARE_COPY as C } from "./compare-copy";
import { BandBar } from "./compare-band";
import type { CompareReads } from "./compare-load";
import {
  againstMiddle,
  againstUnit,
  bandOfRead,
  DiffBadge,
  Fact,
  noBandWord,
} from "./compare-parts";

export function CompareCompact({
  reads,
  w,
}: {
  reads: CompareReads;
  w: (code: ConceptCode) => string;
}) {
  const { comparables, floors } = reads;
  const subjectNet = comparables.state === "ready" ? comparables.data.subjectNet : null;
  const floor = floors.state === "ready" ? floors.data.items[0] : undefined;
  const band = comparables.state === "ready" ? bandOfRead(comparables.data) : null;
  return (
    <div data-slot="call-so-gia-compact" className="flex flex-col gap-3 rounded-md bg-muted/50 p-3">
      <dl className="grid grid-cols-2 gap-x-4">
        {floors.state === "forbidden" ? null : (
          <Fact
            slot="compact-floor"
            name={w("OwnerFloorPrice")}
            value={floor ? formatMoney(floor.netAmount) : C.summary.none}
            sub={
              floor ? (
                <DiffBadge text={againstUnit(floor.netAmount, subjectNet)} />
              ) : floors.state === "ready" ? (
                <span className="text-muted-foreground">{C.summary.notSaid}</span>
              ) : floors.state === "error" ? (
                <span className="text-muted-foreground">{C.noBand.failed}</span>
              ) : null
            }
          />
        )}
        <Fact
          slot="compact-middle"
          name={C.summary.middle}
          value={band ? formatMoney(band.mid) : C.summary.none}
          sub={
            comparables.state === "loading" ? null : band ? (
              <DiffBadge text={againstMiddle(subjectNet, band.mid)} />
            ) : (
              <span className="text-muted-foreground">{noBandWord(comparables)}</span>
            )
          }
        />
      </dl>
      {band ? <BandBar band={band} here={subjectNet} /> : null}
    </div>
  );
}

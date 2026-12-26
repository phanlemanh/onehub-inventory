"use client";
// The call mode's «So giá» tab (row 14b, can-cu-tra-gia, AC-1 – AC-7), «gọn» layout chosen by the owner on 12/12: the
// strip of three numbers (this unit's net, the owner's latest floor, the middle of the same kind), the new floor field,
// then the building's units of the same kind with the band. Only the company's own listings (SP-1), in net to seller;
// a block that fails says so with «Thử lại» and leaves the other one, the field and the call usable. Nothing here
// suggests a price: no button turns a number of the band into a price.
import { InfoIcon } from "lucide-react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ConceptCode } from "@/generated/labels";
import { formatDate, formatMoney, statusLabel, statusTone } from "@/lib/format";

import type { ComparablesView } from "../../comparables";

import { COMPARE_COPY as C } from "./compare-copy";
import { BandBar } from "./compare-band";
import type { CompareReads, Load } from "./compare-load";
import {
  againstMiddle,
  againstUnit,
  bandOfRead,
  DiffBadge,
  Fact,
  Failed,
  noBandWord,
  Waiting,
} from "./compare-parts";
import { FloorField } from "./floor-field";

type Word = (code: ConceptCode) => string;

/** This unit's net: from the comparables read, which works it out as the inventory's NetToSeller column. */
const subjectNetOf = (load: Load<ComparablesView>) =>
  load.state === "ready" ? load.data.subjectNet : null;

function Summary({ reads, w }: { reads: CompareReads; w: Word }) {
  const { comparables, floors } = reads;
  const subjectNet = subjectNetOf(comparables);
  const floor = floors.state === "ready" ? floors.data.items[0] : undefined;
  const band = comparables.state === "ready" ? bandOfRead(comparables.data) : null;
  return (
    <dl
      data-slot="call-so-gia-summary"
      className="grid grid-cols-3 gap-x-4 rounded-md bg-muted/50 p-3"
    >
      <Fact
        slot="summary-subject"
        name={C.summary.subjectNet(w)}
        value={
          comparables.state === "loading" ? (
            <Waiting what={C.summary.subjectNet(w)} />
          ) : subjectNet === null ? (
            C.summary.notComputed
          ) : (
            formatMoney(subjectNet)
          )
        }
      />
      <Fact
        slot="summary-floor"
        name={w("OwnerFloorPrice")}
        value={
          floors.state === "loading" ? (
            <Waiting what={w("OwnerFloorPrice")} />
          ) : floor ? (
            formatMoney(floor.netAmount)
          ) : (
            C.summary.none
          )
        }
        sub={
          floors.state === "ready" ? (
            floor ? (
              <>
                <span className="text-muted-foreground tabular-nums">
                  {formatDate(floor.statedOn)}
                </span>
                <DiffBadge text={againstUnit(floor.netAmount, subjectNet)} />
              </>
            ) : (
              <span className="text-muted-foreground">{C.summary.notSaid}</span>
            )
          ) : floors.state === "error" ? (
            <span className="text-muted-foreground">{C.noBand.failed}</span>
          ) : null
        }
      />
      <Fact
        slot="summary-middle"
        name={C.summary.middle}
        value={
          comparables.state === "loading" ? (
            <Waiting what={C.summary.middle} />
          ) : band ? (
            formatMoney(band.mid)
          ) : (
            C.summary.none
          )
        }
        sub={
          comparables.state === "loading" ? null : band ? (
            <DiffBadge text={againstMiddle(subjectNet, band.mid)} />
          ) : (
            <span className="text-muted-foreground">{noBandWord(comparables)}</span>
          )
        }
      />
    </dl>
  );
}

function ScopeInfo({ view, w }: { view: ComparablesView; w: Word }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button type="button" variant="ghost" size="icon-xs" aria-label={C.list.scopeButton(w)} />
        }
      >
        <InfoIcon aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>{C.list.scope(w, view.scope === "whole-building")}</TooltipContent>
    </Tooltip>
  );
}

function scopeLine(view: ComparablesView, w: Word): string {
  return view.scope === "whole-building" || view.bedrooms === null
    ? C.list.wholeBuilding(w, view.items.length)
    : C.list.sameBedrooms(w, view.buildingName ?? w("Building"), view.bedrooms, view.items.length);
}

function Rows({ view, w }: { view: ComparablesView; w: Word }) {
  return (
    <div
      role="table"
      aria-label={C.list.title}
      data-slot="compare-rows"
      className="text-xs tabular-nums"
    >
      <div role="row" className="flex gap-x-2 py-1 text-muted-foreground">
        <span role="columnheader" className="w-12 shrink-0">
          {w("Unit")}
        </span>
        <span role="columnheader" className="w-12 shrink-0">
          {C.list.area}
        </span>
        <span role="columnheader" className="min-w-0 flex-1">
          {w("ListPrice")}
        </span>
        <span role="columnheader" className="w-20 shrink-0 text-right">
          {w("NetToSeller")}
        </span>
        <span
          role="columnheader"
          aria-label={w("StandardStatus")}
          className="w-24 shrink-0 text-right"
        />
      </div>
      {view.items.map((c) => (
        <div
          key={c.listingId}
          role="row"
          data-slot="compare-row"
          data-net={c.net ?? ""}
          className="flex items-center gap-x-2 border-t py-1.5"
        >
          <span role="cell" className="w-12 shrink-0 font-medium">
            {c.unitCode}
          </span>
          <span role="cell" className="w-12 shrink-0">
            {c.livingArea ?? C.summary.none}
          </span>
          <span role="cell" className="min-w-0 flex-1">
            {formatMoney(c.listPrice)}{" "}
            {c.feeInclusion ? (
              <span className="text-muted-foreground">
                {C.list.fee(w, c.feeInclusion === "Included")}
              </span>
            ) : null}
          </span>
          <span role="cell" className="w-20 shrink-0 text-right font-medium">
            {c.net === null ? (
              <span className="-my-1 inline-flex">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        aria-label={C.list.netMissingWhy}
                      />
                    }
                  >
                    {C.list.netMissing}
                  </TooltipTrigger>
                  <TooltipContent>{C.list.netMissingWhy}</TooltipContent>
                </Tooltip>
              </span>
            ) : (
              formatMoney(c.net)
            )}
          </span>
          <span role="cell" className="w-24 shrink-0 text-right">
            <Badge variant={statusTone(c.status)} size="sm">
              {statusLabel(c.status)}
            </Badge>
          </span>
        </div>
      ))}
    </div>
  );
}

function CompareList({ load, w }: { load: Load<ComparablesView>; w: Word }) {
  const view = load.state === "ready" ? load.data : null;
  const band = view ? bandOfRead(view) : null;
  return (
    <section data-slot="call-compare" aria-label={C.list.title} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{C.list.title}</h3>
        {view && view.items.length > 0 ? (
          <span
            data-slot="compare-scope"
            className="flex items-center gap-1 text-xs text-muted-foreground"
          >
            {scopeLine(view, w)}
            <ScopeInfo view={view} w={w} />
          </span>
        ) : null}
      </div>
      {load.state === "loading" ? (
        <Waiting what={C.list.title} />
      ) : load.state === "error" ? (
        <Failed slot="call-compare-failed" text={C.failed.compare} retry={load.retry} />
      ) : !view || view.items.length === 0 ? (
        <p data-slot="compare-empty" className="text-sm text-muted-foreground">
          {view?.noRow ? C.list.noRow(w) : C.list.empty(w)}
        </p>
      ) : (
        <>
          {band ? <BandBar band={band} here={view.subjectNet} /> : null}
          <Rows view={view} w={w} />
        </>
      )}
    </section>
  );
}

export interface CompareTabProps {
  reads: CompareReads;
  floorDraft: string;
  onFloorDraft: (text: string) => void;
  /** NoAnswer is chosen: the floor field is locked. */
  locked: boolean;
  /** The call is on its way: a word typed now would go with its answer. */
  saving?: boolean;
  w: Word;
}

/** The whole tab: three numbers, the floor field, then the list. */
export function CompareTab({
  reads,
  floorDraft,
  onFloorDraft,
  locked,
  saving,
  w,
}: CompareTabProps) {
  return (
    <div data-slot="call-so-gia" className="flex flex-col gap-5">
      <Summary reads={reads} w={w} />
      <FloorField
        floors={reads.floors}
        draft={floorDraft}
        onDraft={onFloorDraft}
        locked={locked}
        saving={saving}
        subjectNet={subjectNetOf(reads.comparables)}
        w={w}
      />
      <CompareList load={reads.comparables} w={w} />
    </div>
  );
}

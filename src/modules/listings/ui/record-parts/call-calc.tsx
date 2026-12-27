"use client";
// The price calculator of the call mode (row 14a, AC-4, spec §3.5): the asking price and the net to seller both ways, under the
// company's fee schedule in force, with a brokerage rate the person may change for this sum only. It writes nothing:
// no request, no change to the schedule; a new asking price is saved only through the price-lowered outcome, whose field is
// this same number («Giá chủ báo» is the draft's one price).
import { useEffect, useState, type ReactNode } from "react";

import { ChoiceButton } from "@/components/candidate/choice-button";
import { Input } from "@/components/ui/input";
import type { ConceptCode } from "@/generated/labels";
import { formatMoneyPrecise } from "@/lib/format";
import {
  DEFAULT_OWN_ITEM,
  feeItemName,
  formatRatePercent,
  grossForNet,
  netToSeller,
  parseRatePercent,
  withBrokerRate,
  type FeeInclusion,
  type FeeItemValue,
} from "@/modules/company-config";

import { readPrice } from "../../edit-rules";

import { CALL_COPY as C } from "./call-copy";
import { CALL_MODE_COPY as M } from "./call-mode-copy";

type Word = (code: ConceptCode) => string;

/** The schedule's read: the company's items in force, or why there are none. */
export type FeeItemsLoad =
  { state: "loading" } | { state: "failed" } | { state: "ready"; items: FeeItemValue[] };

/** Where the schedule is read: company-config's fee endpoint, which every role may read (row 19). */
const FEE_SCHEDULE = "/api/v1/company/fee-schedule";

/** Reads the company's fee items once while the call mode is open; a lease needs none. */
export function useFeeItems(reads: boolean): FeeItemsLoad {
  const [load, setLoad] = useState<FeeItemsLoad>({ state: "loading" });
  useEffect(() => {
    if (!reads) return;
    let live = true;
    fetch(FEE_SCHEDULE, { headers: { accept: "application/json" }, cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const view = (await res.json()) as { items: FeeItemValue[] };
        if (live) setLoad({ state: "ready", items: view.items });
      })
      .catch(() => {
        if (live) setLoad({ state: "failed" });
      });
    return () => {
      live = false;
    };
  }, [reads]);
  return load;
}

/** What the calculator holds besides the price, kept by the call mode so a tab change loses none of it. */
export interface CalcState {
  inclusion: FeeInclusion;
  /** The brokerage rate as typed, Vietnamese style («1,5»). */
  broker: string;
  /** The side typed last: the asking price drives the net, or the other way. */
  from: "gross" | "net";
  net: string;
}

/** The calculator's starting state: the listing's own fee condition, the schedule's brokerage rate. */
export function calcStart(
  inclusion: FeeInclusion | null | undefined,
  items: readonly FeeItemValue[],
): CalcState {
  const own = items.find((i) => i.code === DEFAULT_OWN_ITEM.code);
  return {
    inclusion: inclusion ?? "Included",
    broker: formatRatePercent(own?.rateBasisPoints ?? DEFAULT_OWN_ITEM.rateBasisPoints),
    from: "gross",
    net: "",
  };
}

/** The brokerage rate in basis points when it is one the calculator takes (0 – 5 %, step 0,1), else null. */
function brokerOf(text: string, items: readonly FeeItemValue[]): FeeItemValue[] | null {
  const bp = parseRatePercent(text);
  return bp === null ? null : withBrokerRate(items, bp);
}

/**
 * «Giá chủ báo» again after the condition or the rate changed while the net was the side typed last (AC-4): the typed
 * net stands and the asking price follows it, so with the fee outside the price the two stay equal. Null when nothing is to
 * change: the asking price was typed last, the net does not read, or the rate is not one the calculator takes.
 */
export function grossAfter(next: CalcState, items: readonly FeeItemValue[]): string | null {
  if (next.from !== "net") return null;
  const rated = brokerOf(next.broker, items);
  const read = readPrice(next.net);
  if (!rated || !read.ok) return null;
  const back = grossForNet(read.value, next.inclusion, rated);
  return back === null ? null : formatMoneyPrecise(back);
}

export function CallCalc({
  price,
  onPrice,
  calc,
  onCalc,
  items,
  lease,
  wide,
  saving = false,
  w,
}: {
  /** «Giá chủ báo» as typed: the draft's one price. */
  price: string;
  onPrice: (text: string) => void;
  calc: CalcState;
  onCalc: (next: CalcState) => void;
  items: FeeItemsLoad;
  lease: boolean;
  /** From 672: the two prices side by side (design-pass Nhóm 2); narrower, one above the other. */
  wide: boolean;
  /** The call is on its way: a word typed now would go with its answer. */
  saving?: boolean;
  w: Word;
}): ReactNode {
  if (lease)
    return (
      <p data-slot="call-calc" data-call-calc="lease" className="text-sm text-muted-foreground">
        {M.calc.lease(w)}
      </p>
    );
  if (items.state !== "ready")
    return (
      <p
        data-slot="call-calc"
        data-call-calc={items.state}
        className="text-sm text-muted-foreground"
      >
        {items.state === "loading" ? M.calc.loading : M.calc.failed}
      </p>
    );
  const rated = brokerOf(calc.broker, items.items);
  const gross = readPrice(price);
  const grossValue = gross.ok ? gross.value : null;
  const net = rated && grossValue !== null ? netToSeller(grossValue, calc.inclusion, rated) : null;
  const typedNet = readPrice(calc.net);
  const recalc = (next: CalcState) => {
    onCalc(next);
    const again = grossAfter(next, items.items);
    if (again !== null) onPrice(again);
  };
  // The asking price follows the net at every key. Where the net gives none — not understood, emptied, or no rate to
  // reckon with — the one its earlier keys gave goes too: it is no price anybody said (row gia-chua-ro-don-vi, AC-1).
  const onNet = (text: string) => {
    onCalc(
      text.trim() === ""
        ? { ...calc, from: "gross", net: "" }
        : { ...calc, from: "net", net: text },
    );
    const read = readPrice(text);
    const back = rated && read.ok ? grossForNet(read.value, calc.inclusion, rated) : null;
    onPrice(back === null ? "" : formatMoneyPrecise(back));
  };
  const isNetUnread = calc.from === "net" && !typedNet.ok;
  const lines =
    rated && grossValue !== null && calc.inclusion === "Included"
      ? rated
          .filter((i) => i.included && i.rateBasisPoints > 0)
          .map((i) => ({
            code: i.code,
            name: feeItemName(i),
            rate: formatRatePercent(i.rateBasisPoints),
            amount: Number((BigInt(grossValue) * BigInt(i.rateBasisPoints)) / 10_000n),
          }))
      : [];
  return (
    <div data-slot="call-calc" className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">{M.calc.hint}</p>
      <div role="group" aria-label={w("FeeInclusion")} className="grid grid-cols-2 gap-2">
        {(["Included", "Excluded"] as const).map((v, i) => (
          <ChoiceButton
            key={v}
            size="sm"
            chosen={calc.inclusion === v}
            aria-pressed={calc.inclusion === v}
            aria-keyshortcuts={`Alt+${i + 1}`}
            data-call-inclusion={v}
            onClick={() => recalc({ ...calc, inclusion: v })}
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span>{w(v === "Included" ? "FeeIncluded" : "FeeExcluded")}</span>
              <span className="text-xs opacity-70">Alt {i + 1}</span>
            </span>
          </ChoiceButton>
        ))}
      </div>
      <div className={wide ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"}>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">{M.calc.gross}</span>
          <Input
            data-call-field="gross"
            inputMode="decimal"
            autoComplete="off"
            value={price}
            readOnly={saving}
            onChange={(e) => {
              onCalc({ ...calc, from: "gross" });
              onPrice(e.target.value);
            }}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">{w("NetToSeller")}</span>
          <Input
            data-call-field="net"
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={isNetUnread || undefined}
            value={calc.from === "net" ? calc.net : net === null ? "" : formatMoneyPrecise(net)}
            readOnly={saving}
            onChange={(e) => onNet(e.target.value)}
          />
          {isNetUnread ? (
            <span data-slot="call-net-read" className="text-xs text-destructive">
              {C.notUnderstood(calc.net)}
            </span>
          ) : null}
          {calc.from === "net" && typedNet.ok && grossValue !== null ? (
            <span className="text-xs text-muted-foreground">
              {M.calc.roundedUp(formatMoneyPrecise(grossValue))}
            </span>
          ) : null}
        </label>
      </div>
      <label className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">{w("BrokerageFee")} %</span>
        <span className="w-20">
          <Input
            data-call-field="broker"
            inputMode="decimal"
            aria-invalid={rated === null}
            value={calc.broker}
            readOnly={saving}
            onChange={(e) => recalc({ ...calc, broker: e.target.value })}
          />
        </span>
      </label>
      {rated === null ? (
        <p className="text-xs text-destructive">{M.calc.brokerRange}</p>
      ) : calc.inclusion === "Excluded" ? (
        <p className="text-xs text-muted-foreground">{M.calc.excludedNet(w)}</p>
      ) : (
        <ul
          data-slot="call-fee-lines"
          className="flex flex-col gap-0.5 text-xs text-muted-foreground"
        >
          {lines.map((l) => (
            <li key={l.code} className="flex justify-between gap-2 tabular-nums">
              <span>
                {l.name} {l.rate} %
              </span>
              <span>−{formatMoneyPrecise(l.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

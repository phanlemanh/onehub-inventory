"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the history part, always last in the record.
// Filled by row 3c `lich-su-cua-can`. Only that row edits this file; the record frame reads it through ./order.ts.
// The history of the unit (AC-7…AC-9): every event of every listing of the unit, newest first, from
// GET /api/v1/listings/{id}/events, in the store's HistoryTimeline (ReUI c-timeline-4, scope gate Hỏi-1 look A). Under
// 768 px three events show with «Xem cả N việc». The part reads again after every save of the record (the edit
// context's tick). On a sample screen (no keeper: the record reads no server) it renders nothing.
import {
  ArrowRightLeftIcon,
  BadgeCheckIcon,
  PencilLineIcon,
  PlusIcon,
  TagIcon,
} from "lucide-react";
import { useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { HistoryTimeline, type HistoryItem } from "@/components/candidate/history-timeline";
import { Button } from "@/components/ui/button";
import { label } from "@/modules/company-config";
import type { ConceptCode } from "@/generated/labels";
import type { ListingEventKind, ListingStandardStatus } from "@/generated/ontology";
import { formatDate, formatDateTime, formatMoney, statusLabel } from "@/lib/format";

import { HISTORY_COPY as C } from "../history-copy";
import { DetailsEditContext } from "../listing-details-edit";

import type { RecordPartProps } from "./types";

/** One event as GET /api/v1/listings/{id}/events answers it (events-http.ts). */
interface EventView {
  kind: ListingEventKind;
  change: Record<string, { from?: unknown; to?: unknown; changed?: true } | unknown>;
  actorRoles: string[];
  isMe: boolean;
  occurredAt: string;
  listingNumber: number;
}
interface HistoryBody {
  events: EventView[];
  startedOn: string | null;
  truncated: boolean;
}

type Load =
  | { state: "loading" }
  | { state: "offline" }
  | { state: "failed" }
  | { state: "ready"; body: HistoryBody };

/** Events shown under 768 px before «Xem cả N việc» (AC-8). */
export const PHONE_EVENTS = 3;

const ICON: Record<ListingEventKind, ReactNode> = {
  Created: <PlusIcon aria-hidden="true" className="size-3.5" />,
  PriceChanged: <TagIcon aria-hidden="true" className="size-3.5" />,
  StatusChanged: <ArrowRightLeftIcon aria-hidden="true" className="size-3.5" />,
  DetailsChanged: <PencilLineIcon aria-hidden="true" className="size-3.5" />,
  OwnerConfirmed: <BadgeCheckIcon aria-hidden="true" className="size-3.5" />,
};

/** The role a line names: the first the person held, in this order (contract, [GIẢ ĐỊNH] of Coverage). */
const ROLE_ORDER = ["ListAgent", "TeamLead", "BuyerAgent", "CompanyAdmin"] as const;

/** The field names a «Đổi thông tin» line lists, by the key the history keeps. */
const FIELD: Record<string, ConceptCode> = {
  legalStatus: "LegalStatus",
  furnished: "Furnished",
  financing: "Financing",
  occupantType: "OccupantType",
  livingArea: "LivingArea",
  floor: "UnitFloorLocation",
  bedroomsTotal: "BedroomsTotal",
  directionFaces: "DirectionFaces",
  propertySubType: "PropertySubType",
  unit: "Unit",
};

const trace = (e: EventView, key: string) =>
  e.change[key] as { from?: unknown; to?: unknown } | undefined;

const money = (v: unknown) => (typeof v === "number" ? formatMoney(v) : C.none);
const fee = (v: unknown) =>
  v === "Included" ? label("FeeIncluded") : v === "Excluded" ? label("FeeExcluded") : C.none;
const status = (v: unknown) =>
  typeof v === "string" ? statusLabel(v as ListingStandardStatus) : C.none;

/** What changed, in the record's words: old → new for the price and the status, the field names for details. */
const DETAIL: Record<ListingEventKind, (e: EventView) => string | undefined> = {
  Created: () => undefined,
  OwnerConfirmed: () => undefined,
  PriceChanged: (e) => {
    const parts: string[] = [];
    const p = trace(e, "listPrice");
    if (p) parts.push(C.arrow(money(p.from), money(p.to)));
    const f = trace(e, "feeInclusion");
    if (f) parts.push(C.arrow(fee(f.from), fee(f.to)));
    return parts.join(" · ") || undefined;
  },
  StatusChanged: (e) => {
    const s = trace(e, "standardStatus");
    const close = trace(e, "closePrice");
    return [
      s ? C.arrow(status(s.from), status(s.to)) : null,
      close ? `${label("ClosePrice")} ${money(close.to)}` : null,
    ]
      .filter(Boolean)
      .join(" · ");
  },
  DetailsChanged: (e) => {
    const names = Object.keys(e.change).map((k) =>
      k.startsWith("customFields.") ? label("CustomField") : label(FIELD[k] ?? "Listing"),
    );
    return C.changedFields([...new Set(names)]);
  },
};

export const detailOf = (e: EventView): string | undefined => DETAIL[e.kind](e);

/** Who made it: «Bạn» for the reader, else the first role's name. */
export function actorOf(e: EventView): string {
  if (e.isMe) return C.me;
  const role = ROLE_ORDER.find((r) => e.actorRoles.includes(r));
  return role ? label(role) : C.none;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <section
      data-slot="listing-history"
      aria-label={C.section()}
      className="flex flex-col gap-3 border-t pt-4"
    >
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {C.section()}
      </h3>
      {children}
    </section>
  );
}

const offlineNow = () => typeof navigator !== "undefined" && navigator.onLine === false;

/** Reads the unit's history; again when the record saved something. */
function useHistory(
  listingId: string,
  tick: number | undefined,
  reads: boolean,
): [Load, () => void] {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [again, setAgain] = useState(0);
  useEffect(() => {
    let live = true;
    // Offline the part says so from the render below; nothing is read (no copy of company data kept on the device).
    if (!reads || offlineNow()) return;
    fetch(`/api/v1/listings/${listingId}/events`, { headers: { accept: "application/json" } })
      .then(async (res) => {
        if (!live) return;
        if (!res.ok) return setLoad({ state: "failed" });
        setLoad({ state: "ready", body: (await res.json()) as HistoryBody });
      })
      .catch(() => {
        if (!live) return;
        setLoad({
          state:
            typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : "failed",
        });
      });
    return () => {
      live = false;
    };
  }, [listingId, tick, again, reads]);
  const retry = useCallback(() => {
    setLoad({ state: "loading" });
    setAgain((n) => n + 1);
  }, []);
  if (reads && offlineNow()) return [{ state: "offline" }, retry];
  return [load, retry];
}

function Loading() {
  // Under one second nothing shows (design/states.md «Chờ tải»); from one second a quiet line holds the place.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), 1000);
    return () => clearTimeout(t);
  }, []);
  return (
    <p data-history="loading" aria-busy="true" className="text-sm text-muted-foreground">
      {shown ? C.loading() : null}
    </p>
  );
}

export function RecordHistory({ listing, keeper, data }: RecordPartProps): ReactNode {
  const edit = useContext(DetailsEditContext);
  const [load, retry] = useHistory(listing.id, edit?.tick, keeper !== undefined);
  const [all, setAll] = useState(false);
  // A sample screen reads no server: no history part at all (the slot leaves nothing behind).
  if (keeper === undefined) return null;
  if (load.state === "loading")
    return (
      <Shell>
        <Loading />
      </Shell>
    );
  if (load.state === "offline")
    return (
      <Shell>
        <p data-history="offline" className="text-sm text-muted-foreground">
          {C.offline()}
        </p>
      </Shell>
    );
  if (load.state === "failed")
    return (
      <Shell>
        <div data-history="failed" className="flex flex-col items-start gap-2">
          <p className="text-sm text-muted-foreground">{C.failed()}</p>
          <Button variant="outline" size="sm" onClick={retry}>
            {C.retry}
          </Button>
        </div>
      </Shell>
    );
  const { events, startedOn, truncated } = load.body;
  const many = data.listings.length > 1;
  const items: HistoryItem[] = events.map((e, i) => ({
    key: `${e.occurredAt}-${i}`,
    icon: ICON[e.kind],
    title: C.kind[e.kind],
    ...(many ? { tag: C.listingNumber(e.listingNumber) } : {}),
    ...(detailOf(e) ? { detail: detailOf(e)! } : {}),
    meta: `${actorOf(e)} · ${formatDateTime(e.occurredAt)}`,
    hiddenOnPhone: !all && i >= PHONE_EVENTS,
  }));
  return (
    <Shell>
      {items.length === 0 ? (
        <p data-history="empty" className="text-sm text-muted-foreground">
          {C.empty}
        </p>
      ) : (
        <div data-history="ready" data-expanded={all ? "true" : undefined}>
          <HistoryTimeline items={items} />
        </div>
      )}
      {items.length > PHONE_EVENTS ? (
        <div className="md:hidden">
          <Button
            variant="outline"
            size="sm"
            data-history="toggle"
            aria-expanded={all}
            onClick={() => setAll((v) => !v)}
          >
            {all ? C.collapse : C.showAll(items.length)}
          </Button>
        </div>
      ) : null}
      {truncated ? (
        <p className="text-xs text-muted-foreground">{C.truncated(events.length)}</p>
      ) : null}
      {startedOn ? (
        <p data-history="started" className="text-xs text-muted-foreground">
          {C.startedOn(formatDate(startedOn))}
        </p>
      ) : null}
    </Shell>
  );
}

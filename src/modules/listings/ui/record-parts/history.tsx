"use client";
// Slot of the unit record template (design/patterns/ho-so-can.md): the history part, always last in the record.
// Filled by row 3c `lich-su-cua-can`. Only that row edits this file; the record frame reads it through ./order.ts.
// The history of the unit (AC-7…AC-9): every event of every listing of the unit, newest first, from
// GET /api/v1/listings/{id}/events, in the store's HistoryTimeline (ReUI c-timeline-4, scope gate Hỏi-1 look A). Under
// 768 px three events show with «Xem cả N việc». The part reads again after every save of the record (the edit
// context's tick). On a sample screen (no keeper: the record reads no server) it renders nothing. Row 14a: the same read
// carries the unit's calls to the owner; each is a line «Gọi chủ nhà · <outcome>» among the events by time, above the
// events of the same save, its note under it when the reader may see it.
import {
  ArrowRightLeftIcon,
  BadgeCheckIcon,
  PencilLineIcon,
  PhoneIcon,
  PlusIcon,
  TagIcon,
  UserRoundCogIcon,
} from "lucide-react";
import { useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { HistoryTimeline, type HistoryItem } from "@/components/candidate/history-timeline";
import { Button } from "@/components/ui/button";
import type { ConceptCode } from "@/generated/labels";
import type {
  ListingEventKind,
  ListingStandardStatus,
  OwnerCallOutcome,
} from "@/generated/ontology";
import { formatDate, formatDateTime, formatMoney, statusLabel } from "@/lib/format";

import { outcomeLabelCode } from "../../owner-call";
import { HISTORY_COPY as C, type Word } from "../history-copy";
import { DetailsEditContext } from "../listing-details-edit";

import { useOnline } from "./draft-offer";
import type { RecordPartProps, RecordWords } from "./types";

/** One event as GET /api/v1/listings/{id}/events answers it (events-http.ts). */
interface EventView {
  kind: ListingEventKind;
  change: Record<string, { from?: unknown; to?: unknown; changed?: true } | unknown>;
  actorRoles: string[];
  isMe: boolean;
  occurredAt: string;
  listingNumber: number;
}
/** One call to the owner as the same read answers it (row 14a, events-http.ts). */
export interface CallView {
  outcome: OwnerCallOutcome;
  note: string | null;
  actorRoles: string[];
  isMe: boolean;
  calledAt: string;
  listingNumber: number;
}
export interface HistoryBody {
  events: EventView[];
  /** Absent from an answer of a server older than row 14a. */
  calls?: CallView[];
  startedOn: string | null;
  truncated: boolean;
}

export type Load =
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
  // Row 18d: who keeps the unit changed, by a claim or by the team lead.
  KeeperChanged: <UserRoundCogIcon aria-hidden="true" className="size-3.5" />,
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
  // Row DT-8: the eight land and road values.
  lotSizeArea: "LotSizeArea",
  buildingAreaTotal: "BuildingAreaTotal",
  lotWidth: "LotWidth",
  lotDepth: "LotDepth",
  lotShape: "LotShape",
  roadFrontageType: "RoadFrontageType",
  roadWidth: "RoadWidth",
  openSides: "OpenSides",
  unit: "Unit",
  project: "Subdivision",
};

const trace = (e: EventView, key: string) =>
  e.change[key] as { from?: unknown; to?: unknown } | undefined;

const money = (v: unknown) => (typeof v === "number" ? formatMoney(v) : C.none);
const fee = (v: unknown, w: Word) =>
  v === "Included" ? w("FeeIncluded") : v === "Excluded" ? w("FeeExcluded") : C.none;
const status = (v: unknown) =>
  typeof v === "string" ? statusLabel(v as ListingStandardStatus) : C.none;

/** What changed, in the record's words: old → new for the price and the status, the field names for details. */
const DETAIL: Record<ListingEventKind, (e: EventView, w: Word) => string | undefined> = {
  Created: (e, w) =>
    typeof e.change.statusWritten === "string"
      ? C.statusWritten(e.change.statusWritten, w)
      : undefined,
  OwnerConfirmed: () => undefined,
  // Row 18d (Hỏi-3): no names, the keeper now is read at the foot of the record.
  KeeperChanged: () => undefined,
  PriceChanged: (e, w) => {
    const parts: string[] = [];
    const p = trace(e, "listPrice");
    if (p) parts.push(C.arrow(money(p.from), money(p.to)));
    const f = trace(e, "feeInclusion");
    if (f) parts.push(C.arrow(fee(f.from, w), fee(f.to, w)));
    return parts.join(" · ") || undefined;
  },
  StatusChanged: (e, w) => {
    const s = trace(e, "standardStatus");
    const close = trace(e, "closePrice");
    return [
      s ? C.arrow(status(s.from), status(s.to)) : null,
      close ? `${w("ClosePrice")} ${money(close.to)}` : null,
    ]
      .filter(Boolean)
      .join(" · ");
  },
  DetailsChanged: (e, w) => {
    const names = Object.keys(e.change).map((k) =>
      k.startsWith("customFields.") ? w("CustomField") : w(FIELD[k] ?? "Listing"),
    );
    return C.changedFields([...new Set(names)]);
  },
};

export const detailOf = (e: EventView, w: Word): string | undefined => DETAIL[e.kind](e, w);

/** Who made it: «Bạn» for the reader, else the first role's name. */
export function actorOf(e: Pick<EventView, "isMe" | "actorRoles">, w: Word): string {
  if (e.isMe) return C.me;
  const role = ROLE_ORDER.find((r) => e.actorRoles.includes(r));
  return role ? w(role) : C.none;
}

function Shell({ w, children }: { w: Word; children: ReactNode }) {
  return (
    <section
      data-slot="listing-history"
      aria-label={C.section(w)}
      className="flex flex-col gap-3 border-t pt-4"
    >
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {C.section(w)}
      </h3>
      {children}
    </section>
  );
}

/** A word getter over the page's words table. */
export const wordsOf =
  (words: RecordWords): Word =>
  (code) =>
    words[code] ?? "";

/** One line of the history: an event or a call, with its moment. */
type Line = Omit<HistoryItem, "hiddenOnPhone">;

/**
 * Events and calls in one list, newest first; a call stands above the events of the same moment (the same save). The
 * sort is stable, so events of one moment keep the server's order.
 */
export function historyLines(body: HistoryBody, w: Word, many: boolean): Line[] {
  const at = (iso: string) => Date.parse(iso);
  const events = body.events.map((e, i) => ({
    at: at(e.occurredAt),
    rank: 1,
    line: {
      key: `e-${e.occurredAt}-${i}`,
      icon: ICON[e.kind],
      title: e.kind === "KeeperChanged" ? C.keeper(e.change.via, w) : C.kind[e.kind],
      ...(many ? { tag: C.listingNumber(e.listingNumber) } : {}),
      ...(detailOf(e, w) ? { detail: detailOf(e, w)! } : {}),
      meta: `${actorOf(e, w)} · ${formatDateTime(e.occurredAt)}`,
    },
  }));
  const calls = (body.calls ?? []).map((c, i) => ({
    at: at(c.calledAt),
    rank: 0,
    line: {
      key: `c-${c.calledAt}-${i}`,
      icon: <PhoneIcon aria-hidden="true" className="size-3.5" />,
      title: C.call(w(outcomeLabelCode(c.outcome))),
      ...(many ? { tag: C.listingNumber(c.listingNumber) } : {}),
      ...(c.note ? { detail: C.note(c.note) } : {}),
      meta: `${actorOf(c, w)} · ${formatDateTime(c.calledAt)}`,
    },
  }));
  return [...calls, ...events].sort((a, b) => b.at - a.at || a.rank - b.rank).map((x) => x.line);
}

/** Reads the unit's history; again when the record saved something. */
export function useHistory(
  listingId: string,
  tick: number | undefined,
  reads: boolean,
): [Load, () => void] {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [again, setAgain] = useState(0);
  // The network is a dependency of the read: offline nothing is read, and when the network comes back the read runs.
  const online = useOnline();
  useEffect(() => {
    let live = true;
    // Offline the part says so from the render below; nothing is read (no copy of company data kept on the device).
    if (!reads || !online) return;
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
  }, [listingId, tick, again, reads, online]);
  const retry = useCallback(() => {
    setLoad({ state: "loading" });
    setAgain((n) => n + 1);
  }, []);
  if (reads && !online) return [{ state: "offline" }, retry];
  return [load, retry];
}

function Loading({ w }: { w: Word }) {
  // Under one second nothing shows (design/states.md «Chờ tải»); from one second a quiet line holds the place.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), 1000);
    return () => clearTimeout(t);
  }, []);
  return (
    <p data-history="loading" aria-busy="true" className="text-sm text-muted-foreground">
      {shown ? C.loading(w) : null}
    </p>
  );
}

export function RecordHistory({ listing, keeper, data, words }: RecordPartProps): ReactNode {
  const edit = useContext(DetailsEditContext);
  const [load, retry] = useHistory(
    listing.id,
    edit?.tick,
    keeper !== undefined && words !== undefined,
  );
  // A sample screen reads no server: no history part at all (the slot leaves nothing behind).
  // Without the page's words (a sample screen) the part draws nothing (G-3011-27).
  if (keeper === undefined || words === undefined) return null;
  const w = wordsOf(words);
  return (
    <Shell w={w}>
      <HistoryContent load={load} retry={retry} w={w} many={data.listings.length > 1} />
    </Shell>
  );
}

/** What the history region shows in each of its four states; the record's part and the call mode's tab share it. */
export function HistoryContent({
  load,
  retry,
  w,
  many,
}: {
  load: Load;
  retry: () => void;
  w: Word;
  many: boolean;
}): ReactNode {
  const [all, setAll] = useState(false);
  if (load.state === "loading") return <Loading w={w} />;
  if (load.state === "offline")
    return (
      <p data-history="offline" className="text-sm text-muted-foreground">
        {C.offline(w)}
      </p>
    );
  if (load.state === "failed")
    return (
      <div data-history="failed" className="flex flex-col items-start gap-2">
        <p className="text-sm text-muted-foreground">{C.failed(w)}</p>
        <Button variant="outline" size="sm" onClick={retry}>
          {C.retry}
        </Button>
      </div>
    );
  const { events, startedOn, truncated } = load.body;
  const items: HistoryItem[] = historyLines(load.body, w, many).map((line, i) => ({
    ...line,
    hiddenOnPhone: !all && i >= PHONE_EVENTS,
  }));
  return (
    <>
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
    </>
  );
}

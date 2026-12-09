"use client";

// The Today screen (row 14, hom-nay), the reference screen of the «Trang chủ» page family (design/patterns/trang-chu.md):
// the fresh-stock line above the «Gọi chỉnh giá» frame, one row per unit to call, and the call result panel of the
// listings module. Saving a result works the list out again with the list's own rule, so the line and the frame's count
// move together (AC-12).
import { PhoneOutgoingIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  FramedList,
  ListFace,
  type FramedListEmpty,
  type FramedListRow,
} from "@/components/candidate/framed-list";
import { Badge } from "@/components/reui/badge";
import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";
import { Button } from "@/components/ui/button";
import type { ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import { formatMoney } from "@/lib/format";
import { label } from "@/modules/company-config";
import { PermittedAction } from "@/modules/identity/ui";
import { vnDay, type ListingSaveDoor, type TodayData, type TodayItem } from "@/modules/listings";
import { CallResultPanel, type CallOutcome } from "@/modules/listings/ui";

import { TODAY_COPY as C, resultLine, vnTime, type Word } from "./today-copy";
import { afterSave } from "./today-state";

/** What the page gives the screen: the list, a person who is not a list agent, a read that failed, or one on its way. */
export type TodayState =
  | { kind: "ready"; data: TodayData }
  | { kind: "not-list-agent" }
  | { kind: "unreadable" }
  | { kind: "loading" };

/** Rows of the waiting frame (ST-today-loading): five, in the list's own place. */
/** The type of the result line, shared with its invisible stand-in in the waiting frame. */
const RESULT_TYPE = "text-sm font-medium text-foreground";
const WAITING_ROWS = 5;

/**
 * The waiting frame: the list's frame with five grey rows, shown only after a second (design/states.md). Above it an
 * invisible line of the result's own type keeps the frame where the list will stand, so nothing moves when it arrives.
 */
function Waiting({ title }: { title: string }) {
  return (
    <div className="onehub-reveal-after-1s flex flex-col gap-6" aria-hidden="true">
      <p className={`invisible ${RESULT_TYPE}`}>&nbsp;</p>
      <FramedList slot="today-waiting" title={title} rows={[]} waiting={WAITING_ROWS} />
    </div>
  );
}

export interface TodayScreenProps {
  state: TodayState;
  /** The company's own words for concepts (row 7e). */
  overrides?: Partial<Record<ConceptCode, string>>;
  /** Where the empty state's link to the inventory goes. */
  inventoryHref?: string;
  /** The save door of the call result panel; tests pass a fake one. */
  door?: ListingSaveDoor;
}

/** «building · unit number» of a listing. */
export function unitNameOf(l: Listing): string {
  return [l.buildingName, l.unitNumber].filter(Boolean).join(" · ") || l.id;
}

function priceLine(l: Listing, w: Word): string {
  const fee =
    l.feeInclusion === "Included"
      ? w("FeeIncluded")
      : l.feeInclusion === "Excluded"
        ? w("FeeExcluded")
        : null;
  return fee ? `${formatMoney(l.listPrice)} · ${fee}` : formatMoney(l.listPrice);
}

function reasonOf(item: TodayItem): string {
  return item.reason === "never-confirmed" ? C.neverConfirmed : C.priceHeld(item.heldDays ?? 0);
}

/** What an empty frame says: what happened, then why with the one link out (design/language.md). */
function emptyOf(title: string, why: string, href: string, w: Word): FramedListEmpty {
  return {
    title,
    why: (
      <>
        {why} <Link href={href}>{C.openInventory(w)}</Link>
      </>
    ),
  };
}

export function TodayScreen({
  state,
  overrides,
  inventoryHref = "/inventory",
  door,
}: TodayScreenProps) {
  const router = useRouter();
  const w: Word = useMemo(() => (code: ConceptCode) => label(code, { overrides }), [overrides]);
  const [queue, setQueue] = useState(state.kind === "ready" ? state.data.queue : null);
  const [from, setFrom] = useState(state);
  const [active, setActive] = useState<Listing | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const focusTo = useRef<string | null>(null);

  // A new read from the server (a refresh) replaces what the screen holds.
  if (from !== state) {
    setFrom(state);
    setQueue(state.kind === "ready" ? state.data.queue : null);
  }

  // After the panel closes, the focus goes back to the row's button, or to the next row when the unit left the list.
  useEffect(() => {
    if (active !== null || focusTo.current === null) return;
    buttons.current.get(focusTo.current)?.focus();
    focusTo.current = null;
  }, [active, queue]);

  const header = <PageHeader title={w("Today")} />;

  if (state.kind === "loading")
    return (
      <div className="flex flex-col gap-6" data-state="loading" aria-busy="true">
        {header}
        <Waiting title={C.list} />
      </div>
    );

  if (state.kind === "unreadable")
    return (
      <div className="flex flex-col gap-6" data-state="error">
        {header}
        <PageState kind="error" onRetry={() => router.refresh()} />
      </div>
    );

  if (state.kind === "not-list-agent" || queue === null)
    return (
      <div className="flex flex-col gap-6" data-state="not-list-agent">
        {header}
        <FramedList
          slot="today-list"
          title={C.list}
          rows={[]}
          empty={emptyOf(C.notListAgent(w), C.notListAgentWhy, inventoryHref, w)}
        />
      </div>
    );

  const line = resultLine(queue.held, queue.due, w);

  function done(outcome: CallOutcome) {
    if (outcome.kind !== "saved" || queue === null || active === null) return;
    const next = afterSave(queue, outcome.listing, vnDay(new Date()));
    const at = queue.items.findIndex((i) => i.listing.id === active.id);
    const stays = next.items.some((i) => i.listing.id === active.id);
    const target = stays ? active.id : next.items[Math.min(at, next.items.length - 1)]?.listing.id;
    setQueue(next);
    focusTo.current = target ?? null;
  }

  const rows: FramedListRow[] = queue.items.map((item) => {
    const l = item.listing;
    const name = unitNameOf(l);
    return {
      id: l.id,
      data: { "data-listing": l.id },
      main: <ListFace name={name} sub={priceLine(l, w)} avatar={false} />,
      secondary: item.revealedAt ? (
        <span className="flex items-center gap-1.5">
          <PhoneOutgoingIcon aria-hidden className="size-3.5" />
          {C.revealed(vnTime(item.revealedAt))}
        </span>
      ) : undefined,
      tags: (
        <Badge variant={item.reason === "never-confirmed" ? "secondary" : "warning-light"}>
          {reasonOf(item)}
        </Badge>
      ),
      control: (
        <PermittedAction action="updateListing">
          <Button
            variant="outline"
            size="sm"
            aria-label={`${C.record} · ${name}`}
            ref={(el) => {
              if (el) buttons.current.set(l.id, el);
              else buttons.current.delete(l.id);
            }}
            onClick={() => setActive(l)}
          >
            {C.record}
          </Button>
        </PermittedAction>
      ),
    };
  });

  return (
    <div className="flex flex-col gap-6" data-state={queue.due > 0 ? "ready" : "empty"}>
      {header}
      {line ? (
        <p data-slot="today-result" className={RESULT_TYPE}>
          {line}
        </p>
      ) : null}
      <FramedList
        slot="today-list"
        title={C.list}
        count={C.count(queue.due, w)}
        rows={rows}
        empty={emptyOf(C.empty(w), C.emptyWhy, inventoryHref, w)}
      />
      {active ? (
        <PermittedAction action="updateListing">
          <CallResultPanel
            listing={active}
            unitName={unitNameOf(active)}
            words={w}
            open
            door={door}
            onClose={() => {
              focusTo.current ??= active.id;
              setActive(null);
            }}
            onDone={done}
          />
        </PermittedAction>
      ) : null}
    </div>
  );
}

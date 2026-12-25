"use client";

import { useMemo, useState, type ReactNode } from "react";

import { DataRegion, type GridRow, type RegionStatus } from "@/components/candidate/data-region";

import { useSampleSends } from "./sample-sends";
import { sentRecord } from "./sent-record";
import { sentColumns, type SentField, type SentState } from "./sent-rows";

/** Rows kept when part of the load fails: about half, so the partial state still shows rows and says what is missing. */
const PARTIAL_ROWS = 7;

/**
 * The Sent grid: the same shared grid as Inventory, with this screen's columns, rows, empty reason and record. It adds
 * no styling prop of its own — the point of roadmap row 6.
 */
export function SentGrid({
  title,
  headers,
  rows,
  state,
  emptyWhy,
  emptyHint,
  headAction,
  unitsByLink,
  unitsHeading,
  sampleSends,
}: {
  title: string;
  headers: Readonly<Record<SentField, string>>;
  rows: readonly GridRow[];
  state: SentState;
  emptyWhy: string;
  /**
   * Where a send starts, one sentence with a link in it, under the reason (design/states.md: this screen cannot fill the
   * list itself, so it draws no button). Absent for a role that does not send, whose empty grid gives the reason only.
   */
  emptyHint?: ReactNode;
  /** The page head's main button, shown on the toolbar in full screen; absent for a role that does not send. */
  headAction?: ReactNode;
  /** The units each link carries, as text, by link id: what the record panel lists. */
  unitsByLink: Readonly<Record<string, readonly string[]>>;
  unitsHeading: string;
  /** Sample company only: put the sends made in this tab (src/modules/sharing/ui/sample-sends.ts) on top. */
  sampleSends?: boolean;
}) {
  const [current, setCurrent] = useState<SentState>(state);
  // The server has no tab storage: the hook gives nothing there and on the first paint, then the tab's sends.
  const mine = useSampleSends(sampleSends ?? false);
  const allRows = useMemo<GridRow[]>(
    () => [
      ...mine.map((m) => ({
        id: m.id,
        "ShareLink.recipientName": m.recipientName || null,
        "ShareLink.listingCount": m.units.length,
        "ShareLink.sentAt": m.sentAt,
        "ShareLink.openCount": 0,
        "ShareLink.interestCount": 0,
        "ShareLink.lastOpenedAt": null,
      })),
      ...rows,
    ],
    [mine, rows],
  );
  const record = useMemo(() => {
    const own = new Map(mine.map((m) => [m.id, m.units]));
    return sentRecord(headers, (id) => own.get(id) ?? unitsByLink[id] ?? [], unitsHeading);
  }, [headers, unitsByLink, unitsHeading, mine]);
  const status: RegionStatus = current === "empty" ? "ready" : current;
  const shown =
    current === "empty" ? [] : current === "partial" ? allRows.slice(0, PARTIAL_ROWS) : allRows;
  return (
    <DataRegion
      title={title}
      resizeName="sent"
      columns={sentColumns(headers)}
      rows={shown}
      status={status}
      onRetry={() => setCurrent("ready")}
      record={record}
      emptyWhy={emptyWhy}
      headAction={headAction}
      emptyAction={
        // The inventory's own way to say it (its empty link): a sentence, never a button.
        emptyHint ? (
          <p data-slot="empty-link" className="text-sm text-muted-foreground">
            {emptyHint}
          </p>
        ) : undefined
      }
    />
  );
}

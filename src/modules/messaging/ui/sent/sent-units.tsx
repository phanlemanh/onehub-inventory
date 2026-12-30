"use client";

// What went to buyers through the brokerage's own account, on the shared grid (row ZL-8, AC-7). A copy or a share leaves no row here.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";

import { DataRegion, type RegionStatus } from "@/components/candidate/data-region";
import { TouchTarget } from "@/components/candidate/touch-target";
import { LABELS } from "@/generated/labels";

import type { SentRow } from "../../sent";
import { useKnownPresses } from "../send/known-presses";
import { SENT_COPY as C } from "./sent-copy";
import { SentRecordBody, type ReadSent } from "./sent-record";
import { sentColumns, sentGridRows } from "./sent-rows";

/** Rows kept when a part of them is said to be missing, which only `?state=` asks for: the list comes in one answer. */
const PARTIAL_ROWS = 7;

export function SentUnits({
  rows,
  read,
  asked = "ready",
  headAction,
}: {
  /** Null: the list could not be read, which is not an empty one. */
  rows: readonly SentRow[] | null;
  read: ReadSent;
  /** The state `?state=` asks for off production, as on the other grids; users never meet one. */
  asked?: RegionStatus;
  /** The page head's main button, shown on the toolbar in full screen. */
  headAction?: ReactNode;
}) {
  const router = useRouter();
  useKnownPresses(rows ?? []);
  const columns = useMemo(() => sentColumns(), []);
  const [state, setState] = useState(asked);
  const shown = useMemo(() => {
    const all = sentGridRows(rows ?? []);
    return state === "partial" ? all.slice(0, PARTIAL_ROWS) : all;
  }, [rows, state]);
  return (
    <DataRegion
      title={LABELS.Sent.pref}
      resizeName="sent"
      columns={columns}
      rows={shown}
      status={state !== "ready" ? state : rows ? "ready" : "error"}
      onRetry={() => (state === "ready" ? router.refresh() : setState("ready"))}
      record={{
        render: (row) => ({
          title: String(row["Contact.fullName"]),
          body: <SentRecordBody row={row} columns={columns} read={read} />,
        }),
      }}
      emptyWhy={C.empty}
      headAction={headAction}
      emptyAction={
        <p data-slot="empty-link" className="text-sm">
          <TouchTarget phoneOnly>
            <Link href="/inventory" className="font-medium underline underline-offset-4">
              {C.toInventory}
            </Link>
          </TouchTarget>
        </p>
      }
    />
  );
}

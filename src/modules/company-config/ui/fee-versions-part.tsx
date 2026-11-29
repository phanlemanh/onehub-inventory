"use client";

// «Các mức đã áp» (row 19b, lich-su-muc-thue-phi, AC-6): every fee schedule the company applied, newest first, under the
// fee items frame of the Thuế phí part. Read-only for the four roles — no field, no «…»: a version is never edited or
// removed. Built from the framed list of the «danh sách khung» family (design/patterns/danh-sach-khung.md), the same
// frame as the items above it.
import { useState } from "react";

import { FramedList, type FramedListRow } from "@/components/candidate/framed-list";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";

import {
  DEFAULT_OWN_ITEM,
  LAW_FEE_ITEMS,
  formatRatePercent,
  type FeeItemValue,
  type FeeScheduleVersion,
} from "../fee-schedule";
import { label } from "../index";
import { FEE_VERSIONS_COPY as V } from "./fee-copy";

/** How many versions show before «Xem thêm». */
export const VERSIONS_SHOWN = 10;

/** The display name of an item of a version: a law item's and the untouched default's from the label table. */
export function feeItemName(item: Pick<FeeItemValue, "code" | "name">): string {
  if (item.name) return item.name;
  const law = LAW_FEE_ITEMS.find((l) => l.code === item.code);
  if (law) return label(law.concept);
  if (item.code === DEFAULT_OWN_ITEM.code) return label(DEFAULT_OWN_ITEM.concept);
  return item.code;
}

/** The switched-on items of a version with their rates: «Thuế TNCN 2% · Phí môi giới 1%». */
export function includedItemsLine(items: readonly FeeItemValue[]): string {
  const on = items.filter((i) => i.included);
  if (on.length === 0) return V.noneIncluded;
  return on.map((i) => `${feeItemName(i)} ${formatRatePercent(i.rateBasisPoints)}%`).join(" · ");
}

/**
 * The start of a version as a person reads it: its date, or «Từ trước» for the first one — the «from before» version,
 * or the schedule a company made after migration 023 had before its first save.
 */
const startOf = (v: FeeScheduleVersion, oldest: boolean) =>
  oldest || v.validFrom === null ? V.fromBefore : formatDate(v.validFrom);

/** `versions` newest first, as the read returns them. */
export function FeeVersionsPart({ versions }: { versions: readonly FeeScheduleVersion[] }) {
  const [all, setAll] = useState(false);
  // A company that never changed its schedule has its «from before» version only, or none yet.
  if (versions.length <= 1) {
    return (
      <FramedList
        slot="fee-versions"
        title={V.title}
        rows={[
          {
            id: "none",
            main: <span className="text-sm text-muted-foreground">{V.noChange}</span>,
            tags: null,
          },
        ]}
      />
    );
  }
  const shown = all ? versions : versions.slice(0, VERSIONS_SHOWN);
  const hidden = versions.length - shown.length;
  const rows: FramedListRow[] = shown.map((v, idx) => {
    const oldest = idx === versions.length - 1;
    const start = startOf(v, oldest);
    const newer = versions[idx - 1];
    const period =
      idx === 0
        ? V.since(start)
        : V.between(start, newer?.validFrom ? formatDate(newer.validFrom) : "");
    return {
      id: String(v.id ?? idx),
      data: { "data-version": String(v.id ?? idx) },
      main: (
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-medium">{period}</span>
          <span className="text-xs text-muted-foreground">{includedItemsLine(v.items)}</span>
        </span>
      ),
      // The oldest version was in force before anyone saved here; whoever wrote it down did not set it.
      secondary: oldest ? undefined : (v.changedByName ?? undefined),
      tags: idx === 0 ? <Badge variant="success-light">{V.current}</Badge> : null,
    };
  });
  return (
    <FramedList
      slot="fee-versions"
      title={V.title}
      count={V.count(versions.length)}
      rows={rows}
      footer={
        hidden > 0
          ? {
              action: (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAll(true)}
                  data-slot="fee-versions-more"
                >
                  {V.more(hidden)}
                </Button>
              ),
            }
          : undefined
      }
    />
  );
}

"use client";

import { useState } from "react";

import { FramedList, type FramedListRow } from "@/components/candidate/framed-list";
import { Badge } from "@/components/reui/badge";
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/reui/frame";
import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "@/components/reui/timeline";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import { formatRatePercent, label } from "@/modules/company-config";

import { PROTO_COPY } from "./copy";

export type SampleCompany = "A" | "C" | "D";
export type Layout = "A" | "B";

interface SampleItem {
  concept: "PersonalIncomeTax" | "RegistrationFee" | "BrokerageFee";
  rate: number;
  included: boolean;
}
interface SampleVersion {
  from: string | null;
  by: string;
  items: SampleItem[];
}

const law = (registration: boolean): SampleItem[] => [
  { concept: "PersonalIncomeTax", rate: 200, included: true },
  { concept: "RegistrationFee", rate: 50, included: registration },
];

// Newest last; the first one is the «từ trước» version the migration writes.
const A: SampleVersion[] = [
  {
    from: null,
    by: "—",
    items: [...law(true), { concept: "BrokerageFee", rate: 100, included: true }],
  },
  {
    from: "14/11/2026",
    by: "[Tên]",
    items: [...law(false), { concept: "BrokerageFee", rate: 200, included: true }],
  },
  {
    from: "29/11/2026",
    by: "[Tên]",
    items: [...law(false), { concept: "BrokerageFee", rate: 100, included: true }],
  },
];
const D: SampleVersion[] = Array.from({ length: 12 }, (_, i) => ({
  from: i === 0 ? null : `${String(i + 1).padStart(2, "0")}/11/2026`,
  by: i === 0 ? "—" : "[Tên]",
  items: [...law(true), { concept: "BrokerageFee", rate: 100 + i * 10, included: true }],
}));
const SAMPLES: Record<SampleCompany, SampleVersion[]> = { A, C: [], D };
const SHOWN = 10;

function itemsLine(items: SampleItem[]): string {
  const on = items.filter((i) => i.included);
  if (on.length === 0) return PROTO_COPY.noneIncluded;
  return on.map((i) => `${label(i.concept)} ${formatRatePercent(i.rate)}%`).join(" · ");
}

function rowsOf(versions: SampleVersion[], all: boolean): FramedListRow[] {
  const newest = [...versions].reverse();
  const shown = all ? newest : newest.slice(0, SHOWN);
  return shown.map((v, idx) => {
    const next = newest[idx - 1];
    const start = v.from ?? PROTO_COPY.fromBefore;
    const period =
      idx === 0 ? PROTO_COPY.since(start) : PROTO_COPY.between(start, next?.from ?? "");
    return {
      id: `${idx}`,
      main: (
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-medium">{period}</span>
          <span className="text-xs text-muted-foreground">{itemsLine(v.items)}</span>
        </span>
      ),
      secondary: v.by,
      tags: idx === 0 ? <Badge variant="success-light">{PROTO_COPY.current}</Badge> : null,
    };
  });
}

/** The fee items frame above, as the fee part shows it today (read-only here), so both layouts sit in the same place. */
function ItemsFrame({ versions }: { versions: SampleVersion[] }) {
  const current = versions.at(-1)?.items ?? A[0].items;
  return (
    <FramedList
      slot="fee-items"
      title={label("FeeSchedule")}
      count={PROTO_COPY.itemsCount(current.length, current.filter((i) => i.included).length)}
      rows={current.map((i) => ({
        id: i.concept,
        main: <span className="text-sm font-medium">{label(i.concept)}</span>,
        control: (
          <span className="text-sm">
            {formatRatePercent(i.rate)}% · {i.included ? PROTO_COPY.on : PROTO_COPY.off}
          </span>
        ),
      }))}
    />
  );
}

function periodOf(newest: SampleVersion[], idx: number): string {
  const v = newest[idx];
  const start = v.from ?? PROTO_COPY.fromBefore;
  return idx === 0
    ? PROTO_COPY.since(start)
    : PROTO_COPY.between(start, newest[idx - 1]?.from ?? "");
}

/** Layout B: the ReUI timeline (c-timeline-6 family) inside a frame, newest on top. */
function TimelineFrame({
  versions,
  all,
  onMore,
}: {
  versions: SampleVersion[];
  all: boolean;
  onMore: () => void;
}) {
  const newest = [...versions].reverse();
  const shown = all ? newest : newest.slice(0, SHOWN);
  return (
    <Frame spacing="default" data-slot="fee-versions">
      <FrameHeader>
        <FrameTitle>{PROTO_COPY.versionsTitle}</FrameTitle>
        <FrameDescription>{PROTO_COPY.versionsCount(versions.length)}</FrameDescription>
      </FrameHeader>
      <FramePanel>
        <Timeline defaultValue={0}>
          {shown.map((v, idx) => (
            <TimelineItem key={idx} step={idx + 1}>
              <TimelineHeader>
                <TimelineDate>{periodOf(newest, idx)}</TimelineDate>
                <TimelineTitle className="flex items-center gap-2">
                  {v.by}
                  {idx === 0 ? <Badge variant="success-light">{PROTO_COPY.current}</Badge> : null}
                </TimelineTitle>
              </TimelineHeader>
              <TimelineIndicator />
              {idx < shown.length - 1 ? <TimelineSeparator /> : null}
              <TimelineContent className="text-xs text-muted-foreground">
                {itemsLine(v.items)}
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
        {versions.length > SHOWN && !all ? (
          <div className="flex justify-end pt-3">
            <Button variant="outline" size="sm" onClick={onMore}>
              {PROTO_COPY.more(versions.length - SHOWN)}
            </Button>
          </div>
        ) : null}
      </FramePanel>
    </Frame>
  );
}

export function FeeVersionsShowcase({
  initial,
  layout: initialLayout,
}: {
  initial: SampleCompany;
  layout: Layout;
}) {
  const [layout, setLayout] = useState<Layout>(initialLayout);
  const [company, setCompany] = useState<SampleCompany>(initial);
  const [all, setAll] = useState(false);
  const versions = SAMPLES[company];
  const hidden = versions.length - SHOWN;
  return (
    <div className="flex flex-col gap-6">
      <div
        className="flex flex-col gap-2 rounded-md border border-dashed p-3"
        data-slot="proto-board"
      >
        <p className="text-xs text-muted-foreground">{PROTO_COPY.board}</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SAMPLES) as SampleCompany[]).map((c) => (
            <Button
              key={c}
              size="sm"
              variant={c === company ? "default" : "outline"}
              onClick={() => {
                setCompany(c);
                setAll(false);
              }}
            >
              {PROTO_COPY.companies[c]}
            </Button>
          ))}
          {(["A", "B"] as Layout[]).map((l) => (
            <Button
              key={l}
              size="sm"
              variant={l === layout ? "default" : "outline"}
              onClick={() => setLayout(l)}
            >
              {PROTO_COPY.layouts[l]}
            </Button>
          ))}
        </div>
      </div>

      <ItemsFrame versions={versions} />

      {layout === "B" && versions.length > 0 ? (
        <TimelineFrame versions={versions} all={all} onMore={() => setAll(true)} />
      ) : versions.length === 0 ? (
        <FramedList
          slot="fee-versions"
          title={PROTO_COPY.versionsTitle}
          rows={[
            {
              id: "none",
              main: <span className="text-sm text-muted-foreground">{PROTO_COPY.noChange}</span>,
            },
          ]}
        />
      ) : (
        <FramedList
          slot="fee-versions"
          title={PROTO_COPY.versionsTitle}
          count={PROTO_COPY.versionsCount(versions.length)}
          rows={rowsOf(versions, all)}
          footer={
            hidden > 0 && !all
              ? {
                  action: (
                    <Button variant="outline" size="sm" onClick={() => setAll(true)}>
                      {PROTO_COPY.more(hidden)}
                    </Button>
                  ),
                }
              : undefined
          }
        />
      )}

      <section className="flex flex-col gap-3" data-slot="proto-record">
        <h2 className="text-sm font-medium">{PROTO_COPY.recordTitle}</h2>
        <RecordPrice
          name="X"
          price={3_000_000_000}
          net={2_880_000_000}
          basis={PROTO_COPY.basisSince("14/11/2026")}
          items={A[1].items}
          old
        />
        <RecordPrice
          name="Y"
          price={3_000_000_000}
          net={2_910_000_000}
          basis={PROTO_COPY.basisSince("29/11/2026")}
          items={A[2].items}
        />
        <RecordPrice
          name="V"
          price={3_000_000_000}
          net={2_895_000_000}
          basis={PROTO_COPY.basisBefore}
          items={A[0].items}
          old
        />
        <RecordPrice name="Z" price={3_000_000_000} excluded />
        <RecordPrice name="W" price={null} />
      </section>
    </div>
  );
}

function RecordPrice({
  name,
  price,
  net,
  basis,
  items,
  old,
  excluded,
}: {
  name: string;
  price: number | null;
  net?: number;
  basis?: string;
  items?: SampleItem[];
  old?: boolean;
  excluded?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-md border p-3" data-unit={name}>
      <span className="text-xs text-muted-foreground">
        {label("ListPrice")} · {name}
      </span>
      <span className="text-sm font-medium">{price === null ? "—" : formatMoney(price)}</span>
      {price === null ? null : excluded ? (
        <span className="text-xs text-muted-foreground">{PROTO_COPY.excludedLine}</span>
      ) : (
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span>
            {PROTO_COPY.netLine(formatMoney(net ?? null), basis ?? "")}: {itemsLine(items ?? [])}
          </span>
          {old ? <Badge variant="warning-light">{PROTO_COPY.oldRate}</Badge> : null}
        </span>
      )}
    </div>
  );
}

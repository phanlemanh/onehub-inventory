"use client";
// Development-only layouts of the call panel body for the owner's choice (row 14a, layout review round 2). Each layout
// arranges the same blocks; only the arrangement differs. Components are the store's own: shadcn Tabs (ReUI examples
// c-tabs-2 «Line» and c-tabs-1 «Basic»), Badge, Button. Mock data, no write.
import type { ReactNode } from "react";

import { Badge } from "@/components/reui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { label } from "@/modules/company-config";

import { HISTORY_SAMPLE, type CallLayout } from "./call-proto-data";

export interface CallSlots {
  price: ReactNode;
  compare: ReactNode;
  compareCompact: ReactNode;
  result: ReactNode;
  missing: ReactNode;
  missingRows: ReactNode;
  missingCount: number;
  twoColumns: boolean;
  /** Layout before this round: the comparison shows only in state «so-gia». */
  showCompareNow: boolean;
}

/** One line per past event, newest first. */
function HistoryList() {
  return (
    <ol data-slot="call-history" className="flex flex-col">
      {HISTORY_SAMPLE.map((h) => (
        <li
          key={`${h.when}-${h.what}`}
          className="flex flex-col gap-0.5 border-t py-2 first:border-t-0"
        >
          <span className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-medium">{h.what}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{h.when}</span>
          </span>
          {h.note ? <span className="text-xs text-muted-foreground">«{h.note}»</span> : null}
        </li>
      ))}
    </ol>
  );
}

/** A section with a quiet frame, so the columns read as two balanced cards. */
function Card({ children, slot }: { children: ReactNode; slot: string }) {
  return (
    <div data-slot={slot} className="flex flex-col gap-4 rounded-lg border bg-card p-3">
      {children}
    </div>
  );
}

/** A: two columns; the talk column becomes tabs (Tính giá · So giá · history), the write column stays whole. */
function LayoutA(s: CallSlots) {
  const talk = (
    <Tabs defaultValue="price" data-slot="call-talk-tabs">
      <TabsList variant="line">
        <TabsTrigger value="price">Tính giá</TabsTrigger>
        <TabsTrigger value="compare">So giá</TabsTrigger>
        <TabsTrigger value="history">{label("ListingHistory")}</TabsTrigger>
      </TabsList>
      <TabsContent value="price">{s.price}</TabsContent>
      <TabsContent value="compare">{s.compare}</TabsContent>
      <TabsContent value="history">
        <HistoryList />
      </TabsContent>
    </Tabs>
  );
  const write = (
    <>
      {s.result}
      {s.missingRows}
    </>
  );
  return s.twoColumns ? (
    <div className="grid grid-cols-2 gap-6">
      <div className="flex flex-col gap-4">{talk}</div>
      <div className="flex flex-col gap-5">{write}</div>
    </div>
  ) : (
    <div className="flex flex-col gap-5">
      {talk}
      {write}
    </div>
  );
}

/** B: the result is fixed on top across the panel; everything else is one row of tabs, one task at a time. */
function LayoutB(s: CallSlots) {
  // The comparison is row 14b's: it shows only in the preview state, beside the price on a wide panel.
  const preview = s.showCompareNow;
  const besidePrice = preview && s.twoColumns;
  return (
    <div className="flex flex-col gap-4">
      {s.result}
      <Tabs defaultValue="price" data-slot="call-tabs">
        <TabsList>
          <TabsTrigger value="price">Tính giá</TabsTrigger>
          <TabsTrigger value="missing">
            Còn thiếu
            {s.missingCount ? (
              <Badge variant="warning-light" size="sm">
                {s.missingCount}
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="history">{label("ListingHistory")}</TabsTrigger>
          {preview ? <TabsTrigger value="compare">So giá</TabsTrigger> : null}
        </TabsList>
        <TabsContent value="price">
          <div className={besidePrice ? "grid grid-cols-2 gap-6" : "flex flex-col gap-4"}>
            {s.price}
            {besidePrice ? s.compareCompact : null}
          </div>
        </TabsContent>
        <TabsContent value="missing">{s.missingRows}</TabsContent>
        {preview ? <TabsContent value="compare">{s.compare}</TabsContent> : null}
        <TabsContent value="history">
          <HistoryList />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/** C: two balanced cards, no tabs; blocks shortened so both columns end near the same height. */
function LayoutC(s: CallSlots) {
  const talk = (
    <Card slot="call-card-talk">
      {s.price}
      {s.compareCompact}
    </Card>
  );
  const write = (
    <Card slot="call-card-write">
      {s.result}
      {s.missingRows}
    </Card>
  );
  return s.twoColumns ? (
    <div className="grid grid-cols-2 items-start gap-4">
      {talk}
      {write}
    </div>
  ) : (
    <div className="flex flex-col gap-4">
      {write}
      {talk}
    </div>
  );
}

/** The layout before this round, kept to compare against. */
function LayoutNow(s: CallSlots) {
  const compare = s.showCompareNow ? s.compare : null;
  return s.twoColumns ? (
    <div className="grid grid-cols-2 gap-8">
      <div data-slot="call-column-talk" className="flex flex-col gap-5">
        {s.price}
        {compare}
      </div>
      <div data-slot="call-column-write" className="flex flex-col gap-5">
        {s.result}
        {s.missing}
      </div>
    </div>
  ) : (
    <div className="flex flex-col gap-5">
      {s.price}
      {compare}
      {s.result}
      {s.missing}
    </div>
  );
}

export function CallBody({ layout, ...slots }: CallSlots & { layout: CallLayout }) {
  if (layout === "a") return <LayoutA {...slots} />;
  if (layout === "b") return <LayoutB {...slots} />;
  if (layout === "c") return <LayoutC {...slots} />;
  return <LayoutNow {...slots} />;
}

export const LAYOUT_NAMES: Record<CallLayout, string> = {
  "hien-tai": "Bản hiện tại",
  a: "A · Tab bên trái",
  b: "B · đã chọn",
  c: "C · Hai thẻ cân, không tab",
};

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";

import InventoryPage from "../../inventory/page";
import { ZALO_COPY } from "./copy";
import { Board, FloatingInbox, InboxScreen, RecordChat, type Layout } from "./showcase";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: ZALO_COPY.title };

/**
 * Development-only clickable prototype of the Zalo inbox (docs/zalo-inbox/phan-tich.md). Query parameters fix the
 * options for screenshots: loi=a|b|c (the layout), noi=chua|roi (connected or not), mo=1 (layout C opens its panel),
 * board=hidden hides the prototype's board; layout B opens a unit record with the inventory's own ?record=<id>.
 */
export default async function ZaloInboxProtoPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const q = await searchParams;
  const layout: Layout = q.loi === "b" || q.loi === "c" ? q.loi : "a";
  const connected = q.noi !== "chua";
  const query = new URLSearchParams(
    Object.entries(q).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])),
  ).toString();
  const board =
    q.board === "hidden" ? null : <Board layout={layout} connected={connected} query={query} />;

  if (layout === "a") {
    return (
      <>
        {board}
        <PageHeader title={ZALO_COPY.inbox} />
        <InboxScreen connected={connected} />
      </>
    );
  }
  const inventory = <InventoryPage searchParams={searchParams} />;
  if (layout === "b") {
    return (
      <>
        {board}
        <RecordChat connected={connected}>{inventory}</RecordChat>
      </>
    );
  }
  return (
    <>
      {board}
      <FloatingInbox connected={connected} startOpen={q.mo === "1"}>
        {inventory}
      </FloatingInbox>
    </>
  );
}

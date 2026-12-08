import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";

import InventoryPage from "../../inventory/page";
import { ZALO_COPY } from "./copy";
import { ROLES } from "./sample";
import { SendDrawer } from "./send";
import { Board, FloatingInbox, InboxScreen, RecordChat, type Layout } from "./showcase";

import type { Role } from "@/generated/ontology";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: ZALO_COPY.title };

/**
 * Development-only clickable prototype of the Zalo inbox (docs/zalo-inbox/phan-tich.md). Query parameters fix the
 * options for screenshots: loi=a|b|c|g (the layout; g is row 16's «Gửi cho khách» panel with «Zalo của sàn», qua=may starts on the share sheet), role=ListAgent|TeamLead|CompanyAdmin (who looks), noi=chua|roi (connected or not), mo=1 (layout C opens its panel),
 * board=hidden hides the prototype's board; layout B opens a unit record with the inventory's own ?record=<id>.
 */
export default async function ZaloInboxProtoPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const q = await searchParams;
  const layout: Layout = q.loi === "b" || q.loi === "c" || q.loi === "g" ? q.loi : "a";
  const connected = q.noi !== "chua";
  const role: Role = ROLES.find((r) => r === q.role) ?? "ListAgent";
  const query = new URLSearchParams(
    Object.entries(q).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])),
  ).toString();
  const board =
    q.board === "hidden" ? null : (
      <Board layout={layout} role={role} connected={connected} query={query} />
    );

  if (layout === "a") {
    return (
      <>
        {board}
        <PageHeader title={ZALO_COPY.inbox} />
        <InboxScreen key={role} connected={connected} role={role} />
      </>
    );
  }
  const inventory = <InventoryPage searchParams={searchParams} />;
  if (layout === "g") {
    return (
      <>
        {board}
        <SendDrawer startVia={q.qua === "may" ? "device" : "zalo"}>{inventory}</SendDrawer>
      </>
    );
  }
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

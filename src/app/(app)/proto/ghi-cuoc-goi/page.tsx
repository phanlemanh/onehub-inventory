import type { Metadata } from "next";
import { notFound } from "next/navigation";

import InventoryPage from "../../inventory/page";

import { CALL_LAYOUTS, CALL_STATES, type CallLayout, type CallState } from "./call-proto-data";
import { CallModeProto } from "./call-proto";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: "ghi-cuoc-goi" };

/**
 * Development-only clickable prototype of row 14a (ghi-cuoc-goi) for its scope gate: the call mode of the unit record over
 * the real inventory screen of the sample company. `?state=` fixes a state for screenshots (dang-goi, hoi-lai, loi, bo, du, so-gia); `?layout=` picks a layout
 * for the owner's choice (hien-tai, a, b, c); b, the one he chose, is the default.
 */
export default async function CallModeProtoPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const q = await searchParams;
  const state: CallState =
    typeof q["state"] === "string" && (CALL_STATES as readonly string[]).includes(q["state"])
      ? (q["state"] as CallState)
      : "dang-goi";
  const layout: CallLayout =
    typeof q["layout"] === "string" && (CALL_LAYOUTS as readonly string[]).includes(q["layout"])
      ? (q["layout"] as CallLayout)
      : "b";
  return (
    <>
      <InventoryPage searchParams={searchParams} />
      <CallModeProto state={state} layout={layout} />
    </>
  );
}

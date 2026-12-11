import type { Metadata } from "next";
import { notFound } from "next/navigation";

import InventoryPage from "../../inventory/page";

import { CALL_STATES, type CallState } from "./call-proto-data";
import { CallModeProto } from "./call-proto";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: "ghi-cuoc-goi" };

/**
 * Development-only clickable prototype of row 14a (ghi-cuoc-goi) for its scope gate: the call mode of the unit record over
 * the real inventory screen of the sample company. `?state=` fixes a state for screenshots: dang-goi, hoi-lai, loi, bo, du.
 */
export default async function CallModeProtoPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const q = await searchParams;
  const state: CallState =
    typeof q["state"] === "string" && (CALL_STATES as readonly string[]).includes(q["state"])
      ? (q["state"] as CallState)
      : "dang-goi";
  return (
    <>
      <InventoryPage searchParams={searchParams} />
      <CallModeProto state={state} />
    </>
  );
}

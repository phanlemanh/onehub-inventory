import type { Metadata } from "next";
import { notFound } from "next/navigation";

import InventoryPage from "../../inventory/page";
import { CALL_STATES, type CallState } from "../ghi-cuoc-goi/call-proto-data";

import { CallModeProto14b } from "./call-proto-14b";
import { SO_GIA_STATES, type SoGiaState } from "./so-gia-states";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: "can-cu-tra-gia" };

const pick = <T extends string>(v: unknown, all: readonly T[], fallback: T): T =>
  typeof v === "string" && (all as readonly string[]).includes(v) ? (v as T) : fallback;

/**
 * Development-only clickable prototype of row 14b (can-cu-tra-gia) for its scope gate, standing on the unmerged code of
 * row 14a: the call mode in layout B with the «So giá» tab. `?so-gia=` fixes the tab's state for screenshots
 * (du, tai, trong, mot, loi, phong-ngu); the denser layout is the one the owner chose on 12/12 (`?bo-cuc=cu` shows the first one); `?state=` the 14a call state (dang-goi by default).
 */
export default async function CanCuTraGiaProtoPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const q = await searchParams;
  const state: CallState = pick(q["state"], CALL_STATES, "dang-goi");
  const soGia: SoGiaState = pick(q["so-gia"], SO_GIA_STATES, "du");
  const soGiaLayout = pick(q["bo-cuc"], ["cu", "gon"] as const, "gon");
  return (
    <>
      <InventoryPage searchParams={searchParams} />
      <CallModeProto14b state={state} layout="b" soGia={soGia} soGiaLayout={soGiaLayout} />
    </>
  );
}

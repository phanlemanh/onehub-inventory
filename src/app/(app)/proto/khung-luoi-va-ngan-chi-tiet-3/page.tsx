import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { label } from "@/modules/company-config";

import InventoryPage from "../../inventory/page";

import { ProtoPanel } from "./proto-panel";

type Query = Record<string, string | string[] | undefined>;
type Props = { searchParams: Promise<Query> };

export const metadata: Metadata = { title: "khung-luoi-va-ngan-chi-tiet-3" };

/**
 * Development-only page of row VP10-3 (khung-luoi-va-ngan-chi-tiet-3). At the scope gate it drew the round's intent over
 * the inventory screen with its own stylesheet; the round has since built that intent into the store's components, so
 * the page now shows the real inventory screen of the sample company and a pinned panel with the owner's answers.
 * `?role=BuyerAgent` turns on picking rows, as on Inventory.
 */
export default async function FrameRoundProtoPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <>
      <InventoryPage searchParams={searchParams} />
      <ProtoPanel
        labels={{ view: label("SavedView"), add: label("AddSavedView"), save: label("SaveView") }}
      />
    </>
  );
}

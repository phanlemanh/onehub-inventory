import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { label } from "@/modules/company-config";

import InventoryPage from "../../inventory/page";

import { PROTO_COPY } from "./copy";
import { ProtoPanel, type ProtoChoice } from "./proto-panel";
import "./proto.css";

type Query = Record<string, string | string[] | undefined>;
type Props = { searchParams: Promise<Query> };

export const metadata: Metadata = { title: "khung-luoi-va-ngan-chi-tiet-3" };

const PATH = "/proto/khung-luoi-va-ngan-chi-tiet-3";

/** One word of the query, or the fallback when it is absent or not one of the allowed words. */
function pick<T extends string>(query: Query, key: string, allowed: readonly T[], fallback: T): T {
  const value = query[key];
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/** The current address with one word changed (or dropped when `value` is null), the others kept. */
function hrefWith(query: Query, key: string, value: string | null): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (typeof v === "string" && k !== key) params.set(k, v);
  }
  if (value !== null) params.set(key, value);
  const text = params.toString();
  return text ? `${PATH}?${text}` : PATH;
}

/**
 * Development-only clickable prototype of row VP10-3 (khung-luoi-va-ngan-chi-tiet-3) for its scope gate: the real
 * inventory screen of the sample company with the round's intent drawn over it (proto.css), and a pinned panel with
 * the owner's open questions. `?ban=truoc|sau` shows today's screen or the round's; `?hoi1=a|b` and `?hoi4=a|b` pick
 * an option of Hỏi-1 and Hỏi-4; `?role=BuyerAgent` turns on picking rows, as on Inventory.
 */
export default async function FrameRoundProtoPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const query = await searchParams;
  const ban = pick(query, "ban", ["truoc", "sau"] as const, "sau");
  const hoi1 = pick(query, "hoi1", ["a", "b"] as const, "a");
  const hoi4 = pick(query, "hoi4", ["a", "b"] as const, "a");
  const choice = (
    key: string,
    value: string,
    text: string,
    on: boolean,
    recommended?: boolean,
  ): ProtoChoice => ({
    label: text,
    href: hrefWith(query, key, value),
    on,
    ...(recommended ? { recommended } : {}),
  });
  const buyer = query["role"] === "BuyerAgent";
  return (
    <div data-proto-k3="" data-ban={ban} data-hoi1={hoi1} data-hoi4={hoi4}>
      <InventoryPage searchParams={searchParams} />
      <ProtoPanel
        labels={{ view: label("SavedView"), add: label("AddSavedView"), save: label("SaveView") }}
        show={[
          choice("ban", "truoc", PROTO_COPY.before, ban === "truoc"),
          choice("ban", "sau", PROTO_COPY.after, ban === "sau"),
        ]}
        role={[
          { label: PROTO_COPY.anyRole, href: hrefWith(query, "role", null), on: !buyer },
          choice("role", "BuyerAgent", PROTO_COPY.buyerRole, buyer),
        ]}
        hoi1={[
          choice("hoi1", "a", PROTO_COPY.hoi1.a, hoi1 === "a", true),
          choice("hoi1", "b", PROTO_COPY.hoi1.b, hoi1 === "b"),
        ]}
        hoi4={[
          choice("hoi4", "a", PROTO_COPY.hoi4.a, hoi4 === "a", true),
          choice("hoi4", "b", PROTO_COPY.hoi4.b, hoi4 === "b"),
        ]}
      />
    </div>
  );
}

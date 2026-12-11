// Development-only data and rules of the call mode prototype (row 14a, ghi-cuoc-goi, S1-D). The sample unit, the width
// rule and the two-way price sum the scope gate looks at. Nothing here is product code: S3 moves the width rule into
// src/components/candidate/record-pin.ts and the reverse sum next to netToSeller in company-config, with their tests.
import { DEFAULT_OWN_ITEM, defaultFeeSchedule, netToSeller } from "@/modules/company-config";
import type { ListingFurnished, ListingOccupantType } from "@/generated/ontology";

/** The widest call panel, in px (Tailwind `3xl`). */
export const CALL_MAX_WIDTH = 768;
/** Share of the work area the call panel may take. */
export const CALL_MAX_SHARE = 0.6;
/** What the grid beside the call panel keeps, in px. */
export const CALL_GRID_KEEPS = 480;
/** The narrowest panel, in px. */
export const CALL_MIN_WIDTH = 320;
/** Two columns of at least 320 and a 32 px gap. */
export const CALL_TWO_COLUMNS_FROM = 672;

/** Width of the call panel for a work area of `area` px: min(768, 3/5 of the area, area − 480), never under 320. */
export function callWidth(area: number): number {
  return Math.round(
    Math.max(
      CALL_MIN_WIDTH,
      Math.min(CALL_MAX_WIDTH, area * CALL_MAX_SHARE, area - CALL_GRID_KEEPS),
    ),
  );
}

export type Inclusion = "Included" | "Excluded";

const MILLION = 1_000_000;

/** The company's schedule with the brokerage rate of this one sum (basis points); nothing is saved. */
export function scheduleWith(brokerageBasisPoints: number) {
  return defaultFeeSchedule().map((item) =>
    item.code === DEFAULT_OWN_ITEM.code ? { ...item, rateBasisPoints: brokerageBasisPoints } : item,
  );
}

/** What reaches the owner for an asking price, as the product counts it today. */
export function netOf(price: number, inclusion: Inclusion, brokerage: number): number | null {
  return netToSeller(price, inclusion, scheduleWith(brokerage));
}

/** The smallest asking price, rounded up to a million, whose net to seller is not under `net` (Hỏi-4). */
export function priceForNet(net: number, inclusion: Inclusion, brokerage: number): number | null {
  if (!Number.isSafeInteger(net) || net < 1) return null;
  if (inclusion === "Excluded") return Math.ceil(net / MILLION) * MILLION;
  const items = scheduleWith(brokerage);
  const keep = 10_000 - items.reduce((sum, i) => (i.included ? sum + i.rateBasisPoints : sum), 0);
  if (keep <= 0) return null;
  let price = Math.ceil((net * 10_000) / keep / MILLION) * MILLION;
  while ((netToSeller(price, inclusion, items) ?? 0) < net) price += MILLION;
  return price;
}

/** Each switched-on item and what it takes from `price` (only when the price includes the fees). */
export function feeLines(price: number, inclusion: Inclusion, brokerage: number) {
  if (inclusion === "Excluded") return [];
  return scheduleWith(brokerage)
    .filter((item) => item.included)
    .map((item) => ({
      code: item.code,
      rateBasisPoints: item.rateBasisPoints,
      amount: Math.floor((price * item.rateBasisPoints) / 10_000),
    }));
}

/** The sample unit of the prototype: no real person, no real number. */
export interface SampleCall {
  unitName: string;
  listPrice: number;
  inclusion: Inclusion;
  /** Days on the board, days since the price was set, days since the owner confirmed (null: never). */
  daysOnBoard: number;
  priceSetDaysAgo: number;
  confirmedDaysAgo: number | null;
  furnished?: ListingFurnished;
  legalStatus?: string;
  financing?: string;
  occupantType?: ListingOccupantType;
}

export const SAMPLE_CALL: SampleCall = {
  unitName: "S1.05 · 1206",
  listPrice: 4_650_000_000,
  inclusion: "Included",
  daysOnBoard: 23,
  priceSetDaysAgo: 12,
  confirmedDaysAgo: 12,
};

/** The same unit with all five parts (state «du»). */
export const SAMPLE_CALL_COMPLETE: SampleCall = {
  ...SAMPLE_CALL,
  furnished: "Partially",
  legalStatus: "Sổ hồng",
  financing: "Không vay",
  occupantType: "Vacant",
};

/** Suggested answers chosen by number for the two free-text parts (Hỏi-7, a proposal of the machine). */
export const SUGGESTIONS = {
  legalStatus: ["Sổ hồng", "Đang chờ sổ", "Hợp đồng mua bán"],
  financing: ["Không vay", "Đang vay ngân hàng"],
} as const;

/** The longest call note (Hỏi-5). */
export const NOTE_LIMIT = 500;

/** The states the scope gate is shown, by `?state=`. */
export const CALL_STATES = ["dang-goi", "hoi-lai", "loi", "bo", "du"] as const;
export type CallState = (typeof CALL_STATES)[number];

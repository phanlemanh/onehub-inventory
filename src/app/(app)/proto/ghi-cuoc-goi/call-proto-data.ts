// Development-only data and rules of the call mode prototype (row 14a, ghi-cuoc-goi, S1-D). The sample unit, the width
// rule and the two-way price sum the scope gate looks at. Nothing here is product code: S3 moves the width rule into
// src/components/candidate/record-pin.ts and the reverse sum next to netToSeller in company-config, with their tests.
import { DEFAULT_OWN_ITEM, defaultFeeSchedule, netToSeller } from "@/modules/company-config";
import type { ListingFurnished, ListingOccupantType } from "@/generated/ontology";
import { label } from "@/modules/company-config";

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
  /** Living area in m², for the price per m² of the comparison (row 14b preview). */
  livingArea: number;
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
  livingArea: 72,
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

/** The last saved call of the sample unit, shown at the head of the panel (proposal 1 of the layout review). */
export interface LastCall {
  daysAgo: number;
  result: "lower" | "keep" | "deal" | "no-answer";
  note: string;
}

export const LAST_CALL: LastCall = {
  daysAgo: 3,
  result: "keep",
  note: "Chủ hẹn cuối tháng xem lại giá, muốn về tay trên 4,4 tỷ.",
};

/** A unit of the same building and bedroom count, from the company's own board (row 14b preview, mock). */
export interface Comparable {
  unit: string;
  livingArea: number;
  status: "Closed" | "Pending" | "Active";
  price: number;
  /** Days since it closed (Closed) or days on the board (Pending, Active). */
  days: number;
  /** Times the asking price went down. */
  cuts: number;
}

export const COMPARABLES: readonly Comparable[] = [
  { unit: "0806", livingArea: 70, status: "Closed", price: 4_200_000_000, days: 41, cuts: 1 },
  { unit: "1508", livingArea: 74, status: "Closed", price: 4_350_000_000, days: 77, cuts: 0 },
  { unit: "1103", livingArea: 71, status: "Pending", price: 4_300_000_000, days: 34, cuts: 1 },
  { unit: "1810", livingArea: 73, status: "Active", price: 4_500_000_000, days: 15, cuts: 0 },
  { unit: "0702", livingArea: 72, status: "Active", price: 4_750_000_000, days: 61, cuts: 2 },
];

/** The market line from OneHub Invest: asking prices only, waits on a new decision over point 3 of decision 0065. */
export const MARKET_SAMPLE = {
  listings: 18,
  lowPerM2: 58_000_000,
  midPerM2: 62_500_000,
  highPerM2: 67_000_000,
};

/** Low, middle and high price per m² of the units that closed or are in a deal: the base of the suggested band. */
export function bandPerM2(
  comps: readonly Comparable[],
): { low: number; mid: number; high: number } | null {
  const perM2 = comps
    .filter((c) => c.status !== "Active")
    .map((c) => c.price / c.livingArea)
    .sort((a, b) => a - b);
  if (perM2.length < 3) return null;
  const mid = perM2[Math.floor(perM2.length / 2)]!;
  return { low: perM2[0]!, mid, high: perM2[perM2.length - 1]! };
}

/** The states the scope gate is shown, by `?state=`; «so-gia» adds the row 14b preview. */
export const CALL_STATES = ["dang-goi", "hoi-lai", "loi", "bo", "du", "so-gia"] as const;
export type CallState = (typeof CALL_STATES)[number];

/** The unit's recent history, calls and board events mixed by time (the history tab of layouts A and B, mock). */
export const HISTORY_SAMPLE: readonly { when: string; what: string; note?: string }[] = [
  {
    when: "3 ngày trước",
    what: `Gọi chủ nhà · ${label("OwnerCallPriceKept")}`,
    note: "Chủ hẹn cuối tháng xem lại giá, muốn về tay trên 4,4 tỷ.",
  },
  { when: "12 ngày trước", what: "Đổi giá 4,8 tỷ → 4,65 tỷ" },
  {
    when: "12 ngày trước",
    what: `Gọi chủ nhà · ${label("OwnerCallPriceLowered")}`,
    note: "Đồng ý hạ nếu khách xem trong tuần.",
  },
  { when: "23 ngày trước", what: `Lên bảng · ${label("StatusActive")}` },
];

/** The layouts shown side by side for the owner's choice, by `?layout=`; «hien-tai» is the layout before this round. */
export const CALL_LAYOUTS = ["hien-tai", "a", "b", "c"] as const;
export type CallLayout = (typeof CALL_LAYOUTS)[number];

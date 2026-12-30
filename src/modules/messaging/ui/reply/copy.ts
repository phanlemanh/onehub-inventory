// The sentences of a suggestion under an owner's message, word for word as the owner approved them (row ZL-6: the state
// table of the design, held by tests/goi-y-tra-loi-chu.test.ts). Outcomes, roles and actions are labels.
import type { OwnerCallOutcome } from "@/generated/ontology";
import { LABELS } from "@/generated/labels";
import { formatMoneyPrecise } from "@/lib/format";
import { outcomeLabelCode } from "@/modules/listings";

import type { NotRecorded, RecordedLine, ShownOffer } from "../../reply/view";
import { moment } from "../copy";

const UNIT = LABELS.Unit.pref;
const NOUN = UNIT.toLocaleLowerCase("vi");
const GUESS = "Máy đoán từ tin này";
const NOT_YET = "Chưa ghi:";

export const REPLY_COPY = {
  /** The name of the group of buttons, for a screen reader. */
  group: "Gợi ý từ tin này",
  from: (unit: string) => `${GUESS} · ${unit}`,
  which: `${GUESS}. ${UNIT} nào?`,
  record: "Ghi kết quả",
  review: "Xem lại rồi ghi",
  edit: LABELS.Edit.pref,
  dismiss: "Bỏ qua",
  others: `${UNIT} khác`,
  saving: "Đang ghi…",
  again: "Ghi lại",
  unsure: "Chưa rõ đã ghi chưa vì mất mạng. Bấm lại không ghi thành hai lần.",
  /** Of what was changed for a unit, where no button stands that sends it again. */
  unsureLeft: `Chưa rõ đã ghi chưa. Mở ${NOUN} xem kết quả rồi hãy ghi lại.`,
  failed: `${NOT_YET} sản phẩm đang lỗi.`,
  not: {
    newer: `${NOT_YET} chủ nhà vừa nhắn thêm. Xem tin mới rồi ghi.`,
    // Never which side: whoever keeps the unit is not told that its owner is a buyer as well.
    moved: `${NOT_YET} cuộc này có tin vừa tới hay vừa được xếp lại, nên gợi ý cũ không còn chắc.`,
    changed: `${NOT_YET} ${NOUN} vừa đổi. Xem lại ${NOUN} rồi ghi.`,
    "not-keeper": `${NOT_YET} bạn không còn giữ ${NOUN} này.`,
    locked: `${NOT_YET} cuộc này đang khoá gửi, chưa chắc người nhắn là chủ nhà.`,
  } satisfies Record<NotRecorded, string>,
  notDismissed: "Chưa bỏ qua được. Bạn thử lại.",
  unkept: (unit: string) => `${UNIT} ${unit} chưa ai giữ, nên chưa ghi được kết quả từ tin này.`,
  claim: LABELS.ClaimListing.pref,
  change: LABELS.ChangeListAgent.pref,
  askLead: `Nhờ ${LABELS.TeamLead.pref} chọn người giữ.`,
  moreUnkept: (n: number) => `còn ${n} ${NOUN} nữa`,
} as const;

type Result = Pick<ShownOffer, "transaction"> & { outcome: OwnerCallOutcome };
/** What is said of an offer: a press that was edited may send any result. */
type Said = Pick<ShownOffer, "from" | "to"> & Result;

/** The words of a unit, for the card and for the panel over it: one to let has its own for three of the results. */
export const wordsFor =
  (transaction: ShownOffer["transaction"]) =>
  (code: keyof typeof LABELS): string => {
    const entry: { pref: string; lease?: string } = LABELS[code];
    return transaction === "lease" && entry.lease ? entry.lease : entry.pref;
  };
const nameOf = ({ outcome, transaction }: Result): string =>
  wordsFor(transaction)(outcomeLabelCode(outcome));
const lowers = (outcome: OwnerCallOutcome) => outcome === "PriceLowered";
const raises = (outcome: OwnerCallOutcome) => outcome === "PriceRaised";
/** «4,2 tỷ còn 4,1 tỷ», «4,2 tỷ lên 4,4 tỷ»; the new price alone where there was none. */
const move = ({ outcome, from, to }: Omit<Said, "transaction">): string =>
  [from, to]
    .filter((price) => price !== null)
    .map(formatMoneyPrecise)
    .join(lowers(outcome) ? " còn " : " lên ");

/** What one press records for one unit, as it was offered or as it was edited. */
export function offerTitle(offer: Said): string {
  const name = nameOf(offer);
  if (offer.to !== null) return `${name}: ${move(offer)}`;
  return offer.outcome === "PriceKept" && offer.from !== null
    ? `${name} ${formatMoneyPrecise(offer.from)}`
    : name;
}

/**
 * What was understood, where the unit is still to be chosen: one price may be lower for one unit and higher for another,
 * and one result has two words where one unit is for sale and another to let.
 */
export function pickTitle(offers: readonly ShownOffer[]): string {
  const names = new Set(offers.map(nameOf));
  if (new Set(offers.map((offer) => offer.outcome)).size === 1) return [...names].join(" / ");
  return `Giá mới ${formatMoneyPrecise(offers[0]?.to)}`;
}

/** The button of one unit among several: it says all that it does. */
export function pickButton(offer: ShownOffer): string {
  const { unitCode, outcome, from, to, press } = offer;
  if (press === "review") return `Xem lại ${unitCode}`;
  if (to !== null) return `${lowers(outcome) ? "Hạ" : "Tăng"} ${unitCode} · ${move(offer)}`;
  const kept = outcome === "PriceKept" && from !== null ? ` · ${formatMoneyPrecise(from)}` : "";
  return `Ghi cho ${unitCode}${kept}`;
}

const resultOf = ({ price, ...of }: Pick<RecordedLine, "price"> & Result): string => {
  const { outcome } = of;
  const name = nameOf(of);
  if (price === null) return name;
  if (outcome === "PriceKept") return `${name} ${formatMoneyPrecise(price)}`;
  if (lowers(outcome)) return `${name} còn ${formatMoneyPrecise(price)}`;
  if (raises(outcome)) return `${name} lên ${formatMoneyPrecise(price)}`;
  return name;
};

/**
 * «Đã ghi cho S1.01-0905: …», in the three parts the screen draws: the unit in the middle opens its record. A unit that was removed
 * has neither: the line says so in its place, for it is the last that is left to read of the call.
 */
export function recordedParts(
  line: RecordedLine,
  now: Date,
): [before: string, unit: string, after: string] {
  return [
    line.unitCode ? "Đã ghi cho " : `Đã ghi cho một ${NOUN} đã xoá`,
    line.unitCode,
    `: ${resultOf(line)} · ${line.by}, ${moment(line.at, now)}`,
  ];
}

export const recordedBefore = (line: RecordedLine): string =>
  `Đã ghi trước đó: ${resultOf(line)}. Bản sửa chưa lưu.`;

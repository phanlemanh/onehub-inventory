// The sentences about the card of a unit, word for word as the owner approved them (row ZL-7: the state table of the design,
// held by unit-card.test.tsx).
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";

import type { CardStop } from "../../conversation";

const UNIT = LABELS.Unit.pref;
const NOUN = UNIT.toLocaleLowerCase("vi");

/** Why a unit cannot go in a message at all. */
export type GoneWhy = "not-active" | "not-ready" | "not-kept" | "not-theirs";
const REASON: Record<GoneWhy, string> = {
  "not-active": "Không còn đang chào",
  "not-ready": "Chưa đủ điều kiện gửi",
  "not-kept": `Bạn không còn giữ ${NOUN} này`,
  "not-theirs": `${UNIT} không còn là của chủ nhà này`,
};

export const CARD_WORDS = {
  attach: LABELS.AttachUnitCard.pref,
  /** Over the units of the menu. */
  only: "Chỉ gửi phần gửi được cho khách",
  notSentAlong: `Mã ${NOUN} không gửi đi`,
  drop: "Bỏ thẻ",
  /** The card on the box is a new one now, and nothing went. */
  moved: `${UNIT} vừa đổi nên tin chưa đi. Xem lại thẻ rồi bấm «Gửi».`,
  gone: `${UNIT} này không gửi được nữa nên tin chưa đi.`,
  stale: `${UNIT} đã khác lúc soạn tin này. Kèm lại ${NOUN} rồi gửi.`,
  tooLong: "Chữ và thẻ dài quá 2.000 ký tự. Rút bớt chữ.",
  notRead: "Chưa lấy được thẻ. Bạn thử lại.",
  /** A unit was picked, and its card is not here yet: nobody saw what would go. */
  coming: "Đang lấy thẻ…",
  notYet: "Chưa lấy xong thẻ nên tin chưa đi. Xem thẻ rồi bấm «Gửi».",
  /** A message with a card was pressed, its answer was lost, and the box holds something else by now. */
  lost: `Thẻ ${NOUN}. Chưa rõ đã lưu chưa. Xem cuộc trò chuyện đã có chưa rồi hãy gửi.`,
  /** The same of words alone, now that a card stands beside what is written: another message. */
  lostWords: "Tin vừa bấm chưa rõ đã lưu chưa. Xem cuộc trò chuyện đã có chưa rồi hãy gửi.",
  lostSignedOut: `Thẻ ${NOUN}. Chưa rõ đã lưu chưa. ${FRAME_COPY.signInAgain} xong, xem cuộc trò chuyện đã có chưa rồi hãy gửi.`,
} as const;

export const reasonOf = (why: GoneWhy) => REASON[why];
export const goneSentence = (why: GoneWhy) => `${CARD_WORDS.gone} ${REASON[why]}.`;
/** Under a message that was pressed and did not go. */
export const stoppedSentence = (stop: CardStop) =>
  stop === "unit-changed"
    ? `Chưa đi: ${NOUN} vừa đổi.`
    : `Chưa đi: ${NOUN} không gửi được nữa. ${REASON[goneWhy(stop)!]}.`;

/** The reason inside a refusal that says the unit cannot go; null for every other refusal. */
export function goneWhy(said: string): GoneWhy | null {
  const why = said.replace(/^unit-/, "");
  return said !== why && why in REASON ? (why as GoneWhy) : null;
}

// The sentences of the list of what was sent to buyers (row ZL-8, AC-7), as the approved state table of the design has them.
import { LABELS } from "@/generated/labels";

import type { SentOutcome } from "../../sent";
import { SEND_UNITS_COPY } from "../send/send-copy";

const UNIT = LABELS.Unit.pref;

export const SENT_COPY = {
  buyer: "Khách",
  outcome: "Kết quả",
  replied: "Khách trả lời",
  sentAt: LABELS.SentAt.pref,
  units: LABELS.ListingCount.pref,
  sender: "Người gửi",
  /** A cell has room for the outcome alone; what to do about it stands in the record. */
  outcomes: {
    sending: "Đang gửi",
    delivered: "Đã chuyển",
    "not-sent": "Chưa đi",
    unclear: "Chưa rõ",
  } satisfies Record<SentOutcome, string>,

  empty: `Chưa gửi ${UNIT.toLowerCase()} nào qua ${LABELS.MessagingChannel.pref}. Lần chép không ghi ở đây.`,
  toInventory: `Mở ${LABELS.Inventory.pref}`,

  text: "Tin đã gửi",
  textNotSent: "Tin chưa đi",
  cards: `${UNIT} trong tin`,
  /** A unit that was removed has no code left, and one may have none yet. */
  card: (position: number, code: string) => `${UNIT} ${position}${code && `: ${code}`}`,
  noCode: (position: number) => `số ${position}`,
  moved: SEND_UNITS_COPY.notSentMoved,
  compose: "Soạn lại",
  unclear: SEND_UNITS_COPY.unclear,
  openTalk: SEND_UNITS_COPY.openTalk,
  gone: "Bạn không còn đọc được lần gửi này.",
} as const;

// Words of the Today screen (row 14, hom-nay, spec §3.8, AC-9, AC-12). Concept words come from the label table through
// `w`; the sentences here are the screen's own. The result line's two numbers come from the list's own rule
// (`todayQueue`: held, due), never from a second count.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS, type ConceptCode } from "@/generated/labels";
// The plain door and not the one with components: a browser test reads these words outside Next.
import { bodySentence, BUYER_COPY, moment, NEXT_TASK, type AskMark } from "@/modules/messaging";

/** A concept's word from the label table. */
export type Word = (code: ConceptCode) => string;

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const lower = (w: Word, code: ConceptCode) => w(code).toLocaleLowerCase("vi");

/**
 * «<Listing> tươi N−M/N căn · còn M căn nên gọi» (spec §3.8): N listings the viewer keeps on offer, M of them on the list.
 * M = 0 leaves «<Listing> tươi N/N căn»; N = 0 draws no line (null).
 */
export function resultLine(held: number, due: number, w: Word): string | null {
  if (held <= 0) return null;
  const unit = lower(w, "Unit");
  const fresh = `${w("Listing")} tươi ${held - due}/${held} ${unit}`;
  return due > 0 ? `${fresh} · còn ${due} ${unit} nên gọi` : fresh;
}

/**
 * DT-3, Hỏi-4: the reminder frame's measure, «<Listing> chờ đã hỏi A/K căn»: K units the viewer keeps in Pending or Hold,
 * A of them called in time (todayReminders: kept, asked). K = 0 draws no line (null).
 */
export function waitingLine(kept: number, asked: number, w: Word): string | null {
  if (kept <= 0) return null;
  return `${w("Listing")} chờ đã hỏi ${asked}/${kept} ${lower(w, "Unit")}`;
}

/** DT-3: why a unit is in the reminder frame, «<status> <days> ngày»; the status word is the label of the status. */
export function waitingReason(status: "Pending" | "Hold", days: number, w: Word): string {
  return `${w(status === "Pending" ? "StatusPending" : "StatusHold")} ${days} ngày`;
}

export const TODAY_COPY = {
  /** DT-3: the reminder frame's name (the screen's own words; asked of the owner with its measure, Hỏi-4). */
  waitingList: (w: Word) => `Hỏi lại ${lower(w, "Listing")} chờ`,
  /** The list's name (Hỏi-11). */
  list: NEXT_TASK.price,
  count: (due: number, w: Word) => `${due} ${lower(w, "Unit")}`,
  empty: (w: Word) => `${w("Today")} không còn việc`,
  emptyWhy: "Mọi căn đang chào đều đã được xác nhận giá gần đây.",
  openInventory: (w: Word) => `Mở ${w("Inventory")}`,
  notListAgent: (w: Word) => `${w("Today")} dành cho ${w("ListAgent")}`,
  notListAgentWhy: "Danh sách gọi chỉnh giá chỉ có ở người giữ căn.",
  unreadable: "Chưa tải được danh sách hôm nay.",
  retry: "Thử lại",
  priceHeld: (days: number) => `Giá giữ ${days} ngày`,
  neverConfirmed: "Chưa từng xác nhận giá",
  /** The mark of a number opened today (Hỏi-9), with the hour and minute. */
  revealed: (time: string) => `Đã mở số hôm nay · ${time}`,
  /** The row's button on a wide screen; the same words as the panel's own opening (call-copy.ts `open`). */
  record: (w: Word) => w("RecordOwnerCall"),
  /** The card's one button on a phone (AC-7): reveals the owner's number and dials it. */
  call: "Gọi",
  /** The card's button when the unit has no owner's number: the result can still be recorded (AC-7). */
  noPhone: (w: Word) => `Chưa có ${lower(w, "OwnerPhone")}`,
  /** Offline the button is off: a number is only given out by the server, with its reveal written (AC-7). */
  needNetwork: "Cần mạng để mở số",
  /** A call was saved and the unit still waits for one: nobody answered. The usual sentence, then why the row stays. */
  stays: (unit: string, w: Word) =>
    `Đã lưu cuộc gọi của ${unit}. ${w("Unit")} vẫn ở danh sách để gọi lại.`,
  /** The reveal was refused or failed: nothing was dialled, the panel still opens. */
  revealFailed: "Chưa mở được số, thử lại sau.",
  /** Row ZL-5: the button that writes to the owner; it stands beside the row's own. */
  message: LABELS.MessageOwner.pref,
  /** A question stayed because the unit went to somebody else (AC-7). */
  moved: (unitCode: string, w: Word) =>
    `Tin chưa đi: bạn không còn giữ ${lower(w, "Unit")} ${unitCode}.`,
  /** The unit is still theirs; its owner is somebody else now. */
  ownerChanged: (unitCode: string, w: Word) =>
    `Tin chưa đi: ${lower(w, "Unit")} ${unitCode} đã đổi chủ nhà.`,
  /** What became of a question whose mark is on no row any more. */
  notSent: (unitCode: string, w: Word) => `Tin hỏi về ${lower(w, "Unit")} ${unitCode} chưa đi.`,
  /** The same, and the session ended meanwhile: why is not known, only what to do. */
  signedOut: (unitCode: string, w: Word) =>
    `Tin hỏi về ${lower(w, "Unit")} ${unitCode} chưa đi. ${FRAME_COPY.sessionExpired.title}. Bạn đăng nhập lại rồi gửi.`,
  unclear: (unitCode: string, w: Word) =>
    `Chưa rõ tin hỏi về ${lower(w, "Unit")} ${unitCode} đã đi chưa. Xem ${ZALO} của sàn trên điện thoại trước khi gửi lại.`,
  /** A card's second line on a phone: «reason · price». */
  phoneSub: (reason: string, price: string) => `${reason} · ${price}`,
};

/** Whoever sells or lets the unit, in the word both parties share, as the inbox says it. */
const OWNER = LABELS.Seller.alt[0];

/** Row ZL-5: what became of the question asked about a unit, word for word from the state table; `strong` comes first. */
export function askLine(mark: AskMark, now: Date): { strong?: string; text: string } {
  switch (mark.kind) {
    case "replied": {
      const { reply, from } = mark;
      const words = reply.body === "text" ? (reply.text ?? "") : bodySentence(reply.body);
      return { strong: `${OWNER} đã trả lời`, text: from ? `${from}: ${words}` : words };
    }
    case "sending":
      return { text: "Đang gửi" };
    case "waiting":
      return { text: `Đã nhắn ${moment(mark.at, now)} · chờ ${OWNER.toLocaleLowerCase("vi")}` };
    case "held":
      return { text: BUYER_COPY["side-waits"] };
    case "not-sent":
      return { text: "Chưa đi" };
    case "unclear":
      return { text: "Chưa rõ tin đã đi chưa" };
  }
}

/** The hour and minute of an instant on the Vietnam clock (UTC+7, no daylight saving): «09:30». */
export function vnTime(at: string): string {
  return new Date(Date.parse(at) + 7 * 60 * 60 * 1000).toISOString().slice(11, 16);
}

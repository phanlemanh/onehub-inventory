// The sentences of the inbox, word for word as the owner approved them (row ZL-2: the state table of the design, held by
// copy.test.ts). The chat app's name, the roles and the places are labels.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import { formatDate, formatTime } from "@/lib/format";

import { BUYER_COPY } from "../../buyer-copy";
import type {
  CardStop,
  ChannelState,
  Closed,
  ConversationRow,
  ConversationView,
  EntryView,
  InboxView,
  NotSentReason,
  SendBlock,
} from "../../conversation";
import { isOnlyBuyer } from "../../places";
import { moment } from "../copy";
import { stoppedSentence } from "./card-copy";
import type { Lookup } from "./use-inbox";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
export const OURS = `${ZALO} của sàn`;
const PLACE = `${LABELS.Settings.pref} › ${OURS}`;
export const TODAY = LABELS.Today.pref;
/** Whoever sells or lets the unit, in the word both parties share. */
const OWNER = LABELS.Seller.alt[0];
/** Whoever writes, where nobody knows whether they are an owner (row ZL-3). */
const SOMEBODY = "Người này";
const BUYER = "Khách";
export const whoWrites = (of: Pick<ConversationRow, "sender" | "inCharge" | "isBuyer">) =>
  of.sender ? SOMEBODY : isOnlyBuyer(of) ? BUYER : OWNER;
const NOUN = LABELS.Unit.pref.toLocaleLowerCase("vi");
const FIND = `Tìm trên ${ZALO}`;
const willWrite = (who: string) => `${who} nhắn tới ${OURS} thì tin hiện ở đây.`;
const WILL_WRITE = willWrite(OWNER);
const foundSilent = (who: string) => `Đã thấy trên ${ZALO}. ${willWrite(who)}`;
const FOUND_SILENT = foundSilent(OWNER);
const NOT_CONNECTED = `${LABELS.Company.pref} chưa nối ${ZALO}`;
const NO_LONGER_MINE = `Bạn không còn giữ ${NOUN} của chủ nhà này.`;
const DAY_FULL = `${TODAY} sàn đã hết lượt tìm trên ${ZALO}.`;
const NUMBER_CHANGED = "Số của chủ nhà đã đổi.";
const OFFLINE = `${OURS} đang mất kết nối.`;
/** Why a lookup or an invitation did not go, in the same words for both (row ZL-4). */
export const NOT_DONE = {
  offline: OFFLINE,
  waited: "Các việc trước chưa xong.",
  "not-allowed": NO_LONGER_MINE,
  "wrong-account": `${LABELS.Company.pref} đã đổi số ${ZALO}.`,
  unsupported: `${OURS} chưa làm được việc này.`,
} as const;

/** Under the box, while there is nothing else to say. */
export const sentFrom = (who: string = OWNER) =>
  `Gửi từ ${OURS}, ${who.toLocaleLowerCase("vi")} không thấy tên bạn.`;
/** Their words came while the person was pressing «Xong». */
export const wroteMeanwhile = (who: string = OWNER) =>
  `${who} vừa nhắn thêm. Đọc xong rồi hãy bấm «Xong».`;

/** The tasks of Today, by the names its frames have. */
export const NEXT_TASK = {
  price: "Gọi chỉnh giá",
  waiting: `Hỏi lại ${LABELS.Listing.pref.toLocaleLowerCase("vi")} chờ`,
} as const;
export const TASK_FILTER = {
  button: (kind: keyof typeof NEXT_TASK | null) => (kind ? `Lọc: ${NEXT_TASK[kind]}` : "Lọc"),
  every: "Tất cả",
  none: "Không có cuộc nào có việc này.",
  clear: "Bỏ lọc",
} as const;
/** In the place of «Gửi lại», for whoever does not keep the unit the message asked about (AC-7). */
export const askedByHolder = (holder: string | null) =>
  holder
    ? `Tin này hỏi về ${NOUN} của ${holder}. Để ${holder} gửi lại.`
    : `${LABELS.Unit.pref} này chưa có ai giữ. ${LABELS.ClaimListing.pref} rồi gửi lại.`;

/** The same place, when the unit was removed from the inventory: there is no keeper to leave it to. */
export const ASKED_ABOUT_GONE = `${LABELS.Unit.pref} này không còn trong kho nên không gửi lại được.`;

/** What a dialog was opened for is over: a colleague did something meanwhile. */
export const CHANGED_MEANWHILE = "Cuộc này vừa đổi. Đóng ô này rồi xem lại.";
export const INBOX_COPY = {
  tabs: { open: "Đang mở", waiting: "Chờ trả lời", done: "Đã xong" },
  search: `Tìm chủ nhà hay mã ${NOUN}`,

  notConnected: NOT_CONNECTED,
  none: "Chưa có cuộc trò chuyện nào",
  noneWhy: `${OWNER} của ${NOUN} bạn giữ nhắn tới ${OURS} thì tin hiện ở đây. ${OWNER} đã nhắn mà chưa thấy thì tìm tên họ ở ô trên.`,
  nothingHere: "Không còn cuộc nào ở đây",
  nothingHereWhy: `${OWNER} nhắn tới thì cuộc trò chuyện sẽ hiện.`,
  noMatch: "Không có cuộc nào khớp",
  noMatchWhy: `Thử tên khác hoặc mã ${NOUN} khác.`,
  held: `Có tin từ người chưa nhận ra. Gõ tên chủ nhà rồi bấm «${FIND}».`,

  others: `${OWNER} chưa có cuộc trò chuyện`,
  /** They have one already, and a message from someone unknown may be theirs too. */
  otherNumbers: `${OWNER} còn số khác để tìm`,
  find: FIND,
  finding: "Đang tìm…",
  foundSilent: FOUND_SILENT,
  willWrite: WILL_WRITE,
  dayFull: DAY_FULL,
  dayFullTomorrow: "Mai tìm lại rồi nhắn.",
  noPhone: `${LABELS.Contact.pref} này chưa có số điện thoại để tìm.`,

  sending: "Đang gửi…",
  delivered: "Đã chuyển",
  unclear: `Chưa rõ tin đã đi chưa. Xem ${OURS} trên điện thoại trước khi gửi lại.`,
  resend: "Gửi lại",
  cannotResend: "Chưa gửi lại được lúc này.",
  cut: `Tin này dài, ở đây chỉ hiện phần đầu. Mở ${OURS} trên điện thoại để đọc hết.`,

  reply: "Trả lời",
  message: "Tin nhắn",
  send: "Gửi",
  saveNote: "Lưu ghi chú",
  sentFrom: sentFrom(),
  enter: "Enter để gửi, Shift+Enter xuống dòng.",
  insideOnly: "Chỉ người trong sàn đọc được.",
  cannotSend: "Chưa gửi được lúc này.",
  blank: "Viết tin trước khi gửi.",
  blankNote: `${LABELS.AddInternalNote.pref} trước khi lưu.`,
  tooLong: "Dài quá 2.000 ký tự. Rút bớt hoặc chia làm hai tin.",
  tooLongNote: "Dài quá 2.000 ký tự. Rút bớt hoặc chia làm hai ghi chú.",
  notStored: "Chưa lưu được. Chữ bạn viết còn nguyên, bạn thử lại.",
  /** Typed again word for word: only the old message knows its units (row ZL-8). */
  hasUnits: `Tin này có ${NOUN}. Bạn soạn lại từ tin cũ.`,
  /** The answer was lost: it may be stored. The same press again cannot make a second one. */
  unsure: "Chưa rõ đã lưu chưa. Chữ bạn viết còn nguyên, bấm lại vẫn chỉ tính một lần.",
  unsureSignedOut: `Chưa rõ đã lưu chưa. ${FRAME_COPY.signInAgain} xong, xem cuộc trò chuyện đã có chưa rồi hãy gửi.`,
  noLongerMine: NO_LONGER_MINE,

  choose: "Chọn một cuộc trò chuyện để đọc.",
  noSuch: "Không có cuộc trò chuyện này",
  noSuchWhy: `Có thể ${NOUN} của người ấy không còn do bạn giữ, hoặc đường dẫn đã cũ.`,
  back: "Về danh sách",
  older: "Xem tin cũ hơn",
  newest: "Về tin mới nhất",
  done: "Xong",
  reopen: "Mở lại",
  wroteMeanwhile: wroteMeanwhile(),
  notMarked: "Chưa đổi được trạng thái cuộc trò chuyện. Bạn thử lại.",
  /** Of the side of a line (row ZL-8a). */
  notPlaced: "Chưa xếp được. Bạn thử lại.",
  moveSide: (at: string) => `Xếp lại tin lúc ${at}`,
  sideOfMachine: "Dòng này máy tự xếp, không đổi được.",
  notResent: "Chưa gửi lại được. Bạn thử lại.",
  resentUnsure: "Chưa rõ đã gửi lại chưa. Bấm lại vẫn chỉ tính một lần.",
  answeredElsewhere: "Đã trả lời trên điện thoại của sàn thì bấm «Xong»: tin ấy không hiện ở đây.",
  willShow: "Nối xong, tin chủ nhà nhắn tới sẽ hiện ở đây.",
  leftWords: "Chữ bạn viết dở chưa gửi, còn ở đây để chép.",
  leftNote: "Ghi chú bạn viết dở chưa lưu, còn ở đây để chép.",
  /** It was pressed, the answer was lost, and the person cannot look any more: never that it did not go. */
  leftUnsure: "Chưa rõ đã lưu chưa. Chữ bạn viết còn ở đây để chép.",
  /** What is on the screen was read before the door failed. */
  notFresh: {
    title: "Chưa lấy được tin mới",
    detail: "Màn đang hiện những gì đọc được lần trước, có thể thiếu tin vừa tới.",
  },
  copyFirst: "Chữ bạn viết còn ở đây: chép lại trước khi đăng nhập lại.",
  openUnits: `Mở cột ${NOUN}`,
  closeUnits: `Đóng cột ${NOUN}`,

  unitsTitle: `${LABELS.Unit.pref} của chủ nhà này`,
  noPrice: "Chưa có giá",
  notConfirmed: "Chưa xác nhận",
  noCode: `Chưa có mã ${NOUN}`,
} as const;

/** Where the inbox speaks of buyers and of nobody else (row ZL-8a), as in the approved pictures. */
export const BUYER_INBOX = {
  search: "Gõ tên khách của bạn",
  choose: "Chọn một khách để đọc tin.",
  noMatchWhy: "Thử tên khác.",
  others: `${BUYER} chưa có cuộc trò chuyện`,
  foundSilent: foundSilent(BUYER),
  willWrite: willWrite(BUYER),
  openContacts: `Mở ${LABELS.Contact.pref}`,
} as const;

/** «Dạ còn ạ» of the box: a note's placeholder never reads as a message's. */
export const placeholder = (pane: "reply" | "note", name: string) =>
  pane === "note" ? "Ghi cho người trong sàn…" : `${LABELS.MessageOwner.pref} cho ${name}…`;
/** Nobody knows whether it is stored. After signing in the page is a new one, and the same again stays the same message there. */
export const unsureSentence = (why: string, here: string) =>
  why === "signed-out-unsure" ? INBOX_COPY.unsureSignedOut : here;
export const talkWith = (name: string) => `${LABELS.Conversation.pref} với ${name}`;
/** What became of something in a conversation that is not in front of the person any more. */
export const inTalkWith = (name: string, said: string) => `${talkWith(name)}: ${said}`;
export const openRecord = (code: string) => `Mở hồ sơ ${code || NOUN}`;
/** Which number of a buyer is being looked up, by its last three digits (row ZL-8a). */
export const findingNumber = (tail: string | undefined) =>
  tail ? `Đang tìm số đuôi ${tail.slice(-3)}…` : INBOX_COPY.finding;
export const phoneTurn = (phones: number, turn: number) =>
  `Có ${phones} số, sẽ tìm bằng số thứ ${turn}.`;

/** The first unit, then how many more: two codes never fit in a row of the list. */
export function unitsLine(units: string[]): string {
  const [first, ...more] = units;
  if (!first) return INBOX_COPY.noCode;
  return more.length === 0 ? first : `${first} +${more.length} ${NOUN}`;
}

const DAY_MS = 86_400_000;
export function dayName(at: string, now: Date): string {
  const day = formatDate(at);
  if (day === formatDate(now)) return TODAY;
  return day === formatDate(new Date(now.getTime() - DAY_MS)) ? "Hôm qua" : day;
}

/** The hour today, the day before that; the year only when it is another one. */
export function rowTime(at: string, now: Date): string {
  const day = dayName(at, now);
  if (day === TODAY) return formatTime(at);
  const year = formatDate(now).slice(-5);
  return day.endsWith(year) ? day.slice(0, -5) : day;
}

/** How long ago a unit was confirmed with its owner. */
export function daysAgo(days: number | null): string {
  if (days === null) return INBOX_COPY.notConfirmed;
  if (days === 0) return TODAY.toLocaleLowerCase("vi");
  return days === 1 ? "hôm qua" : `${days} ngày trước`;
}

type Body = Extract<EntryView, { kind: "in" }>["body"];
const SENT: Record<Exclude<Body, "text" | "unreadable">, string> = {
  photo: "gửi ảnh.",
  file: "gửi tệp.",
  voice: "gửi tin thoại.",
  sticker: "gửi nhãn dán.",
  other: "gửi một nội dung không hiện được ở đây.",
};
/** What stands where a message has no words to show. */
export const bodySentence = (body: Exclude<Body, "text">, who: string = OWNER) =>
  body === "unreadable" ? "Có một tin không đọc được." : `${who} ${SENT[body]}`;
/** Where the rest of such a message is; a sticker has nothing more to see. */
export const seeOnPhone = (body: Exclude<Body, "text">) =>
  body === "sticker" ? "" : `Mở ${OURS} trên điện thoại để xem.`;

export function entryLine(entry: EntryView, who?: string): string {
  if (entry.kind === "out") return `${LABELS.Company.pref}: ${entry.text}`;
  if (entry.kind === "in" && entry.body !== "text") return bodySentence(entry.body, who);
  return "text" in entry ? (entry.text ?? "") : "";
}

const NOT_SENT: Record<Exclude<NotSentReason, "locked">, string> = {
  refused: `${ZALO} từ chối tin này.`,
  offline: OFFLINE,
  waited: "Các tin trước chưa gửi xong.",
  // Read by everybody who may read the conversation, and the right to write may have come from being given it (row ZL-3).
  "not-allowed": "Người gửi không còn quyền nhắn ở cuộc này.",
  "wrong-account": NOT_DONE["wrong-account"],
  unsupported: NOT_DONE.unsupported,
  "number-changed": NUMBER_CHANGED,
  // Row ZL-5: a question sent from a row of Today. The database says one word for both.
  "unit-moved": `${LABELS.Unit.pref} này đã đổi người giữ hoặc đổi chủ nhà.`,
};
/** A locked conversation says by itself why nothing goes and what to do, so the message says only that it did not go (row ZL-3). */
export function notSentSentence(why: NotSentReason | CardStop | undefined): string {
  if (!why || why === "locked") return "Chưa đi.";
  return why in NOT_SENT
    ? `Chưa đi: ${NOT_SENT[why as Exclude<NotSentReason, "locked">]}`
    : stoppedSentence(why as CardStop);
}

/** Who can put it right: every admin by name, or the role alone when the brokerage has none. */
const askAdmin = ({ admins = [] }: ChannelState, what: string) =>
  `Nhờ ${[LABELS.CompanyAdmin.pref, admins.join(" hoặc ")].filter(Boolean).join(" ")} ${what} ở ${PLACE}.`;
export const notConnectedSentence = (channel: ChannelState) => askAdmin(channel, "nối");
export const expired = (channel: ChannelState) =>
  `${OURS} đã hết phiên. ${askAdmin(channel, "quét lại mã")}`;

export const lost = (channel: ChannelState, now: Date) =>
  `${OURS} mất kết nối${channel.since ? ` từ ${moment(channel.since, now)}` : ""}, đang tự nối lại.`;

const ASK_AGAIN = `${LABELS.TeamLead.pref} tìm lại.`;
const CLOSED: Record<Closed, string> = {
  "number-changed": NUMBER_CHANGED,
  "old-account": `Cuộc này thuộc số ${ZALO} trước của sàn.`,
};
const CLOSED_BUYER: Record<Closed, string> = {
  "number-changed": BUYER_COPY["number-changed"],
  "old-account": BUYER_COPY["earlier-channel"],
};
/**
 * Why nothing can be sent in a conversation. One that is `closed` though its owner was found in another says why first, and
 * nothing else once they have written there. Where a new lookup helps, whoever may not make one is told whom to ask.
 */
export function blockSentence(
  block: SendBlock,
  channel: ChannelState,
  now: Date,
  {
    closed,
    wroteElsewhere,
    find,
    sender,
    ofBuyer = false,
  }: Pick<ConversationView, "closed" | "wroteElsewhere" | "find" | "sender"> & {
    /** They buy, and own nothing (row ZL-8a). */
    ofBuyer?: boolean;
  } = {},
): string | null {
  const ofClosed = (why: Closed) => (ofBuyer ? CLOSED_BUYER : CLOSED)[why];
  switch (block) {
    case null:
      return null;
    case "lost":
      return `${lost(channel, now)} Chữ bạn viết còn nguyên, nối xong thì gửi được.`;
    case "expired":
      return expired(channel);
    case "not-connected":
      return `${NOT_CONNECTED}. ${notConnectedSentence(channel)}`;
    case "number-changed":
      if (ofBuyer) return ofClosed(block);
      return `${CLOSED[block]} ${find ? `Tìm lại trên ${ZALO} trước khi gửi.` : `Nhờ ${ASK_AGAIN}`}`;
    case "old-account":
      // There is no number to look them up by, and nobody knows whom to call.
      if (sender)
        return `${LABELS.Company.pref} đã đổi số ${ZALO}. ${SOMEBODY} nhắn tới số mới thì trả lời được.`;
      if (ofBuyer) return ofClosed(block);
      return `${CLOSED[block]} Gọi chủ nhà, hoặc ${find ? `tìm lại trên ${ZALO}.` : `nhờ ${ASK_AGAIN}`}`;
    // Said by lock-copy, from the reason that comes with it.
    case "locked":
      return null;
    case "never-wrote":
      if (!closed) return ofBuyer ? BUYER_INBOX.foundSilent : FOUND_SILENT;
      if (wroteElsewhere || ofBuyer) return ofClosed(closed);
      return `${CLOSED[closed]} ${FOUND_SILENT}`;
  }
}

/** Why nobody can be looked up now; it stands where every button would be. */
export function noFindSentence(channel: ChannelState, dayHasRoom: boolean): string | null {
  switch (channel.state) {
    case "lost":
      return `Chưa tìm được: ${OFFLINE}`;
    case "expired":
      return `Chưa tìm được: ${expired(channel)}`;
    case "not-connected":
      return `Chưa tìm được: ${NOT_CONNECTED}.`;
    case "connected":
      return dayHasRoom ? null : DAY_FULL;
  }
}

/** The owner has another person on the chat app already: nobody is told to merge, a call comes first (row ZL-3). */
export const OTHER_PERSON = `Số này đã gắn với một người ${ZALO} khác. Gọi để kiểm.`;
const ELSEWHERE = "Người này đang gắn với một liên hệ khác của sàn.";
/** The lookup came to somebody of another contact. Whoever may merge contacts is not sent to a colleague (row ZL-3). */
export const attachedSentence = (mayMerge: boolean) =>
  mayMerge
    ? `${ELSEWHERE} Gọi hỏi lại; đúng là một người thì gộp hai liên hệ.`
    : `${ELSEWHERE} Nhờ ${LABELS.TeamLead.pref} gộp hai liên hệ.`;
/** The same for one person: a buyer has a share of their own inside the brokerage's day, which is said after it. */
export function noFindFor(
  inbox: Pick<InboxView, "channel" | "dayHasRoom" | "buyers"> | null,
  ofBuyer: boolean,
): string | null {
  if (!inbox) return null;
  const { channel, dayHasRoom, buyers } = inbox;
  const usedUp = ofBuyer && buyers?.dayHasRoom === false;
  return noFindSentence(channel, dayHasRoom) ?? (usedUp ? BUYER_COPY["no-lookups-left"] : null);
}

const LOOKUP: Record<Exclude<Lookup, "found">, string> = {
  refused: `Chưa tìm được: ${ZALO} từ chối lần tìm này.`,
  offline: `Chưa tìm được: ${NOT_DONE.offline}`,
  waited: `Chưa tìm được: ${NOT_DONE.waited}`,
  unclear: `Chưa tìm được: ${ZALO} không trả lời.`,
  "not-found": `Số này không có ${ZALO}, hoặc người ấy chặn tìm bằng số.`,
  attached: attachedSentence(false),
  held: OTHER_PERSON,
  "day-full": DAY_FULL,
  "buyer-day-full": BUYER_COPY["no-lookups-left"],
  forbidden: NO_LONGER_MINE,
  "signed-out": `${FRAME_COPY.sessionExpired.title}. Bạn đăng nhập lại rồi tìm.`,
  error: "Chưa tìm được. Bạn thử lại.",
};
/**
 * The ends whose sentence names the owner or their units, said of a buyer (row ZL-8a); any other is said as it is. Whoever lost
 * the buyer is told no reason, so `not-allowed` only reaches somebody who still looks after them: the contact changed while the
 * task waited, and a new press is the way on (the owner's choice of 25/12).
 */
const OF_BUYER: Partial<Record<string, string>> = {
  forbidden: BUYER_COPY["no-longer-read"],
  "number-changed": BUYER_COPY["number-changed"],
  attached: BUYER_COPY["second-person"],
};
export const buyerSentence = (why: string) => OF_BUYER[why];
export const lookupSentence = (
  end: Lookup,
  { mayMerge = false, ofBuyer = false }: { mayMerge?: boolean; ofBuyer?: boolean } = {},
) => {
  if (end === "found") return null;
  if (ofBuyer) return buyerSentence(end) ?? LOOKUP[end];
  return end === "attached" ? attachedSentence(mayMerge) : LOOKUP[end];
};

export const gapSentence = ({ from, to }: NonNullable<InboxView["gap"]>, now: Date) =>
  `${OURS} mất kết nối từ ${moment(from, now)} tới ${moment(to, now)}, có thể thiếu tin.`;

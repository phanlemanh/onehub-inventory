// The sentences of the brokerage's messaging channel, word for word as the owner approved them (row ZL-1: the state
// table of the design and task 7 of the plan). The chat app's name is the label of row 13a's lead source.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import { formatDate, formatTime } from "@/lib/format";

import type { ChannelView, CodeView } from "../channel";
import type { ReadingView } from "../reply/view";
import { TIMES, type ExpiredReason } from "../service-protocol";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
/** The phone's own button, which happens to read as our word for it. */
const SIGN_IN = LABELS.SignIn.pref;
const RESCAN = "Quét lại mã để nối tiếp.";
const EXPIRED: Record<ExpiredReason, (at: string) => string> = {
  refused: (at) => `${ZALO} đã kết thúc phiên lúc ${at}. ${RESCAN}`,
  kicked: (at) => `Phiên này đã bị đăng xuất khỏi ${ZALO} lúc ${at}. ${RESCAN}`,
  "opened-elsewhere": (at) =>
    `Số này được mở ở ${ZALO} trên máy tính hoặc trình duyệt lúc ${at}. ${RESCAN}`,
  "key-missing": (at) => `Dịch vụ không còn giữ phiên đăng nhập từ ${at}. ${RESCAN}`,
};

/** The words of the settings page that do not depend on a time. */
export const CHANNEL_COPY = {
  status: LABELS.StandardStatus.pref,
  states: {
    new: "Chưa nối",
    connected: "Đã nối",
    lost: "Mất kết nối",
    expired: "Hết phiên",
    disconnected: "Đã ngắt",
  } satisfies Record<ChannelView["state"], string>,
  before: [
    `Dùng một số ${ZALO} riêng của sàn, không dùng số của một người.`,
    `Nối xong thì đừng mở số này bằng ${ZALO} trên máy tính hay trình duyệt: mở ở đó thì kết nối ở đây mất.`,
    `${ZALO} không chính thức hỗ trợ cách nối này; số của sàn có thể bị ${ZALO} hạn chế.`,
  ],
  connect: `Nối ${ZALO}`,
  rescan: "Quét lại mã",
  disconnect: "Ngắt",
  account: `Tên trên ${ZALO}`,
  by: "Người nối",
  lastMessage: "Tin gần nhất tới số này",
  lastMessageHint: "Chỉ ghi giờ, không giữ nội dung tin.",
  noMessage: "Chưa có",
  code: {
    title: `Quét mã để nối ${ZALO} của sàn`,
    steps: `Trên điện thoại giữ số của sàn: mở ${ZALO}, bấm biểu tượng quét mã, quét mã này rồi bấm ${SIGN_IN}.`,
    alt: `Mã để quét bằng ${ZALO}`,
    failed: "Chưa lấy được mã.",
    "new-code": "Lấy mã mới",
    retry: FRAME_COPY.retry,
  },
  off: {
    keep: "Giữ kết nối",
    what: `Sản phẩm thôi nhận tin tới số này. Muốn nối lại thì phải quét mã. Muốn gỡ hẳn thiết bị này khỏi ${ZALO}, đăng xuất nó trong ${ZALO} trên điện thoại.`,
    done: `Đã ngắt ${ZALO} của sàn.`,
    failed: `Chưa ngắt được ${ZALO} của sàn. Bạn thử lại.`,
  },
} as const;

const withDay = (at: string | undefined) => `${formatTime(at)} ngày ${formatDate(at)}`;

/** The hour alone for today, with the day for any other: «từ 09:12» three days later would mislead. */
export function moment(at: string | undefined, now: Date): string {
  return formatDate(at) === formatDate(now) ? formatTime(at) : withDay(at);
}

/** What the line under the state says. */
export function channelSentence(view: ChannelView, now: Date): string {
  const since = moment(view.since, now);
  switch (view.state) {
    case "new":
      return `${LABELS.Company.pref} chưa nối số ${ZALO} nào.`;
    case "connected":
      return "Sản phẩm đang nhận tin tới số này.";
    case "lost":
      return view.lostBy === "service"
        ? `Dịch vụ nối ${ZALO} không phản hồi từ ${since}.`
        : `Mất kết nối từ ${since}. Đang tự nối lại, không cần quét lại mã.`;
    case "expired":
      return EXPIRED[view.reason ?? "refused"](since);
    case "disconnected": {
      const at = withDay(view.disconnectedAt);
      return view.disconnectedBy ? `${view.disconnectedBy} ngắt lúc ${at}.` : `Đã ngắt lúc ${at}.`;
    }
  }
}

/** Who connected the account and when; the time alone when that person has left. */
export function connectedByLine(view: ChannelView): string {
  return [view.connectedBy, withDay(view.connectedAt)].filter(Boolean).join(" · ");
}

/** When the last message of a person came. */
export function lastMessageLine(view: ChannelView): string {
  return view.lastMessageAt ? withDay(view.lastMessageAt) : CHANNEL_COPY.noMessage;
}

/** How long a code can still be scanned, or null when its time is over. */
export function codeTimeLeft(leftMs: number): string | null {
  const seconds = Math.ceil(leftMs / 1_000);
  if (!(seconds > 0)) return null;
  const parts = [
    seconds >= 60 ? `${Math.floor(seconds / 60)} phút` : "",
    seconds % 60 ? `${seconds % 60} giây` : "",
  ];
  return `Mã còn dùng được ${parts.filter(Boolean).join(" ")}`;
}

/** What the dialog shows of a scan; `next` is the button under it. */
export type CodeShown = {
  picture: "waiting" | "ready" | "over";
  image?: string;
  line: string;
  ticking?: string;
  next?: "new-code" | "retry";
};

/** A service that has not brought a code by then is not running. */
const NO_SERVICE_MS = 20_000;

const over = (line: string): CodeShown => ({ picture: "over", line, next: "new-code" });

/**
 * `waitedMs` is how long the page has been asking for this code, `answeredMs` how long ago `code` came; `code` is null
 * until the first answer.
 */
export function codeShown(code: CodeView | null, waitedMs: number, answeredMs: number): CodeShown {
  switch (code?.step) {
    case undefined:
    case "asking":
      return waitedMs < NO_SERVICE_MS
        ? { picture: "waiting", line: `Đang lấy mã từ ${ZALO}…` }
        : { picture: "over", line: `Dịch vụ nối ${ZALO} chưa chạy.`, next: "retry" };
    case "waiting": {
      const { image, leftMs = 0 } = code;
      const ticking = codeTimeLeft(leftMs - answeredMs);
      if (!image || !ticking) return over("Mã đã hết hạn.");
      // The line a screen reader hears is the whole life of the code, so that it does not change every second.
      const line = codeTimeLeft(TIMES.codeMs) ?? ticking;
      return { picture: "ready", image, line, ticking };
    }
    case "scanned":
      return {
        picture: "over",
        line: `Đã quét${code.name ? ` bằng ${code.name}` : ""}. Bấm ${SIGN_IN} trên điện thoại để nối xong.`,
      };
    case "expired":
      return over("Mã đã hết hạn.");
    case "declined":
      return over("Điện thoại đã từ chối đăng nhập.");
    case "failed":
      return over(`Chưa nối được với ${ZALO}.`);
    case "cancelled":
      return over("Lần quét này đã dừng.");
    case "connected":
      return { picture: "over", line: "Đã nối." };
  }
}

/** The notice above every screen of a company admin, or null when there is nothing to tell. */
export function noticeOf(
  view: ChannelView,
  name: string,
  now: Date,
): { title: string; detail: string } | null {
  if (!view.notice) return null;
  return {
    title: `${name} ${view.notice === "expired" ? "hết phiên" : "mất kết nối"}`,
    detail: `Từ ${moment(view.since, now)} sản phẩm không nhận được tin ${ZALO} mới.`,
  };
}

const MACHINE = "Claude";
const SHUT = "Chưa bật được:";

/** Row ZL-6: the switch for reading what owners reply, and what is always said under it. */
export const READING_COPY = {
  // Longer than a label may be: the approved name says whose words are read, and what for.
  name: "Gợi ý kết quả từ tin của chủ nhà",
  facts: [
    `Bật thì câu trả lời của chủ nhà và câu hỏi ngay trước đó được gửi cho ${MACHINE}, một dịch vụ AI ở nước ngoài, khi ${LABELS.ListAgent.pref} mở cuộc trò chuyện.`,
    "Trước khi gửi, máy che số điện thoại, số tài khoản, số giấy tờ, email, tên chủ nhà và tên người của sàn. Vẫn có thể còn sót: tên người khác, tên viết không dấu, biệt danh, địa chỉ, số viết bằng chữ hoặc bị chữ chen giữa, và số tài khoản hay số giấy tờ không ghi rõ là số gì.",
    `${MACHINE} xoá trong 30 ngày, trừ khi luật đòi giữ hay tin bị gắn cờ vi phạm.`,
    "Tắt thì không tin nào được gửi đi.",
  ],
  shut: {
    "no-key": `${SHUT} máy chủ chưa nối ${MACHINE}.`,
    "not-measured": `${SHUT} phần đọc tin chưa đo đạt mức đúng.`,
    "file-not-reviewed": `${SHUT} phần hồ sơ gửi dữ liệu ra nước ngoài chưa xem xong.`,
  } satisfies Record<NonNullable<ReadingView["shut"]>, string>,
  failed: (on: boolean) => `Chưa ${on ? "bật" : "tắt"} được. Bạn thử lại.`,
  /** The answer was lost, and so was the question what became of it. */
  unsure: (on: boolean) =>
    `Chưa rõ đã ${on ? "bật" : "tắt"} chưa vì mất mạng. Tải lại trang để xem.`,
  /** In the place of the switch, which could not but show a side. */
  unknown: "Chưa rõ đang bật hay tắt. Tải lại trang để xem.",
} as const;

/** The one sentence beside the switch: why nothing can be read, that the day is used up, or who turned it on. */
export function readingLine(view: ReadingView): string | null {
  if (view.shut) return READING_COPY.shut[view.shut];
  if (!view.on) return null;
  if (view.spent)
    return `${LABELS.Today.pref} sàn đã hết ${view.perDay} lượt đọc tin. Mai máy đọc tiếp.`;
  return `${view.by} bật ngày ${formatDate(view.since)}.`;
}
